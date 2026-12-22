import React from 'react';
import { X, Keyboard, Mouse, Crosshair, Users, Shield } from 'lucide-react';
import { useGameStore } from '../store/useGameStore';

export const HowToPlayModal: React.FC = () => {
  const { showHowToPlay, setShowHowToPlay } = useGameStore();
  if (!showHowToPlay) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl rounded-2xl border border-cyan-500/30 bg-slate-900/95 p-6 shadow-2xl shadow-cyan-950/50 max-h-[90vh] overflow-y-auto">
        <button
          onClick={() => setShowHowToPlay(false)}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <h2 className="font-display text-2xl font-bold text-white mb-1">
          HOW TO <span className="text-cyan-400">PLAY</span>
        </h2>
        <p className="text-sm text-slate-400 mb-6">
          Master your starfighter, coordinate with friends, and dominate the sector.
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <div className="flex items-center gap-2 text-cyan-400 font-semibold mb-2">
              <Keyboard className="h-4 w-4" />
              Flight Controls
            </div>
            <ul className="space-y-1.5 text-sm text-slate-300">
              <li><span className="font-mono text-cyan-300">W / S</span> — Thrust Forward / Reverse</li>
              <li><span className="font-mono text-cyan-300">A / D</span> — Strafe Left / Right</li>
              <li><span className="font-mono text-cyan-300">E / Q</span> — Ascend / Descend</li>
              <li><span className="font-mono text-cyan-300">Shift</span> — Afterburner Boost</li>
            </ul>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <div className="flex items-center gap-2 text-rose-400 font-semibold mb-2">
              <Mouse className="h-4 w-4" />
              Aim &amp; Weapons
            </div>
            <ul className="space-y-1.5 text-sm text-slate-300">
              <li><span className="font-mono text-rose-300">Click Arena</span> — Lock Mouse Aim</li>
              <li><span className="font-mono text-rose-300">Mouse / Arrows</span> — Steer Pitch &amp; Yaw</li>
              <li><span className="font-mono text-rose-300">Space / Left Click</span> — Fire Lasers</li>
              <li><span className="font-mono text-rose-300">ESC</span> — Unlock Cursor / Menu</li>
            </ul>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <div className="flex items-center gap-2 text-purple-400 font-semibold mb-2">
              <Users className="h-4 w-4" />
              Multiplayer Rooms
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              Create a room to get a unique 6-character <strong className="text-white">Room ID</strong>. Share it with 2–8 friends so they can join via <strong className="text-white">Join Room</strong> or the <strong className="text-white">Lobby</strong>.
            </p>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <div className="flex items-center gap-2 text-emerald-400 font-semibold mb-2">
              <Shield className="h-4 w-4" />
              Combat &amp; Modes
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              <strong className="text-white">Free For All:</strong> Every pilot for themselves.
              <br />
              <strong className="text-white">Team Deathmatch:</strong> Alpha vs Beta squadrons.
              <br />
              Shields recharge over time; destroyed ships respawn in 3 seconds.
            </p>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={() => setShowHowToPlay(false)}
            className="flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-cyan-400 transition cursor-pointer"
          >
            <Crosshair className="h-4 w-4" />
            Ready to Launch
          </button>
        </div>
      </div>
    </div>
  );
};
