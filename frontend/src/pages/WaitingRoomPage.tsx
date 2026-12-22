import React, { useState } from 'react';
import { Copy, Check, Crown, Rocket, LogOut, ShieldCheck, Clock, Users } from 'lucide-react';
import { socketService } from '../services/socket';
import { useGameStore } from '../store/useGameStore';

export const WaitingRoomPage: React.FC = () => {
  const { currentRoom, playerId, error } = useGameStore();
  const [copied, setCopied] = useState(false);

  if (!currentRoom) return null;

  const isHost = currentRoom.hostId === playerId;
  const me = currentRoom.players.find((p) => p.id === playerId);
  const allReady = currentRoom.players.every((p) => p.isHost || p.ready);
  const canStart = isHost && currentRoom.players.length >= 2 && allReady;

  const copyRoomId = async () => {
    try {
      await navigator.clipboard.writeText(currentRoom.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="rounded-2xl border border-cyan-500/30 bg-slate-900/80 p-6 sm:p-8 backdrop-blur-md shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-400">
              <span>{currentRoom.mode === 'ffa' ? 'Free For All' : 'Team Deathmatch'}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {Math.floor(currentRoom.matchDurationSec / 60)}m
              </span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
              {currentRoom.name}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-cyan-500/40 bg-slate-950 px-4 py-2 text-center">
              <div className="text-[10px] uppercase tracking-widest text-slate-400">Room ID</div>
              <div className="font-display text-xl font-extrabold tracking-widest text-cyan-300">
                {currentRoom.id}
              </div>
            </div>
            <button
              onClick={() => void copyRoomId()}
              className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-3 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition cursor-pointer"
            >
              {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        {/* Team Switcher for TDM */}
        {currentRoom.mode === 'tdm' && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/60 px-4 py-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Select Squadron
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => socketService.switchTeam('alpha')}
                className={`rounded-lg px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                  me?.team === 'alpha'
                    ? 'bg-sky-500 text-slate-950'
                    : 'border border-sky-500/40 text-sky-300 hover:bg-sky-500/15'
                }`}
              >
                Alpha Squadron
              </button>
              <button
                onClick={() => socketService.switchTeam('beta')}
                className={`rounded-lg px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                  me?.team === 'beta'
                    ? 'bg-rose-500 text-white'
                    : 'border border-rose-500/40 text-rose-300 hover:bg-rose-500/15'
                }`}
              >
                Beta Squadron
              </button>
            </div>
          </div>
        )}

        {/* Players Roster */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-300">
              <Users className="h-4 w-4 text-cyan-400" />
              Pilots in Hangar ({currentRoom.players.length} / {currentRoom.maxPlayers})
            </h2>
            <span className="text-xs text-slate-500">Min 2 pilots to launch</span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {currentRoom.players.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/75 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="h-3.5 w-3.5 rounded-full ring-2 ring-white/20"
                    style={{ backgroundColor: p.shipColor }}
                  />
                  <div>
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-white">
                      {p.name}
                      {p.id === playerId && (
                        <span className="text-[11px] text-cyan-400">(You)</span>
                      )}
                      {p.isHost && <Crown className="h-3.5 w-3.5 text-amber-400" />}
                    </div>
                    {currentRoom.mode === 'tdm' && (
                      <div
                        className={`text-[11px] font-medium ${
                          p.team === 'alpha' ? 'text-sky-400' : 'text-rose-400'
                        }`}
                      >
                        {p.team === 'alpha' ? 'Alpha Squadron' : 'Beta Squadron'}
                      </div>
                    )}
                  </div>
                </div>

                <span
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${
                    p.isHost || p.ready
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {p.isHost ? 'Host' : p.ready ? 'Ready' : 'Waiting'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer Controls */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-6">
          <button
            onClick={() => socketService.leaveRoom()}
            className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-300 hover:bg-slate-800 transition cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Leave Room
          </button>

          <div className="flex items-center gap-3">
            {!isHost && (
              <button
                onClick={() => socketService.toggleReady()}
                className={`flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-bold transition cursor-pointer ${
                  me?.ready
                    ? 'border border-emerald-500/40 bg-emerald-500/20 text-emerald-300'
                    : 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
                }`}
              >
                <ShieldCheck className="h-4 w-4" />
                {me?.ready ? 'Ready!' : 'Mark Ready'}
              </button>
            )}

            {isHost && (
              <button
                disabled={!canStart}
                onClick={() => void socketService.startGame()}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-7 py-3 text-sm font-bold uppercase tracking-wider text-white shadow-lg shadow-cyan-500/25 hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                <Rocket className="h-4 w-4" />
                {currentRoom.players.length < 2
                  ? 'Waiting for Pilots (2+)'
                  : !allReady
                  ? 'Waiting for Ready'
                  : 'Launch Match'}
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};
