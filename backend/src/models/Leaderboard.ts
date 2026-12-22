import mongoose, { Schema, Document } from 'mongoose';
import { getMongoStatus } from '../config/db';

export interface ILeaderboardEntry {
  playerName: string;
  totalScore: number;
  kills: number;
  deaths: number;
  wins: number;
  matchesPlayed: number;
  updatedAt: Date;
}

interface ILeaderboardDoc extends ILeaderboardEntry, Document {}

const LeaderboardSchema = new Schema<ILeaderboardDoc>({
  playerName: { type: String, required: true, unique: true, index: true },
  totalScore: { type: Number, default: 0 },
  kills: { type: Number, default: 0 },
  deaths: { type: Number, default: 0 },
  wins: { type: Number, default: 0 },
  matchesPlayed: { type: Number, default: 0 },
  updatedAt: { type: Date, default: Date.now },
});

export const LeaderboardModel = mongoose.model<ILeaderboardDoc>('Leaderboard', LeaderboardSchema);

// In-memory fallback store when MongoDB is not running
const memoryLeaderboard = new Map<string, ILeaderboardEntry>();

export async function recordPlayerStats(params: {
  playerName: string;
  score: number;
  kills: number;
  deaths: number;
  won: boolean;
}): Promise<void> {
  const cleanName = params.playerName.trim().slice(0, 20);
  if (!cleanName) return;

  if (getMongoStatus()) {
    await LeaderboardModel.findOneAndUpdate(
      { playerName: cleanName },
      {
        $inc: {
          totalScore: params.score,
          kills: params.kills,
          deaths: params.deaths,
          wins: params.won ? 1 : 0,
          matchesPlayed: 1,
        },
        $set: { updatedAt: new Date() },
      },
      { upsert: true, new: true }
    );
    return;
  }

  const existing = memoryLeaderboard.get(cleanName) || {
    playerName: cleanName,
    totalScore: 0,
    kills: 0,
    deaths: 0,
    wins: 0,
    matchesPlayed: 0,
    updatedAt: new Date(),
  };

  existing.totalScore += params.score;
  existing.kills += params.kills;
  existing.deaths += params.deaths;
  existing.wins += params.won ? 1 : 0;
  existing.matchesPlayed += 1;
  existing.updatedAt = new Date();
  memoryLeaderboard.set(cleanName, existing);
}

export async function getTopLeaderboard(limit = 25): Promise<ILeaderboardEntry[]> {
  if (getMongoStatus()) {
    const docs = await LeaderboardModel.find()
      .sort({ totalScore: -1, kills: -1 })
      .limit(limit)
      .lean();
    return docs.map((d) => ({
      playerName: d.playerName,
      totalScore: d.totalScore,
      kills: d.kills,
      deaths: d.deaths,
      wins: d.wins,
      matchesPlayed: d.matchesPlayed,
      updatedAt: d.updatedAt,
    }));
  }

  return Array.from(memoryLeaderboard.values())
    .sort((a, b) => b.totalScore - a.totalScore || b.kills - a.kills)
    .slice(0, limit);
}
