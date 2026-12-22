export type GameMode = 'ffa' | 'tdm';
export type Team = 'alpha' | 'beta' | 'none';
export type RoomStatus = 'waiting' | 'playing' | 'finished';

export type PageRoute =
  | 'home'
  | 'lobby'
  | 'create-room'
  | 'join-room'
  | 'waiting-room'
  | 'arena'
  | 'results'
  | 'leaderboard'
  | 'settings';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface PublicRoomSummary {
  id: string;
  name: string;
  mode: GameMode;
  status: RoomStatus;
  playerCount: number;
  maxPlayers: number;
  hostName: string;
}

export interface PublicPlayerInfo {
  id: string;
  name: string;
  team: Team;
  ready: boolean;
  connected: boolean;
  shipColor: string;
  isHost: boolean;
  score: number;
  kills: number;
  deaths: number;
}

export interface PublicRoomState {
  id: string;
  name: string;
  hostId: string;
  mode: GameMode;
  maxPlayers: number;
  matchDurationSec: number;
  status: RoomStatus;
  players: PublicPlayerInfo[];
  teamScores: { alpha: number; beta: number };
  winner: {
    type: 'player' | 'team' | 'draw';
    id: string;
    name: string;
  } | null;
}

export interface SnapshotPlayer {
  id: string;
  name: string;
  team: Team;
  shipColor: string;
  connected: boolean;
  position: Vec3;
  rotation: { yaw: number; pitch: number; roll: number };
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  score: number;
  kills: number;
  deaths: number;
  alive: boolean;
  boost: boolean;
  spawnProtected: boolean;
}

export interface SnapshotProjectile {
  id: string;
  ownerId: string;
  position: Vec3;
  velocity: Vec3;
  color: string;
}

export interface ExplosionEvent {
  id: string;
  position: Vec3;
  color: string;
  size: number;
  timestamp: number;
}

export interface KillFeedEvent {
  id: string;
  killerId: string;
  killerName: string;
  victimId: string;
  victimName: string;
  timestamp: number;
}

export interface GameSnapshot {
  timestamp: number;
  remainingSec: number;
  teamScores: { alpha: number; beta: number };
  players: SnapshotPlayer[];
  projectiles: SnapshotProjectile[];
  explosions: ExplosionEvent[];
  killFeed: KillFeedEvent[];
}

export interface LeaderboardEntry {
  playerName: string;
  totalScore: number;
  kills: number;
  deaths: number;
  wins: number;
  matchesPlayed: number;
  updatedAt: string;
}

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  masterVolume: number; // 0 to 1
  mouseSensitivity: number; // 0.3 to 2.0
  invertY: boolean;
  graphicsQuality: 'high' | 'medium';
}
