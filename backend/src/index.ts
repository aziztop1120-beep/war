import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import { connectDatabase } from './config/db';
import { GameEngine } from './game/gameEngine';
import { RoomManager } from './game/roomManager';
import { createApiRouter } from './routes/api';
import { registerSocketHandlers } from './socket/handlers';

dotenv.config();

const PORT = Number(process.env.PORT) || 3001;
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';

async function bootstrap() {
  await connectDatabase();

  const app = express();
  app.use(cors({ origin: CORS_ORIGIN }));
  app.use(express.json());

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: CORS_ORIGIN,
      methods: ['GET', 'POST'],
    },
    pingInterval: 10000,
    pingTimeout: 5000,
  });

  const roomManager = new RoomManager();
  const gameEngine = new GameEngine(io, roomManager);

  app.use('/api', createApiRouter(io, roomManager));

  registerSocketHandlers(io, roomManager, gameEngine);
  gameEngine.start();

  server.listen(PORT, () => {
    console.log(`[SPACE WAR] Backend listening on http://localhost:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Fatal server error:', err);
  process.exit(1);
});
