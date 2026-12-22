import crypto from 'crypto';
import {
  GAME_CONSTANTS,
  GameMode,
  PlayerState,
  PublicPlayerInfo,
  PublicRoomState,
  PublicRoomSummary,
  Room,
  Team,
  Vec3,
} from './types';

const SHIP_COLORS = [
  '#38bdf8', // Sky cyan
  '#f43f5e', // Rose
  '#a855f7', // Purple
  '#22c55e', // Emerald
  '#f59e0b', // Amber
  '#ec4899', // Pink
  '#06b6d4', // Teal
  '#fb923c', // Orange
];

const ROOM_ID_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function randomSpawnPosition(team: Team = 'none'): Vec3 {
  const angle = Math.random() * Math.PI * 2;
  const dist = 35 + Math.random() * 55;
  const y = (Math.random() - 0.5) * 30;
  if (team === 'alpha') {
    return {
      x: -55 + (Math.random() - 0.5) * 30,
      y,
      z: (Math.random() - 0.5) * 60,
    };
  }
  if (team === 'beta') {
    return {
      x: 55 + (Math.random() - 0.5) * 30,
      y,
      z: (Math.random() - 0.5) * 60,
    };
  }
  return {
    x: Math.cos(angle) * dist,
    y,
    z: Math.sin(angle) * dist,
  };
}

export class RoomManager {
  private rooms = new Map<string, Room>();
  private socketToPlayer = new Map<string, { roomId: string; playerId: string }>();

  public generateRoomId(): string {
    for (let attempt = 0; attempt < 20; attempt++) {
      let id = '';
      const bytes = crypto.randomBytes(6);
      for (let i = 0; i < 6; i++) {
        id += ROOM_ID_CHARS[bytes[i] % ROOM_ID_CHARS.length];
      }
      if (!this.rooms.has(id)) {
        return id;
      }
    }
    return crypto.randomBytes(4).toString('hex').toUpperCase();
  }

  public createRoom(params: {
    socketId: string;
    playerId: string;
    playerName: string;
    roomName: string;
    mode: GameMode;
    maxPlayers: number;
    matchDurationSec: number;
  }): { room: Room; player: PlayerState } {
    // Leave any existing room first
    this.leaveBySocket(params.socketId);

    const roomId = this.generateRoomId();
    const maxPlayers = Math.min(
      GAME_CONSTANTS.MAX_PLAYERS_LIMIT,
      Math.max(GAME_CONSTANTS.MIN_PLAYERS_TO_START, params.maxPlayers)
    );

    const team: Team = params.mode === 'tdm' ? 'alpha' : 'none';
    const player = this.createPlayerState({
      id: params.playerId,
      socketId: params.socketId,
      name: params.playerName,
      team,
      shipColor: SHIP_COLORS[0],
      ready: true, // Host is ready by default
    });

    const room: Room = {
      id: roomId,
      name: params.roomName.trim() || `${params.playerName}'s Sector`,
      hostId: player.id,
      mode: params.mode,
      maxPlayers,
      matchDurationSec: Math.min(600, Math.max(60, params.matchDurationSec)),
      status: 'waiting',
      createdAt: Date.now(),
      startedAt: null,
      endsAt: null,
      players: new Map([[player.id, player]]),
      projectiles: [],
      teamScores: { alpha: 0, beta: 0 },
      killFeed: [],
      pendingExplosions: [],
      winner: null,
    };

    this.rooms.set(roomId, room);
    this.socketToPlayer.set(params.socketId, { roomId, playerId: player.id });
    return { room, player };
  }

  public joinRoom(params: {
    roomId: string;
    socketId: string;
    playerId: string;
    playerName: string;
  }): { room?: Room; player?: PlayerState; reconnected?: boolean; error?: string } {
    const cleanRoomId = params.roomId.trim().toUpperCase();
    const room = this.rooms.get(cleanRoomId);
    if (!room) {
      return { error: 'Room not found. Check the Room ID and try again.' };
    }

    // Check if player is reconnecting to this room
    const existing = room.players.get(params.playerId);
    if (existing) {
      this.socketToPlayer.delete(existing.socketId);
      existing.socketId = params.socketId;
      existing.connected = true;
      existing.disconnectedAt = undefined;
      existing.name = params.playerName.trim() || existing.name;
      this.socketToPlayer.set(params.socketId, { roomId: room.id, playerId: existing.id });
      return { room, player: existing, reconnected: true };
    }

    if (room.players.size >= room.maxPlayers) {
      return { error: 'Room is full.' };
    }

    if (room.status === 'finished') {
      return { error: 'This match has already ended.' };
    }

    // Leave previous room if any
    this.leaveBySocket(params.socketId);

    // Assign balanced team in TDM
    let team: Team = 'none';
    if (room.mode === 'tdm') {
      let alphaCount = 0;
      let betaCount = 0;
      for (const p of room.players.values()) {
        if (p.team === 'alpha') alphaCount++;
        if (p.team === 'beta') betaCount++;
      }
      team = alphaCount <= betaCount ? 'alpha' : 'beta';
    }

    const colorIndex = room.players.size % SHIP_COLORS.length;
    const shipColor =
      room.mode === 'tdm'
        ? team === 'alpha'
          ? '#38bdf8'
          : '#f43f5e'
        : SHIP_COLORS[colorIndex];

    const player = this.createPlayerState({
      id: params.playerId,
      socketId: params.socketId,
      name: params.playerName,
      team,
      shipColor,
      ready: false,
    });

    if (room.status === 'playing') {
      player.spawnProtectionUntil = Date.now() + GAME_CONSTANTS.SPAWN_PROTECTION_MS;
    }

    room.players.set(player.id, player);
    this.socketToPlayer.set(params.socketId, { roomId: room.id, playerId: player.id });
    return { room, player, reconnected: false };
  }

  public handleDisconnect(socketId: string): { room: Room; player: PlayerState } | null {
    const mapping = this.socketToPlayer.get(socketId);
    if (!mapping) return null;
    this.socketToPlayer.delete(socketId);

    const room = this.rooms.get(mapping.roomId);
    if (!room) return null;

    const player = room.players.get(mapping.playerId);
    if (!player) return null;

    if (room.status === 'waiting') {
      // In waiting room, remove immediately if they disconnect
      room.players.delete(player.id);
      if (room.players.size === 0) {
        this.rooms.delete(room.id);
      } else if (room.hostId === player.id) {
        const nextHost = room.players.values().next().value;
        if (nextHost) {
          room.hostId = nextHost.id;
          nextHost.ready = true;
        }
      }
    } else {
      // During active game, mark disconnected and allow reconnect within grace period
      player.connected = false;
      player.disconnectedAt = Date.now();
      player.input = {
        forward: 0,
        strafe: 0,
        vertical: 0,
        yaw: player.rotation.yaw,
        pitch: player.rotation.pitch,
        boost: false,
        firing: false,
      };
    }

    return { room, player };
  }

  public leaveBySocket(socketId: string): { roomId: string; room?: Room; playerId?: string } | null {
    const mapping = this.socketToPlayer.get(socketId);
    if (!mapping) return null;
    this.socketToPlayer.delete(socketId);

    const room = this.rooms.get(mapping.roomId);
    if (!room) return { roomId: mapping.roomId };

    room.players.delete(mapping.playerId);

    if (room.players.size === 0) {
      this.rooms.delete(room.id);
      return { roomId: room.id, playerId: mapping.playerId };
    }

    if (room.hostId === mapping.playerId) {
      const nextHost = Array.from(room.players.values()).find((p) => p.connected) || room.players.values().next().value;
      if (nextHost) {
        room.hostId = nextHost.id;
        nextHost.ready = true;
      }
    }

    return { roomId: room.id, room, playerId: mapping.playerId };
  }

  public toggleReady(socketId: string): Room | null {
    const ctx = this.getPlayerContext(socketId);
    if (!ctx) return null;
    if (ctx.room.status !== 'waiting') return null;

    ctx.player.ready = !ctx.player.ready;
    return ctx.room;
  }

  public switchTeam(socketId: string, team: Team): Room | null {
    const ctx = this.getPlayerContext(socketId);
    if (!ctx) return null;
    if (ctx.room.status !== 'waiting' || ctx.room.mode !== 'tdm') return null;
    if (team !== 'alpha' && team !== 'beta') return null;

    ctx.player.team = team;
    ctx.player.shipColor = team === 'alpha' ? '#38bdf8' : '#f43f5e';
    ctx.player.position = randomSpawnPosition(team);
    return ctx.room;
  }

  public resetRoomForRematch(roomId: string): Room | null {
    const room = this.rooms.get(roomId);
    if (!room) return null;
    room.status = 'waiting';
    room.startedAt = null;
    room.endsAt = null;
    room.projectiles = [];
    room.teamScores = { alpha: 0, beta: 0 };
    room.killFeed = [];
    room.pendingExplosions = [];
    room.winner = null;

    for (const p of room.players.values()) {
      p.hp = GAME_CONSTANTS.MAX_HP;
      p.maxHp = GAME_CONSTANTS.MAX_HP;
      p.shield = GAME_CONSTANTS.MAX_SHIELD;
      p.maxShield = GAME_CONSTANTS.MAX_SHIELD;
      p.score = 0;
      p.kills = 0;
      p.deaths = 0;
      p.alive = true;
      p.respawnAt = 0;
      p.ready = p.id === room.hostId;
      p.position = randomSpawnPosition(p.team);
      p.velocity = { x: 0, y: 0, z: 0 };
    }

    return room;
  }

  public getPlayerContext(socketId: string): { room: Room; player: PlayerState } | null {
    const mapping = this.socketToPlayer.get(socketId);
    if (!mapping) return null;
    const room = this.rooms.get(mapping.roomId);
    if (!room) return null;
    const player = room.players.get(mapping.playerId);
    if (!player) return null;
    return { room, player };
  }

  public getRoom(roomId: string): Room | undefined {
    return this.rooms.get(roomId.toUpperCase());
  }

  public getAllRooms(): Room[] {
    return Array.from(this.rooms.values());
  }

  public deleteRoom(roomId: string): void {
    const room = this.rooms.get(roomId);
    if (!room) return;
    for (const p of room.players.values()) {
      this.socketToPlayer.delete(p.socketId);
    }
    this.rooms.delete(roomId);
  }

  public listPublicRooms(): PublicRoomSummary[] {
    const list: PublicRoomSummary[] = [];
    for (const room of this.rooms.values()) {
      if (room.status === 'finished') continue;
      const host = room.players.get(room.hostId);
      list.push({
        id: room.id,
        name: room.name,
        mode: room.mode,
        status: room.status,
        playerCount: room.players.size,
        maxPlayers: room.maxPlayers,
        hostName: host?.name || 'Commander',
      });
    }
    return list;
  }

  public toPublicRoomState(room: Room): PublicRoomState {
    const players: PublicPlayerInfo[] = Array.from(room.players.values()).map((p) => ({
      id: p.id,
      name: p.name,
      team: p.team,
      ready: p.ready,
      connected: p.connected,
      shipColor: p.shipColor,
      isHost: p.id === room.hostId,
      score: p.score,
      kills: p.kills,
      deaths: p.deaths,
    }));

    return {
      id: room.id,
      name: room.name,
      hostId: room.hostId,
      mode: room.mode,
      maxPlayers: room.maxPlayers,
      matchDurationSec: room.matchDurationSec,
      status: room.status,
      players,
      teamScores: room.teamScores,
      winner: room.winner,
    };
  }

  private createPlayerState(params: {
    id: string;
    socketId: string;
    name: string;
    team: Team;
    shipColor: string;
    ready: boolean;
  }): PlayerState {
    const pos = randomSpawnPosition(params.team);
    const yaw = params.team === 'alpha' ? -Math.PI / 2 : params.team === 'beta' ? Math.PI / 2 : Math.atan2(-pos.x, -pos.z);

    return {
      id: params.id,
      socketId: params.socketId,
      name: params.name.trim().slice(0, 20) || 'Pilot',
      team: params.team,
      ready: params.ready,
      connected: true,
      shipColor: params.shipColor,
      position: pos,
      velocity: { x: 0, y: 0, z: 0 },
      rotation: { yaw, pitch: 0, roll: 0 },
      hp: GAME_CONSTANTS.MAX_HP,
      maxHp: GAME_CONSTANTS.MAX_HP,
      shield: GAME_CONSTANTS.MAX_SHIELD,
      maxShield: GAME_CONSTANTS.MAX_SHIELD,
      score: 0,
      kills: 0,
      deaths: 0,
      alive: true,
      respawnAt: 0,
      lastFireAt: 0,
      spawnProtectionUntil: 0,
      input: {
        forward: 0,
        strafe: 0,
        vertical: 0,
        yaw,
        pitch: 0,
        boost: false,
        firing: false,
      },
    };
  }
}
