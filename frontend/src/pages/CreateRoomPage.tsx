import React, { useState } from 'react';
import { ArrowLeft, Rocket, Users, Clock, Swords } from 'lucide-react';
import { socketService } from '../services/socket';
import { useGameStore } from '../store/useGameStore';
import { GameMode } from '../types/game';

export const CreateRoomPage: React.FC = () => {
  const { playerName, setPlayerName, setPage, error } = useGameStore();
  const [roomName, setRoomName] = useState(`${playerName || 'Commander'}'s Sector`);
  const [mode, setMode] = useState<GameMode>('ffa');
  const [maxPlayers, setMaxPlayers] = useState(6);
  const [matchDurationSec, setMatchDurationSec] = useState(180);
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await socketService.createRoom({
      roomName: roomName.trim() || 'Space Sector',
      mode,
      maxPlayers,
      matchDurationSec,
    });
    setLoading(false);
  };

  return (
    <main className="mx-auto max-w-xl px-4 py-10 sm:px-6">
      <button
        onClick={() => setPage('lobby')}
        className="mb-6 flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Lobby
      </button>

      <div className="rounded-2xl border border-cyan-500/25 bg-slate-900/80 p-6 sm:p-8 backdrop-blur-md shadow-2xl">
        <h1 className="font-display text-2xl font-bold text-white">
          CREATE <span className="text-cyan-400">ROOM</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1 mb-6">
          Configure your sector and invite friends with the generated Room ID.
        </p>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleCreate} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Your Pilot Callsign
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
              Room Name
            </label>
            <input
              type="text"
              required
              maxLength={32}
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-white focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              <span className="inline-flex items-center gap-1.5">
                <Swords className="h-3.5 w-3.5 text-cyan-400" />
                Game Mode
              </span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMode('ffa')}
                className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                  mode === 'ffa'
                    ? 'border-cyan-400 bg-cyan-500/15 text-white'
                    : 'border-slate-700 bg-slate-950 text-slate-400 hover:border-slate-600'
                }`}
              >
                <div className="font-display text-sm font-bold">Free For All</div>
                <div className="text-xs text-slate-400 mt-0.5">Every pilot for themselves</div>
              </button>
              <button
                type="button"
                onClick={() => setMode('tdm')}
                className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                  mode === 'tdm'
                    ? 'border-cyan-400 bg-cyan-500/15 text-white'
                    : 'border-slate-700 bg-slate-950 text-slate-400 hover:border-slate-600'
                }`}
              >
                <div className="font-display text-sm font-bold">Team Deathmatch</div>
                <div className="text-xs text-slate-400 mt-0.5">Alpha vs Beta squadrons</div>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-cyan-400" />
                  Max Players ({maxPlayers})
                </span>
              </label>
              <input
                type="range"
                min={2}
                max={8}
                value={maxPlayers}
                onChange={(e) => setMaxPlayers(Number(e.target.value))}
                className="w-full accent-cyan-400"
              />
              <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                <span>2</span>
                <span>8</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-cyan-400" />
                  Match Time
                </span>
              </label>
              <select
                value={matchDurationSec}
                onChange={(e) => setMatchDurationSec(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
              >
                <option value={120}>2 Minutes</option>
                <option value={180}>3 Minutes</option>
                <option value={300}>5 Minutes</option>
                <option value={420}>7 Minutes</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 py-3.5 text-sm font-bold uppercase tracking-wider text-white shadow-lg shadow-cyan-500/25 hover:brightness-110 disabled:opacity-50 transition cursor-pointer"
          >
            <Rocket className="h-4 w-4" />
            {loading ? 'Creating Sector...' : 'Create Battle Room'}
          </button>
        </form>
      </div>
    </main>
  );
};
