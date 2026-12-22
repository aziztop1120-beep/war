import crypto from 'crypto';
import { Server } from 'socket.io';
import { recordPlayerStats } from '../models/Leaderboard';
import { saveMatchHistory } from '../models/MatchHistory';
import { randomSpawnPosition, RoomManager } from './roomManager';
import { GAME_CONSTANTS, PlayerState, Room, Vec3 } from './types';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function distSq(a: Vec3, b: Vec3): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z - b.z;
  return dx * dx + dy * dy + dz * dz;
}

export class GameEngine {
  private io: Server;
  private roomManager: RoomManager;
  private timer: NodeJS.Timeout | null = null;

  constructor(io: Server, roomManager: RoomManager) {
    this.io = io;
    this.roomManager = roomManager;
  }

  public start(): void {
    if (this.timer) return;
    this.timer = setInterval(() => {
      this.tick();
    }, GAME_CONSTANTS.TICK_MS);
  }

  public stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  public startMatch(room: Room): void {
    const now = Date.now();
    room.status = 'playing';
    room.startedAt = now;
    room.endsAt = now + room.matchDurationSec * 1000;
    room.projectiles = [];
    room.teamScores = { alpha: 0, beta: 0 };
    room.killFeed = [];
    room.pendingExplosions = [];
    room.winner = null;

    for (const player of room.players.values()) {
      player.position = randomSpawnPosition(player.team);
      player.velocity = { x: 0, y: 0, z: 0 };
      player.hp = GAME_CONSTANTS.MAX_HP;
      player.shield = GAME_CONSTANTS.MAX_SHIELD;
      player.score = 0;
      player.kills = 0;
      player.deaths = 0;
      player.alive = true;
      player.respawnAt = 0;
      player.spawnProtectionUntil = now + GAME_CONSTANTS.SPAWN_PROTECTION_MS;
    }
  }

  private tick(): void {
    const now = Date.now();
    const dt = GAME_CONSTANTS.TICK_MS / 1000;

    for (const room of this.roomManager.getAllRooms()) {
      if (room.status !== 'playing') continue;

      // Remove players who have been disconnected beyond grace period
      for (const [pid, player] of room.players.entries()) {
        if (!player.connected && player.disconnectedAt && now - player.disconnectedAt > GAME_CONSTANTS.RECONNECT_GRACE_MS) {
          room.players.delete(pid);
          if (room.hostId === pid && room.players.size > 0) {
            const nextHost = Array.from(room.players.values())[0];
            room.hostId = nextHost.id;
          }
          this.io.to(room.id).emit('room:updated', this.roomManager.toPublicRoomState(room));
        }
      }

      // If everyone disconnected/left, clean up room
      const connectedCount = Array.from(room.players.values()).filter((p) => p.connected).length;
      if (room.players.size === 0 || (connectedCount === 0 && room.startedAt && now - room.startedAt > 15000)) {
        this.roomManager.deleteRoom(room.id);
        this.io.emit('lobby:rooms', this.roomManager.listPublicRooms());
        continue;
      }

      // Check match end
      if (room.endsAt && now >= room.endsAt) {
        void this.finishMatch(room);
        continue;
      }

      // Update players
      for (const player of room.players.values()) {
        if (!player.alive) {
          if (now >= player.respawnAt) {
            player.alive = true;
            player.hp = player.maxHp;
            player.shield = player.maxShield;
            player.position = randomSpawnPosition(player.team);
            player.velocity = { x: 0, y: 0, z: 0 };
            player.spawnProtectionUntil = now + GAME_CONSTANTS.SPAWN_PROTECTION_MS;
          }
          continue;
        }

        this.updatePlayerMovement(player, dt);
        this.handlePlayerFiring(room, player, now);

        // Passive shield regeneration when not recently hit (small steady regen)
        if (player.shield < player.maxShield) {
          player.shield = Math.min(player.maxShield, player.shield + 2.5 * dt);
        }
      }

      // Update projectiles & check collisions
      this.updateProjectiles(room, dt, now);

      // Broadcast snapshot to room
      const remainingSec = room.endsAt ? Math.max(0, Math.ceil((room.endsAt - now) / 1000)) : 0;
      const snapshot = {
        timestamp: now,
        remainingSec,
        teamScores: room.teamScores,
        players: Array.from(room.players.values()).map((p) => ({
          id: p.id,
          name: p.name,
          team: p.team,
          shipColor: p.shipColor,
          connected: p.connected,
          position: p.position,
          rotation: p.rotation,
          hp: Math.ceil(p.hp),
          maxHp: p.maxHp,
          shield: Math.ceil(p.shield),
          maxShield: p.maxShield,
          score: p.score,
          kills: p.kills,
          deaths: p.deaths,
          alive: p.alive,
          boost: p.input.boost,
          spawnProtected: now < p.spawnProtectionUntil,
        })),
        projectiles: room.projectiles.map((pr) => ({
          id: pr.id,
          ownerId: pr.ownerId,
          position: pr.position,
          velocity: pr.velocity,
          color: pr.color,
        })),
        explosions: room.pendingExplosions,
        killFeed: room.killFeed.slice(0, 5),
      };

      room.pendingExplosions = [];
      this.io.to(room.id).emit('game:state', snapshot);
    }
  }

  private updatePlayerMovement(player: PlayerState, dt: number): void {
    const inp = player.input;
    const yaw = clamp(inp.yaw, -Math.PI * 4, Math.PI * 4);
    const pitch = clamp(inp.pitch, -1.35, 1.35);

    player.rotation.yaw = yaw;
    player.rotation.pitch = pitch;
    player.rotation.roll = clamp(-inp.strafe * 0.45, -0.5, 0.5);

    // Forward vector from yaw & pitch
    const cosPitch = Math.cos(pitch);
    const fwdX = -Math.sin(yaw) * cosPitch;
    const fwdY = Math.sin(pitch);
    const fwdZ = -Math.cos(yaw) * cosPitch;

    // Right vector (horizontal)
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);

    const speed = inp.boost ? GAME_CONSTANTS.BOOST_SPEED : GAME_CONSTANTS.BASE_SPEED;
    const vx = (fwdX * inp.forward + rightX * inp.strafe) * speed;
    const vy = (fwdY * inp.forward + inp.vertical * 0.8) * speed;
    const vz = (fwdZ * inp.forward + rightZ * inp.strafe) * speed;

    // Smooth velocity damping
    const lerp = 1 - Math.exp(-9 * dt);
    player.velocity.x += (vx - player.velocity.x) * lerp;
    player.velocity.y += (vy - player.velocity.y) * lerp;
    player.velocity.z += (vz - player.velocity.z) * lerp;

    player.position.x += player.velocity.x * dt;
    player.position.y += player.velocity.y * dt;
    player.position.z += player.velocity.z * dt;

    // Clamp inside spherical arena boundary
    const rSq =
      player.position.x * player.position.x +
      player.position.y * player.position.y +
      player.position.z * player.position.z;
    const maxR = GAME_CONSTANTS.ARENA_RADIUS;
    if (rSq > maxR * maxR) {
      const r = Math.sqrt(rSq);
      const scale = maxR / r;
      player.position.x *= scale;
      player.position.y *= scale;
      player.position.z *= scale;
    }
  }

  private handlePlayerFiring(room: Room, player: PlayerState, now: number): void {
    if (!player.input.firing) return;
    if (now - player.lastFireAt < GAME_CONSTANTS.FIRE_COOLDOWN_MS) return;

    player.lastFireAt = now;
    const { yaw, pitch } = player.rotation;
    const cosPitch = Math.cos(pitch);
    const dirX = -Math.sin(yaw) * cosPitch;
    const dirY = Math.sin(pitch);
    const dirZ = -Math.cos(yaw) * cosPitch;

    const spawnOffset = 3.5;
    room.projectiles.push({
      id: crypto.randomUUID(),
      ownerId: player.id,
      ownerName: player.name,
      team: player.team,
      position: {
        x: player.position.x + dirX * spawnOffset,
        y: player.position.y + dirY * spawnOffset,
        z: player.position.z + dirZ * spawnOffset,
      },
      velocity: {
        x: dirX * GAME_CONSTANTS.PROJECTILE_SPEED + player.velocity.x * 0.25,
        y: dirY * GAME_CONSTANTS.PROJECTILE_SPEED + player.velocity.y * 0.25,
        z: dirZ * GAME_CONSTANTS.PROJECTILE_SPEED + player.velocity.z * 0.25,
      },
      createdAt: now,
      expiresAt: now + GAME_CONSTANTS.PROJECTILE_LIFETIME_MS,
      damage: GAME_CONSTANTS.PROJECTILE_DAMAGE,
      color: player.team === 'alpha' ? '#38bdf8' : player.team === 'beta' ? '#f43f5e' : player.shipColor,
    });
  }

  private updateProjectiles(room: Room, dt: number, now: number): void {
    const activeProjectiles = [];
    const hitRadiusSq = GAME_CONSTANTS.SHIP_HIT_RADIUS * GAME_CONSTANTS.SHIP_HIT_RADIUS;

    for (const proj of room.projectiles) {
      if (now >= proj.expiresAt) continue;

      proj.position.x += proj.velocity.x * dt;
      proj.position.y += proj.velocity.y * dt;
      proj.position.z += proj.velocity.z * dt;

      // Out of arena bounds
      if (
        proj.position.x * proj.position.x +
          proj.position.y * proj.position.y +
          proj.position.z * proj.position.z >
        (GAME_CONSTANTS.ARENA_RADIUS + 20) ** 2
      ) {
        continue;
      }

      let hit = false;
      for (const target of room.players.values()) {
        if (!target.alive) continue;
        if (target.id === proj.ownerId) continue;
        if (room.mode === 'tdm' && target.team !== 'none' && target.team === proj.team) continue;
        if (now < target.spawnProtectionUntil) continue;

        if (distSq(proj.position, target.position) <= hitRadiusSq) {
          hit = true;
          this.applyDamage(room, proj.ownerId, proj.ownerName, target, proj.damage, proj.position, proj.color, now);
          break;
        }
      }

      if (!hit) {
        activeProjectiles.push(proj);
      }
    }

    room.projectiles = activeProjectiles;
  }

  private applyDamage(
    room: Room,
    attackerId: string,
    attackerName: string,
    victim: PlayerState,
    damage: number,
    hitPos: Vec3,
    color: string,
    now: number
  ): void {
    const attacker = room.players.get(attackerId);

    // Absorb with shield first
    let remainingDamage = damage;
    if (victim.shield > 0) {
      const absorbed = Math.min(victim.shield, remainingDamage);
      victim.shield -= absorbed;
      remainingDamage -= absorbed;
    }

    if (remainingDamage > 0) {
      victim.hp = Math.max(0, victim.hp - remainingDamage);
    }

    // Small hit explosion
    room.pendingExplosions.push({
      id: crypto.randomUUID(),
      position: { ...hitPos },
      color,
      size: victim.hp <= 0 ? 2.8 : 0.9,
      timestamp: now,
    });

    if (attacker) {
      attacker.score += 15;
    }

    if (victim.hp <= 0) {
      victim.alive = false;
      victim.deaths += 1;
      victim.respawnAt = now + GAME_CONSTANTS.RESPAWN_DELAY_MS;

      if (attacker) {
        attacker.kills += 1;
        attacker.score += 100;
        if (room.mode === 'tdm' && attacker.team !== 'none') {
          if (attacker.team === 'alpha') room.teamScores.alpha += 1;
          if (attacker.team === 'beta') room.teamScores.beta += 1;
        }
      }

      room.killFeed.unshift({
        id: crypto.randomUUID(),
        killerId: attackerId,
        killerName: attackerName,
        victimId: victim.id,
        victimName: victim.name,
        timestamp: now,
      });
      if (room.killFeed.length > 8) {
        room.killFeed.pop();
      }
    }
  }

  private async finishMatch(room: Room): Promise<void> {
    if (room.status === 'finished') return;
    room.status = 'finished';

    const playersList = Array.from(room.players.values()).sort(
      (a, b) => b.score - a.score || b.kills - a.kills
    );

    if (room.mode === 'tdm') {
      if (room.teamScores.alpha > room.teamScores.beta) {
        room.winner = { type: 'team', id: 'alpha', name: 'Alpha Squadron' };
      } else if (room.teamScores.beta > room.teamScores.alpha) {
        room.winner = { type: 'team', id: 'beta', name: 'Beta Squadron' };
      } else {
        room.winner = { type: 'draw', id: 'draw', name: 'Draw' };
      }
    } else {
      const top = playersList[0];
      if (top) {
        room.winner = { type: 'player', id: top.id, name: top.name };
      } else {
        room.winner = { type: 'draw', id: 'draw', name: 'Draw' };
      }
    }

    const publicState = this.roomManager.toPublicRoomState(room);
    this.io.to(room.id).emit('game:ended', publicState);
    this.io.emit('lobby:rooms', this.roomManager.listPublicRooms());

    // Persist stats & match history
    try {
      await Promise.all(
        playersList.map((p) => {
          const won =
            room.winner?.type === 'player'
              ? room.winner.id === p.id
              : room.winner?.type === 'team'
              ? room.winner.id === p.team
              : false;
          return recordPlayerStats({
            playerName: p.name,
            score: p.score,
            kills: p.kills,
            deaths: p.deaths,
            won,
          });
        })
      );

      await saveMatchHistory({
        roomId: room.id,
        roomName: room.name,
        mode: room.mode,
        winnerName: room.winner?.name || 'Draw',
        winnerType: room.winner?.type || 'draw',
        durationSec: room.matchDurationSec,
        players: playersList.map((p) => ({
          playerId: p.id,
          name: p.name,
          team: p.team,
          score: p.score,
          kills: p.kills,
          deaths: p.deaths,
        })),
        endedAt: new Date(),
      });
    } catch (err) {
      console.error('[DB] Failed to persist match stats:', err);
    }
  }
}
