import React from 'react';
import { ArrowLeft, Volume2, Music, MousePointer, Monitor } from 'lucide-react';
import { audioEngine } from '../services/audio';
import { useGameStore } from '../store/useGameStore';

export const SettingsPage: React.FC = () => {
  const { settings, updateSettings, setPage } = useGameStore();

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <button
        onClick={() => setPage('home')}
        className="mb-6 flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </button>

      <div className="rounded-2xl border border-cyan-500/25 bg-slate-900/80 p-6 sm:p-8 backdrop-blur-md space-y-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">
            SYSTEM <span className="text-cyan-400">SETTINGS</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Customize audio, flight controls, and 3D rendering quality.
          </p>
        </div>

        {/* Audio Section */}
        <div className="space-y-4 border-t border-slate-800 pt-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-cyan-400">Audio</h2>

          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3">
            <div className="flex items-center gap-3">
              <Volume2 className="h-5 w-5 text-cyan-400" />
              <div>
                <div className="text-sm font-semibold text-white">Sound Effects</div>
                <div className="text-xs text-slate-400">Lasers, explosions, UI clicks</div>
              </div>
            </div>
            <button
              onClick={() => {
                updateSettings({ soundEnabled: !settings.soundEnabled });
                audioEngine.playClick();
              }}
              className={`h-7 w-12 rounded-full transition p-1 cursor-pointer ${
                settings.soundEnabled ? 'bg-cyan-500' : 'bg-slate-700'
              }`}
            >
              <div
                className={`h-5 w-5 rounded-full bg-white transition-transform ${
                  settings.soundEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3">
            <div className="flex items-center gap-3">
              <Music className="h-5 w-5 text-purple-400" />
              <div>
                <div className="text-sm font-semibold text-white">Space Music</div>
                <div className="text-xs text-slate-400">Ambient cosmic soundtrack</div>
              </div>
            </div>
            <button
              onClick={() => {
                updateSettings({ musicEnabled: !settings.musicEnabled });
                audioEngine.playClick();
              }}
              className={`h-7 w-12 rounded-full transition p-1 cursor-pointer ${
                settings.musicEnabled ? 'bg-cyan-500' : 'bg-slate-700'
              }`}
            >
              <div
                className={`h-5 w-5 rounded-full bg-white transition-transform ${
                  settings.musicEnabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3">
            <div className="flex justify-between text-sm mb-2">
              <span className="font-semibold text-white">Master Volume</span>
              <span className="text-cyan-300 font-mono">
                {Math.round(settings.masterVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={settings.masterVolume}
              onChange={(e) => updateSettings({ masterVolume: Number(e.target.value) })}
              className="w-full accent-cyan-400"
            />
          </div>
        </div>

        {/* Controls Section */}
        <div className="space-y-4 border-t border-slate-800 pt-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-cyan-400">Controls</h2>

          <div className="rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3">
            <div className="flex justify-between text-sm mb-2">
              <span className="flex items-center gap-2 font-semibold text-white">
                <MousePointer className="h-4 w-4 text-cyan-400" />
                Aim Sensitivity
              </span>
              <span className="text-cyan-300 font-mono">{settings.mouseSensitivity.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min={0.3}
              max={2.0}
              step={0.1}
              value={settings.mouseSensitivity}
              onChange={(e) => updateSettings({ mouseSensitivity: Number(e.target.value) })}
              className="w-full accent-cyan-400"
            />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3">
            <div>
              <div className="text-sm font-semibold text-white">Invert Y-Axis</div>
              <div className="text-xs text-slate-400">Flight-stick pitch direction</div>
            </div>
            <button
              onClick={() => updateSettings({ invertY: !settings.invertY })}
              className={`h-7 w-12 rounded-full transition p-1 cursor-pointer ${
                settings.invertY ? 'bg-cyan-500' : 'bg-slate-700'
              }`}
            >
              <div
                className={`h-5 w-5 rounded-full bg-white transition-transform ${
                  settings.invertY ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Graphics Section */}
        <div className="space-y-3 border-t border-slate-800 pt-5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-cyan-400">Graphics</h2>
          <div className="grid grid-cols-2 gap-3">
            {(['high', 'medium'] as const).map((q) => (
              <button
                key={q}
                onClick={() => updateSettings({ graphicsQuality: q })}
                className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold capitalize transition cursor-pointer ${
                  settings.graphicsQuality === q
                    ? 'border-cyan-400 bg-cyan-500/15 text-white'
                    : 'border-slate-700 bg-slate-950 text-slate-400 hover:border-slate-600'
                }`}
              >
                <Monitor className="h-4 w-4" />
                {q} Quality
              </button>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
};
