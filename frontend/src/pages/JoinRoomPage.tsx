import React, { useState } from 'react';
import { ArrowLeft, LogIn } from 'lucide-react';
import { socketService } from '../services/socket';
import { useGameStore } from '../store/useGameStore';

export const JoinRoomPage: React.FC = () => {
  const { playerName, setPlayerName, setPage, error } = useGameStore();
  const [roomId, setRoomId] = useState('');
  const [loading, setLoading] = useState(false);

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomId.trim()) return;
    setLoading(true);
    await socketService.joinRoom(roomId);
    setLoading(false);
  };

  return (
    <main className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <button
        onClick={() => setPage('lobby')}
        className="mb-6 flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Lobby
      </button>

      <div className="rounded-2xl border border-cyan-500/25 bg-slate-900/80 p-6 sm:p-8 backdrop-blur-md shadow-2xl">
        <h1 className="font-display text-2xl font-bold text-white">
          JOIN <span className="text-cyan-400">ROOM</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1 mb-6">
          Enter the 6-character Room ID shared by your friend.
        </p>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleJoin} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Pilot Callsign
            </label>
            <input
              type="text"
              required
              maxLength={20}
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Room ID
            </label>
            <input
              type="text"
              required
              maxLength={12}
              value={roomId}
              onChange={(e) => setRoomId(e.target.value.toUpperCase())}
              placeholder="e.g. X7K9P2"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-center font-display text-xl font-bold tracking-[0.25em] text-cyan-300 uppercase placeholder-slate-600 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !roomId.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-3.5 text-sm font-bold uppercase tracking-wider text-white shadow-lg shadow-cyan-500/25 hover:brightness-110 disabled:opacity-50 transition cursor-pointer"
          >
            <LogIn className="h-4 w-4" />
            {loading ? 'Connecting...' : 'Enter Sector'}
          </button>
        </form>
      </div>
    </main>
  );
};
