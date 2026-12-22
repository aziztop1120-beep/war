export type GameMode = 'ffa' | 'tdm';
export type Team = 'alpha' | 'beta' | 'none';
export type RoomStatus = 'waiting' | 'playing' | 'finished';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface PlayerInput {
  forward: number; // -1 to 1
  strafe: number;  // -1 to 1
  vertical: number; // -1 to 1
  yaw: number;
  pitch: number;
  boost: boolean;
  firing: boolean;
  seq?: number;
}

export interface PlayerState {
  id: string; // Persistent playerId for reconnect
  socketId: string;
  name: string;
  team: Team;
  ready: boolean;
  connected: boolean;
  disconnectedAt?: number;
  shipColor: string;
  position: Vec3;
  velocity: Vec3;
  rotation: { yaw: number; pitch: number; roll: number };
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  score: number;
  kills: number;
  deaths: number;
  alive: boolean;
  respawnAt: number;
  lastFireAt: number;
  spawnProtectionUntil: number;
  input: PlayerInput;
}

export interface Projectile {
  id: string;
  ownerId: string;
  ownerName: string;
  team: Team;
  position: Vec3;
  velocity: Vec3;
  createdAt: number;
  expiresAt: number;
  damage: number;
  color: string;
}

export interface KillFeedEvent {
  id: string;
  killerId: string;
  killerName: string;
  victimId: string;
  victimName: string;
  timestamp: number;
}

export interface ExplosionEvent {
  id: string;
  position: Vec3;
  color: string;
  size: number;
  timestamp: number;
}

export interface Room {
  id: string;
  name: string;
  hostId: string;
  mode: GameMode;
  maxPlayers: number;
  matchDurationSec: number;
  status: RoomStatus;
  createdAt: number;
  startedAt: number | null;
  endsAt: number | null;
  players: Map<string, PlayerState>;
  projectiles: Projectile[];
  teamScores: { alpha: number; beta: number };
  killFeed: KillFeedEvent[];
  pendingExplosions: ExplosionEvent[];
  winner: {
    type: 'player' | 'team' | 'draw';
    id: string;
    name: string;
  } | null;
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
  winner: Room['winner'];
}

export const GAME_CONSTANTS = {
  ARENA_RADIUS: 140,
  TICK_RATE_HZ: 20,
  TICK_MS: 50,
  MAX_HP: 100,
  MAX_SHIELD: 50,
  BASE_SPEED: 38,
  BOOST_SPEED: 64,
  PROJECTILE_SPEED: 165,
  PROJECTILE_DAMAGE: 22,
  PROJECTILE_LIFETIME_MS: 1800,
  FIRE_COOLDOWN_MS: 170,
  RESPAWN_DELAY_MS: 3000,
  SPAWN_PROTECTION_MS: 2000,
  SHIP_HIT_RADIUS: 3.4,
  RECONNECT_GRACE_MS: 60000,
  MIN_PLAYERS_TO_START: 2,
  MAX_PLAYERS_LIMIT: 8,
  DEFAULT_MATCH_DURATION_SEC: 180,
};
