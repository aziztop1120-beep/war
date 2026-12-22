import mongoose, { Schema, Document } from 'mongoose';
import { getMongoStatus } from '../config/db';
import { GameMode } from '../game/types';

export interface IMatchResultPlayer {
  playerId: string;
  name: string;
  team: string;
  score: number;
  kills: number;
  deaths: number;
}

export interface IMatchHistory {
  roomId: string;
  roomName: string;
  mode: GameMode;
  winnerName: string;
  winnerType: 'player' | 'team' | 'draw';
  durationSec: number;
  players: IMatchResultPlayer[];
  endedAt: Date;
}

interface IMatchHistoryDoc extends IMatchHistory, Document {}

const MatchHistorySchema = new Schema<IMatchHistoryDoc>({
  roomId: { type: String, required: true },
  roomName: { type: String, required: true },
  mode: { type: String, enum: ['ffa', 'tdm'], required: true },
  winnerName: { type: String, required: true },
  winnerType: { type: String, enum: ['player', 'team', 'draw'], required: true },
  durationSec: { type: Number, required: true },
  players: [
    {
      playerId: String,
      name: String,
      team: String,
      score: Number,
      kills: Number,
      deaths: Number,
    },
  ],
  endedAt: { type: Date, default: Date.now },
});

export const MatchHistoryModel = mongoose.model<IMatchHistoryDoc>('MatchHistory', MatchHistorySchema);

const memoryMatches: IMatchHistory[] = [];

export async function saveMatchHistory(entry: IMatchHistory): Promise<void> {
  if (getMongoStatus()) {
    await MatchHistoryModel.create(entry);
    return;
  }
  memoryMatches.unshift(entry);
  if (memoryMatches.length > 50) {
    memoryMatches.pop();
  }
}

export async function getRecentMatches(limit = 10): Promise<IMatchHistory[]> {
  if (getMongoStatus()) {
    return MatchHistoryModel.find().sort({ endedAt: -1 }).limit(limit).lean();
  }
  return memoryMatches.slice(0, limit);
}
