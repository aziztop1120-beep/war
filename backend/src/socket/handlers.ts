import { Server, Socket } from 'socket.io';
import { z } from 'zod';
import { GameEngine } from '../game/gameEngine';
import { SocketRateLimiter } from '../game/rateLimiter';
import { RoomManager } from '../game/roomManager';
import { GAME_CONSTANTS } from '../game/types';

const createRoomSchema = z.object({
  playerId: z.string().min(4).max(64),
  playerName: z.string().trim().min(1).max(20),
  roomName: z.string().trim().min(1).max(32),
  mode: z.enum(['ffa', 'tdm']),
  maxPlayers: z.number().int().min(2).max(8),
  matchDurationSec: z.number().int().min(60).max(600).default(180),
});

const joinRoomSchema = z.object({
  roomId: z.string().trim().min(3).max(16),
  playerId: z.string().min(4).max(64),
  playerName: z.string().trim().min(1).max(20),
});

const switchTeamSchema = z.object({
  team: z.enum(['alpha', 'beta']),
});

const playerInputSchema = z.object({
  forward: z.number().min(-1).max(1),
  strafe: z.number().min(-1).max(1),
  vertical: z.number().min(-1).max(1),
  yaw: z.number().finite().min(-Math.PI * 4).max(Math.PI * 4),
  pitch: z.number().finite().min(-1.5).max(1.5),
  boost: z.boolean(),
  firing: z.boolean(),
  seq: z.number().int().optional(),
});

export function registerSocketHandlers(
  io: Server,
  roomManager: RoomManager,
  gameEngine: GameEngine
): void {
  const rateLimiter = new SocketRateLimiter();

  const broadcastOnlineCount = () => {
    io.emit('server:onlineCount', io.engine.clientsCount);
  };

  io.on('connection', (socket: Socket) => {
    broadcastOnlineCount();
    socket.emit('lobby:rooms', roomManager.listPublicRooms());

    socket.on('lobby:list', () => {
      if (!rateLimiter.allow(`${socket.id}:lobby:list`, 10, 5)) return;
      socket.emit('lobby:rooms', roomManager.listPublicRooms());
      socket.emit('server:onlineCount', io.engine.clientsCount);
    });

    socket.on('room:create', (rawPayload, ack?: (res: unknown) => void) => {
      if (!rateLimiter.allow(`${socket.id}:room:create`, 5, 1)) {
        ack?.({ ok: false, error: 'Too many requests. Please wait a moment.' });
        return;
      }

      const parsed = createRoomSchema.safeParse(rawPayload);
      if (!parsed.success) {
        ack?.({ ok: false, error: 'Invalid room configuration.' });
        return;
      }

      const { room, player } = roomManager.createRoom({
        socketId: socket.id,
        ...parsed.data,
      });

      socket.join(room.id);
      const roomState = roomManager.toPublicRoomState(room);
      io.emit('lobby:rooms', roomManager.listPublicRooms());
      ack?.({ ok: true, room: roomState, playerId: player.id });
    });

    socket.on('room:join', (rawPayload, ack?: (res: unknown) => void) => {
      if (!rateLimiter.allow(`${socket.id}:room:join`, 10, 2)) {
        ack?.({ ok: false, error: 'Too many join attempts. Please wait.' });
        return;
      }

      const parsed = joinRoomSchema.safeParse(rawPayload);
      if (!parsed.success) {
        ack?.({ ok: false, error: 'Invalid Room ID or pilot name.' });
        return;
      }

      const result = roomManager.joinRoom({
        socketId: socket.id,
        ...parsed.data,
      });

      if (result.error || !result.room || !result.player) {
        ack?.({ ok: false, error: result.error || 'Could not join room.' });
        return;
      }

      socket.join(result.room.id);
      const roomState = roomManager.toPublicRoomState(result.room);
      io.to(result.room.id).emit('room:updated', roomState);
      io.emit('lobby:rooms', roomManager.listPublicRooms());
      ack?.({
        ok: true,
        room: roomState,
        playerId: result.player.id,
        reconnected: Boolean(result.reconnected),
      });
    });

    socket.on('room:leave', (ack?: (res: unknown) => void) => {
      const res = roomManager.leaveBySocket(socket.id);
      if (res) {
        socket.leave(res.roomId);
        if (res.room) {
          io.to(res.room.id).emit('room:updated', roomManager.toPublicRoomState(res.room));
        }
        io.emit('lobby:rooms', roomManager.listPublicRooms());
      }
      ack?.({ ok: true });
    });

    socket.on('room:ready', () => {
      if (!rateLimiter.allow(`${socket.id}:room:ready`, 10, 3)) return;
      const room = roomManager.toggleReady(socket.id);
      if (room) {
        io.to(room.id).emit('room:updated', roomManager.toPublicRoomState(room));
      }
    });

    socket.on('room:switchTeam', (rawPayload) => {
      if (!rateLimiter.allow(`${socket.id}:room:switchTeam`, 10, 3)) return;
      const parsed = switchTeamSchema.safeParse(rawPayload);
      if (!parsed.success) return;
      const room = roomManager.switchTeam(socket.id, parsed.data.team);
      if (room) {
        io.to(room.id).emit('room:updated', roomManager.toPublicRoomState(room));
      }
    });

    socket.on('game:start', (ack?: (res: unknown) => void) => {
      if (!rateLimiter.allow(`${socket.id}:game:start`, 5, 1)) return;
      const ctx = roomManager.getPlayerContext(socket.id);
      if (!ctx) {
        ack?.({ ok: false, error: 'You are not in a room.' });
        return;
      }

      const { room, player } = ctx;
      if (room.hostId !== player.id) {
        ack?.({ ok: false, error: 'Only the room host can start the match.' });
        return;
      }

      if (room.status !== 'waiting') {
        ack?.({ ok: false, error: 'Match already in progress.' });
        return;
      }

      if (room.players.size < GAME_CONSTANTS.MIN_PLAYERS_TO_START) {
        ack?.({
          ok: false,
          error: `At least ${GAME_CONSTANTS.MIN_PLAYERS_TO_START} players are required to start.`,
        });
        return;
      }

      const allReady = Array.from(room.players.values()).every(
        (p) => p.id === room.hostId || p.ready
      );
      if (!allReady) {
        ack?.({ ok: false, error: 'All pilots must be ready before launch.' });
        return;
      }

      gameEngine.startMatch(room);
      const roomState = roomManager.toPublicRoomState(room);
      io.to(room.id).emit('game:started', roomState);
      io.emit('lobby:rooms', roomManager.listPublicRooms());
      ack?.({ ok: true });
    });

    socket.on('game:rematch', (ack?: (res: unknown) => void) => {
      if (!rateLimiter.allow(`${socket.id}:game:rematch`, 5, 1)) return;
      const ctx = roomManager.getPlayerContext(socket.id);
      if (!ctx) {
        ack?.({ ok: false, error: 'Not in a room.' });
        return;
      }
      if (ctx.room.hostId !== ctx.player.id) {
        ack?.({ ok: false, error: 'Only the host can reset the room for rematch.' });
        return;
      }
      const updated = roomManager.resetRoomForRematch(ctx.room.id);
      if (updated) {
        const roomState = roomManager.toPublicRoomState(updated);
        io.to(updated.id).emit('room:updated', roomState);
        io.emit('lobby:rooms', roomManager.listPublicRooms());
      }
      ack?.({ ok: true });
    });

    socket.on('player:input', (rawInput) => {
      if (!rateLimiter.allow(`${socket.id}:player:input`, 60, 45)) return;
      const ctx = roomManager.getPlayerContext(socket.id);
      if (!ctx || ctx.room.status !== 'playing') return;

      const parsed = playerInputSchema.safeParse(rawInput);
      if (!parsed.success) return;

      ctx.player.input = parsed.data;
    });

    socket.on('disconnect', () => {
      rateLimiter.clearSocket(socket.id);
      const res = roomManager.handleDisconnect(socket.id);
      if (res && res.room.players.size > 0) {
        io.to(res.room.id).emit('room:updated', roomManager.toPublicRoomState(res.room));
      }
      io.emit('lobby:rooms', roomManager.listPublicRooms());
      broadcastOnlineCount();
    });
  });
}
