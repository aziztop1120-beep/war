import React from 'react';
import { Rocket, Trophy, Settings, HelpCircle, Users, Wifi, WifiOff, Gamepad2 } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';

export const Navbar: React.FC = () => {
  const { page, setPage, connected, onlineCount, setShowHowToPlay, currentRoom } = useGameStore();

  if (page === 'arena') return null;

  return (
    <header className="sticky top-0 z-30 border-b border-cyan-500/20 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <button
          onClick={() => setPage('home')}
          className="flex items-center gap-2.5 text-left group cursor-pointer"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/25 group-hover:scale-105 transition">
            <Rocket className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="font-display text-lg font-extrabold tracking-wider text-white">
              SPACE <span className="text-cyan-400">WAR</span>
            </span>
            <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400 hidden sm:block">
              Multiplayer 3D Arena
            </p>
          </div>
        </button>

        <nav className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => setPage('lobby')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs sm:text-sm font-medium transition cursor-pointer ${
              page === 'lobby'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            }`}
          >
            <Gamepad2 className="h-4 w-4" />
            <span className="hidden sm:inline">Lobby</span>
          </button>

          <button
            onClick={() => setPage('leaderboard')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs sm:text-sm font-medium transition cursor-pointer ${
              page === 'leaderboard'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            }`}
          >
            <Trophy className="h-4 w-4" />
            <span className="hidden sm:inline">Leaderboard</span>
          </button>

          <button
            onClick={() => setShowHowToPlay(true)}
            className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs sm:text-sm font-medium text-slate-300 hover:bg-slate-800/80 hover:text-white transition cursor-pointer"
          >
            <HelpCircle className="h-4 w-4" />
            <span className="hidden md:inline">How to Play</span>
          </button>

          <button
            onClick={() => setPage('settings')}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs sm:text-sm font-medium transition cursor-pointer ${
              page === 'settings'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            }`}
          >
            <Settings className="h-4 w-4" />
            <span className="hidden sm:inline">Settings</span>
          </button>

          {currentRoom && (
            <button
              onClick={() => setPage(currentRoom.status === 'playing' ? 'arena' : 'waiting-room')}
              className="ml-1 rounded-lg bg-emerald-500/20 border border-emerald-500/40 px-2.5 py-1.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/30 transition cursor-pointer"
            >
              Room: {currentRoom.id}
            </button>
          )}

          <div className="ml-2 hidden sm:flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-900/80 px-3 py-1.5 text-xs">
            {connected ? (
              <Wifi className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <WifiOff className="h-3.5 w-3.5 text-rose-400" />
            )}
            <Users className="h-3.5 w-3.5 text-cyan-400" />
            <span className="font-semibold text-slate-200">{onlineCount}</span>
          </div>
        </nav>
      </div>
    </header>
  );
};
