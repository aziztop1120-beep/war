import { io, Socket } from 'socket.io-client';
import { useGameStore } from '../store/useGameStore';
import { GameMode, GameSnapshot, PublicRoomState, PublicRoomSummary, Team } from '../types/game';
import { audioEngine } from './audio';

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || '';

class SocketService {
  private socket: Socket | null = null;

  public connect(): Socket {
    if (this.socket) return this.socket;

    this.socket = io(BACKEND_URL || undefined, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
    });

    this.socket.on('connect', () => {
      const store = useGameStore.getState();
      store.setConnected(true);
      this.socket?.emit('lobby:list');

      // Auto-rejoin room if we had an active room before disconnect
      if (store.currentRoom) {
        this.socket?.emit(
          'room:join',
          {
            roomId: store.currentRoom.id,
            playerId: store.playerId,
            playerName: store.playerName || 'Pilot',
          },
          (res: { ok: boolean; room?: PublicRoomState }) => {
            if (res?.ok && res.room) {
              store.setCurrentRoom(res.room);
            }
          }
        );
      }
    });

    this.socket.on('disconnect', () => {
      useGameStore.getState().setConnected(false);
    });

    this.socket.on('server:onlineCount', (count: number) => {
      useGameStore.getState().setOnlineCount(count);
    });

    this.socket.on('lobby:rooms', (rooms: PublicRoomSummary[]) => {
      useGameStore.getState().setLobbyRooms(rooms);
    });

    this.socket.on('room:updated', (room: PublicRoomState) => {
      const store = useGameStore.getState();
      store.setCurrentRoom(room);
      if (room.status === 'waiting' && store.page === 'results') {
        store.setPage('waiting-room');
      }
    });

    this.socket.on('game:started', (room: PublicRoomState) => {
      const store = useGameStore.getState();
      store.setCurrentRoom(room);
      store.setGameSnapshot(null);
      store.setPage('arena');
      audioEngine.startMusic();
    });

    this.socket.on('game:state', (snapshot: GameSnapshot) => {
      const store = useGameStore.getState();
      if (snapshot.explosions?.length) {
        const maxSize = Math.max(...snapshot.explosions.map((e) => e.size));
        audioEngine.playExplosion(maxSize >= 2 ? 1.2 : 0.55);
      }
      store.setGameSnapshot(snapshot);
    });

    this.socket.on('game:ended', (results: PublicRoomState) => {
      const store = useGameStore.getState();
      store.setMatchResults(results);
      store.setCurrentRoom(results);
      store.setPage('results');

      const me = results.players.find((p) => p.id === store.playerId);
      const won =
        results.winner?.type === 'player'
          ? results.winner.id === store.playerId
          : results.winner?.type === 'team'
          ? results.winner.id === me?.team
          : false;

      if (won) {
        audioEngine.playVictory();
      } else {
        audioEngine.playDefeat();
      }
    });

    return this.socket;
  }

  public refreshLobby(): void {
    this.connect().emit('lobby:list');
  }

  public createRoom(params: {
    roomName: string;
    mode: GameMode;
    maxPlayers: number;
    matchDurationSec: number;
  }): Promise<{ ok: boolean; room?: PublicRoomState; error?: string }> {
    const store = useGameStore.getState();
    return new Promise((resolve) => {
      this.connect().emit(
        'room:create',
        {
          playerId: store.playerId,
          playerName: store.playerName.trim() || 'Commander',
          ...params,
        },
        (res: { ok: boolean; room?: PublicRoomState; error?: string }) => {
          if (res.ok && res.room) {
            store.setCurrentRoom(res.room);
            store.setPage('waiting-room');
          } else {
            store.setError(res.error || 'Failed to create room');
          }
          resolve(res);
        }
      );
    });
  }

  public joinRoom(roomId: string): Promise<{ ok: boolean; room?: PublicRoomState; error?: string }> {
    const store = useGameStore.getState();
    return new Promise((resolve) => {
      this.connect().emit(
        'room:join',
        {
          roomId: roomId.trim().toUpperCase(),
          playerId: store.playerId,
          playerName: store.playerName.trim() || 'Pilot',
        },
        (res: { ok: boolean; room?: PublicRoomState; error?: string }) => {
          if (res.ok && res.room) {
            store.setCurrentRoom(res.room);
            if (res.room.status === 'playing') {
              store.setPage('arena');
              audioEngine.startMusic();
            } else {
              store.setPage('waiting-room');
            }
          } else {
            store.setError(res.error || 'Failed to join room');
          }
          resolve(res);
        }
      );
    });
  }

  public leaveRoom(): void {
    const store = useGameStore.getState();
    this.connect().emit('room:leave', () => {
      store.setCurrentRoom(null);
      store.setGameSnapshot(null);
      store.setPage('lobby');
    });
  }

  public toggleReady(): void {
    audioEngine.playClick();
    this.connect().emit('room:ready');
  }

  public switchTeam(team: Team): void {
    audioEngine.playClick();
    this.connect().emit('room:switchTeam', { team });
  }

  public startGame(): Promise<{ ok: boolean; error?: string }> {
    const store = useGameStore.getState();
    return new Promise((resolve) => {
      this.connect().emit('game:start', (res: { ok: boolean; error?: string }) => {
        if (!res.ok) {
          store.setError(res.error || 'Cannot start game');
        }
        resolve(res);
      });
    });
  }

  public requestRematch(): void {
    audioEngine.playClick();
    this.connect().emit('game:rematch', (res: { ok: boolean; error?: string }) => {
      if (!res.ok && res.error) {
        useGameStore.getState().setError(res.error);
      }
    });
  }

  public sendInput(input: {
    forward: number;
    strafe: number;
    vertical: number;
    yaw: number;
    pitch: number;
    boost: boolean;
    firing: boolean;
  }): void {
    this.socket?.emit('player:input', input);
  }
}

export const socketService = new SocketService();
