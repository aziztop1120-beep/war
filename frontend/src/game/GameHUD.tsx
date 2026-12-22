import React from 'react';
import { Volume2, VolumeX, LogOut, Crosshair, Zap, Shield, Heart } from 'lucide-react';
import { socketService } from '../services/socket';
import { useGameStore } from '../store/useGameStore';
import { TouchControlState } from './SpaceArenaCanvas';

interface GameHUDProps {
  pointerLocked: boolean;
  touchControlsRef: React.MutableRefObject<TouchControlState>;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export const GameHUD: React.FC<GameHUDProps> = ({ pointerLocked, touchControlsRef }) => {
  const { gameSnapshot, currentRoom, playerId, settings, updateSettings } = useGameStore();

  const localPlayer = gameSnapshot?.players.find((p) => p.id === playerId);
  const remainingSec = gameSnapshot?.remainingSec ?? currentRoom?.matchDurationSec ?? 0;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-3 sm:p-5 select-none">
      {/* Top Bar */}
      <div className="flex items-start justify-between gap-4">
        {/* Top-Left: Scoreboard Summary */}
        <div className="rounded-xl border border-cyan-500/25 bg-slate-950/70 px-3.5 py-2.5 backdrop-blur-md text-xs space-y-1 min-w-[160px]">
          <div className="font-display text-[11px] font-bold uppercase tracking-wider text-cyan-400">
            {currentRoom?.name || 'Sector'}
          </div>
          {localPlayer && (
            <div className="flex items-center gap-3 text-slate-200">
              <span>
                Score: <strong className="text-cyan-300">{localPlayer.score}</strong>
              </span>
              <span>
                K/D:{' '}
                <strong className="text-emerald-400">{localPlayer.kills}</strong>/
                <strong className="text-rose-400">{localPlayer.deaths}</strong>
              </span>
            </div>
          )}
        </div>

        {/* Top-Center: Match Timer + TDM Scores */}
        <div className="flex flex-col items-center gap-1.5">
          <div className="rounded-xl border border-cyan-500/35 bg-slate-950/80 px-5 py-2 backdrop-blur-md text-center shadow-lg">
            <div className="font-display text-2xl font-black tracking-wider text-white">
              {formatTime(remainingSec)}
            </div>
          </div>

          {currentRoom?.mode === 'tdm' && gameSnapshot && (
            <div className="flex items-center gap-4 rounded-lg border border-slate-800 bg-slate-950/80 px-4 py-1 text-xs font-bold">
              <span className="text-sky-400">
                ALPHA {gameSnapshot.teamScores.alpha}
              </span>
              <span className="text-slate-600">|</span>
              <span className="text-rose-400">
                {gameSnapshot.teamScores.beta} BETA
              </span>
            </div>
          )}
        </div>

        {/* Top-Right: Kill Feed + Quick Controls */}
        <div className="flex flex-col items-end gap-2">
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
              className="rounded-lg border border-slate-700 bg-slate-950/80 p-2 text-slate-300 hover:text-white transition cursor-pointer"
              title="Toggle Sound"
            >
              {settings.soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-rose-400" />}
            </button>
            <button
              onClick={() => socketService.leaveRoom()}
              className="flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/30 transition cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Leave
            </button>
          </div>

          {/* Kill Feed */}
          <div className="space-y-1 text-right">
            {gameSnapshot?.killFeed.slice(0, 4).map((ev) => (
              <div
                key={ev.id}
                className="rounded-md bg-slate-950/75 px-2.5 py-1 text-[11px] text-slate-300 border border-slate-800/80"
              >
                <span className="font-semibold text-cyan-300">{ev.killerName}</span>
                <span className="mx-1.5 text-slate-500">destroyed</span>
                <span className="font-semibold text-rose-400">{ev.victimName}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Center Crosshair & Prompts */}
      <div className="flex flex-col items-center justify-center">
        {localPlayer?.alive ? (
          <div className="relative flex items-center justify-center">
            <Crosshair className="h-8 w-8 text-cyan-400/75" strokeWidth={1.5} />
            {!pointerLocked && (
              <div className="absolute top-12 whitespace-nowrap rounded-full border border-cyan-500/30 bg-slate-950/80 px-3.5 py-1 text-[11px] text-cyan-200">
                Click arena to lock mouse aim • WASD Move • Space/Click Fire • Shift Boost
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-rose-500/40 bg-slate-950/85 px-6 py-4 text-center backdrop-blur-md">
            <div className="font-display text-xl font-extrabold text-rose-400">
              SHIP DESTROYED
            </div>
            <div className="text-xs text-slate-300 mt-1">
              Respawning in sector shortly...
            </div>
          </div>
        )}
      </div>

      {/* Bottom Bar: HP/Shield, Touch Controls, Radar */}
      <div className="flex items-end justify-between gap-4">
        {/* Bottom-Left: Ship Status */}
        <div className="w-60 rounded-xl border border-cyan-500/25 bg-slate-950/75 p-3.5 backdrop-blur-md space-y-2.5">
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="flex items-center gap-1 font-semibold text-sky-300">
                <Shield className="h-3.5 w-3.5" /> Shield
              </span>
              <span className="font-mono text-sky-200">
                {localPlayer?.shield ?? 0} / {localPlayer?.maxShield ?? 50}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-sky-400 transition-all duration-100"
                style={{
                  width: `${
                    localPlayer ? (localPlayer.shield / localPlayer.maxShield) * 100 : 0
                  }%`,
                }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="flex items-center gap-1 font-semibold text-emerald-300">
                <Heart className="h-3.5 w-3.5" /> Hull HP
              </span>
              <span className="font-mono text-emerald-200">
                {localPlayer?.hp ?? 0} / {localPlayer?.maxHp ?? 100}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full transition-all duration-100"
                style={{
                  width: `${
                    localPlayer ? (localPlayer.hp / localPlayer.maxHp) * 100 : 0
                  }%`,
                  backgroundColor:
                    (localPlayer?.hp ?? 100) > 40 ? '#22c55e' : '#f43f5e',
                }}
              />
            </div>
          </div>

          {localPlayer?.boost && (
            <div className="flex items-center gap-1 text-[11px] font-bold text-cyan-300">
              <Zap className="h-3.5 w-3.5" /> AFTERBURNER ACTIVE
            </div>
          )}
        </div>

        {/* Tablet / Touch Controls (shown on touch/smaller viewports) */}
        <div className="pointer-events-auto flex items-center gap-3 lg:hidden">
          <button
            onTouchStart={() => {
              touchControlsRef.current.forward = 1;
            }}
            onTouchEnd={() => {
              touchControlsRef.current.forward = 0;
            }}
            className="rounded-xl border border-slate-700 bg-slate-900/85 px-4 py-3 text-xs font-bold text-slate-200 active:bg-cyan-500/30"
          >
            THRUST
          </button>
          <button
            onTouchStart={() => {
              touchControlsRef.current.boost = true;
            }}
            onTouchEnd={() => {
              touchControlsRef.current.boost = false;
            }}
            className="rounded-xl border border-sky-500/40 bg-sky-500/20 px-4 py-3 text-xs font-bold text-sky-200 active:bg-sky-500/40"
          >
            BOOST
          </button>
          <button
            onTouchStart={() => {
              touchControlsRef.current.firing = true;
            }}
            onTouchEnd={() => {
              touchControlsRef.current.firing = false;
            }}
            className="rounded-xl border border-rose-500/50 bg-rose-500/25 px-5 py-3 text-xs font-bold text-rose-200 active:bg-rose-500/50"
          >
            FIRE
          </button>
        </div>

        {/* Bottom-Right: Tactical 2D Radar */}
        <div className="relative h-28 w-28 sm:h-32 sm:w-32 rounded-full border border-cyan-500/35 bg-slate-950/75 backdrop-blur-md overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-16 w-16 rounded-full border border-cyan-500/15" />
          </div>
          <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white" />
          {gameSnapshot?.players.map((p) => {
            if (!p.alive || p.id === playerId || !localPlayer) return null;
            const dx = (p.position.x - localPlayer.position.x) / 140;
            const dz = (p.position.z - localPlayer.position.z) / 140;
            const xPct = Math.max(8, Math.min(92, 50 + dx * 45));
            const yPct = Math.max(8, Math.min(92, 50 + dz * 45));
            const isAlly =
              currentRoom?.mode === 'tdm' && p.team !== 'none' && p.team === localPlayer.team;
            return (
              <div
                key={p.id}
                className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  left: `${xPct}%`,
                  top: `${yPct}%`,
                  backgroundColor: isAlly ? '#38bdf8' : '#f43f5e',
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
};
