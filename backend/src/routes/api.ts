import { Router } from 'express';
import { Server } from 'socket.io';
import { getMongoStatus } from '../config/db';
import { RoomManager } from '../game/roomManager';
import { getTopLeaderboard } from '../models/Leaderboard';
import { getRecentMatches } from '../models/MatchHistory';

export function createApiRouter(io: Server, roomManager: RoomManager): Router {
  const router = Router();

  router.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'space-war-backend',
      mongoConnected: getMongoStatus(),
      onlinePlayers: io.engine.clientsCount,
      activeRooms: roomManager.listPublicRooms().length,
    });
  });

  router.get('/stats', (_req, res) => {
    res.json({
      onlinePlayers: io.engine.clientsCount,
      activeRooms: roomManager.listPublicRooms().length,
    });
  });

  router.get('/rooms', (_req, res) => {
    res.json({
      rooms: roomManager.listPublicRooms(),
    });
  });

  router.get('/leaderboard', async (_req, res) => {
    try {
      const entries = await getTopLeaderboard(25);
      res.json({ leaderboard: entries });
    } catch (err) {
      res.status(500).json({ error: 'Failed to load leaderboard' });
    }
  });

  router.get('/matches', async (_req, res) => {
    try {
      const matches = await getRecentMatches(10);
      res.json({ matches });
    } catch (err) {
      res.status(500).json({ error: 'Failed to load recent matches' });
    }
  });

  return router;
}
