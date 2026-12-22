import React from 'react';
import { Play, PlusCircle, LogIn, Trophy, HelpCircle, Users, Rocket, Shield, Zap } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';

export const HomePage: React.FC = () => {
  const { playerName, setPlayerName, setPage, setShowHowToPlay, onlineCount, connected } =
    useGameStore();

  return (
    <main className="mx-auto flex min-h-[calc(100vh-65px)] max-w-6xl flex-col justify-center px-4 py-10 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
        {/* Hero Left */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-cyan-300 uppercase">
            <span className={`h-2 w-2 rounded-full ${connected ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`} />
            {onlineCount} {onlineCount === 1 ? 'Pilot' : 'Pilots'} Online Now
          </div>

          <h1 className="font-display text-5xl font-black tracking-tight text-white sm:text-6xl lg:text-7xl leading-[1.05]">
            SPACE{' '}
            <span className="bg-gradient-to-r from-cyan-400 via-sky-300 to-indigo-400 bg-clip-text text-transparent">
              WAR
            </span>
          </h1>

          <p className="max-w-xl text-base text-slate-300 sm:text-lg leading-relaxed">
            Real-time 3D multiplayer starfighter combat in your browser. Create a private sector, invite friends with a Room ID, and battle in Free For All or Team Deathmatch.
          </p>

          {/* Pilot Name Input */}
          <div className="max-w-md">
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Pilot Callsign
            </label>
            <input
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              maxLength={20}
              placeholder="Enter your callsign..."
              className="w-full rounded-xl border border-slate-700 bg-slate-900/90 px-4 py-3 text-sm font-medium text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/30"
            />
          </div>

          {/* Primary Action Buttons */}
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              onClick={() => setPage('lobby')}
              className="glow-cyan flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-white shadow-lg shadow-cyan-500/25 hover:brightness-110 transition cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" />
              Play Now
            </button>

            <button
              onClick={() => setPage('create-room')}
              className="flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-5 py-3.5 text-sm font-semibold text-cyan-200 hover:bg-cyan-500/20 transition cursor-pointer"
            >
              <PlusCircle className="h-4 w-4" />
              Create Room
            </button>

            <button
              onClick={() => setPage('join-room')}
              className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-5 py-3.5 text-sm font-semibold text-slate-200 hover:border-slate-500 hover:bg-slate-800 transition cursor-pointer"
            >
              <LogIn className="h-4 w-4" />
              Join Room
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2 text-sm">
            <button
              onClick={() => setShowHowToPlay(true)}
              className="flex items-center gap-1.5 text-slate-400 hover:text-cyan-300 transition cursor-pointer"
            >
              <HelpCircle className="h-4 w-4" />
              How to Play
            </button>
            <span className="text-slate-700">•</span>
            <button
              onClick={() => setPage('leaderboard')}
              className="flex items-center gap-1.5 text-slate-400 hover:text-amber-300 transition cursor-pointer"
            >
              <Trophy className="h-4 w-4" />
              Global Leaderboard
            </button>
          </div>
        </div>

        {/* Feature Cards Right */}
        <div className="lg:col-span-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-5 backdrop-blur-md">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
              <Rocket className="h-5 w-5" />
            </div>
            <h3 className="font-display text-base font-bold text-white">3D Space Dogfights</h3>
            <p className="mt-1 text-sm text-slate-400">
              Smooth 60fps Three.js space arena with starfields, glowing laser cannons, thruster trails, and explosion effects.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-5 backdrop-blur-md">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/15 text-purple-400">
              <Users className="h-5 w-5" />
            </div>
            <h3 className="font-display text-base font-bold text-white">2–8 Player Squadrons</h3>
            <p className="mt-1 text-sm text-slate-400">
              Play Free For All or Team Deathmatch with friends using a shareable 6-character Room ID.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-5 backdrop-blur-md sm:col-span-2 lg:col-span-1">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Shield className="h-5 w-5" />
            </div>
            <h3 className="font-display text-base font-bold text-white">Server-Authoritative Combat</h3>
            <p className="mt-1 text-sm text-slate-400">
              Real-time Socket.IO hit detection, shield &amp; HP tracking, auto-reconnect, and persistent leaderboard stats.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom quick status bar */}
      <div className="mt-12 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800/80 bg-slate-950/60 px-5 py-3.5 text-xs text-slate-400">
        <div className="flex items-center gap-2">
          <Zap className="h-4 w-4 text-cyan-400" />
          <span>Controls: <strong className="text-slate-200">WASD</strong> Move • <strong className="text-slate-200">Mouse / Arrows</strong> Aim • <strong className="text-slate-200">Space / Click</strong> Fire • <strong className="text-slate-200">Shift</strong> Boost</span>
        </div>
        <span>Works on Desktop, Laptop &amp; Tablet</span>
      </div>
    </main>
  );
};
