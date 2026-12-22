import React, { useEffect, useState } from 'react';
import { Trophy, RefreshCw, ArrowLeft } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';
import { LeaderboardEntry } from '../types/game';

const API_BASE = import.meta.env.VITE_BACKEND_URL || '';

export const LeaderboardPage: React.FC = () => {
  const { setPage } = useGameStore();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const loadLeaderboard = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/leaderboard`);
      const data = (await res.json()) as { leaderboard?: LeaderboardEntry[] };
      setEntries(data.leaderboard || []);
    } catch {
      setEntries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadLeaderboard();
  }, []);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setPage('home')}
            className="rounded-xl border border-slate-700 bg-slate-900 p-2.5 text-slate-300 hover:bg-slate-800 transition cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="font-display text-3xl font-bold text-white">
              GLOBAL <span className="text-amber-400">LEADERBOARD</span>
            </h1>
            <p className="text-sm text-slate-400">Top starfighter commanders across all sectors.</p>
          </div>
        </div>

        <button
          onClick={() => void loadLeaderboard()}
          className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition cursor-pointer"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/75 overflow-hidden backdrop-blur-md">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-400">Loading pilot rankings...</div>
        ) : entries.length === 0 ? (
          <div className="p-12 text-center">
            <Trophy className="mx-auto h-10 w-10 text-slate-600 mb-3" />
            <h3 className="font-display text-lg font-bold text-slate-200">No Records Yet</h3>
            <p className="text-sm text-slate-400 mt-1">
              Complete a multiplayer match to claim the #1 spot on the leaderboard!
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/60 text-xs uppercase tracking-wider text-slate-400">
                  <th className="py-3.5 px-4">Rank</th>
                  <th className="py-3.5 px-4">Pilot</th>
                  <th className="py-3.5 px-4 text-right">Total Score</th>
                  <th className="py-3.5 px-4 text-right">Wins</th>
                  <th className="py-3.5 px-4 text-right">Kills</th>
                  <th className="py-3.5 px-4 text-right">Deaths</th>
                  <th className="py-3.5 px-4 text-right">Matches</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {entries.map((entry, idx) => (
                  <tr key={entry.playerName} className="hover:bg-slate-800/30">
                    <td className="py-3.5 px-4 font-display font-bold">
                      <span
                        className={
                          idx === 0
                            ? 'text-amber-400'
                            : idx === 1
                            ? 'text-slate-300'
                            : idx === 2
                            ? 'text-amber-600'
                            : 'text-slate-500'
                        }
                      >
                        #{idx + 1}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-white">{entry.playerName}</td>
                    <td className="py-3.5 px-4 text-right font-display font-bold text-cyan-300">
                      {entry.totalScore}
                    </td>
                    <td className="py-3.5 px-4 text-right text-amber-300 font-semibold">
                      {entry.wins}
                    </td>
                    <td className="py-3.5 px-4 text-right text-emerald-400">{entry.kills}</td>
                    <td className="py-3.5 px-4 text-right text-rose-400">{entry.deaths}</td>
                    <td className="py-3.5 px-4 text-right text-slate-400">
                      {entry.matchesPlayed}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
};
