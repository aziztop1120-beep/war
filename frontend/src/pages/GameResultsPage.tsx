import React from 'react';
import { Trophy, Skull, RotateCcw, LogOut, Award } from 'lucide-react';
import { socketService } from '../services/socket';
import { useGameStore } from '../store/useGameStore';

export const GameResultsPage: React.FC = () => {
  const { matchResults, playerId } = useGameStore();

  if (!matchResults) return null;

  const me = matchResults.players.find((p) => p.id === playerId);
  const isHost = matchResults.hostId === playerId;
  const sortedPlayers = [...matchResults.players].sort(
    (a, b) => b.score - a.score || b.kills - a.kills
  );

  const won =
    matchResults.winner?.type === 'player'
      ? matchResults.winner.id === playerId
      : matchResults.winner?.type === 'team'
      ? matchResults.winner.id === me?.team
      : false;

  const isDraw = matchResults.winner?.type === 'draw';

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-cyan-500/30 bg-slate-900/85 p-6 sm:p-8 backdrop-blur-md shadow-2xl">
        {/* Banner */}
        <div className="text-center border-b border-slate-800 pb-6">
          <div
            className={`mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl ${
              isDraw
                ? 'bg-slate-800 text-slate-300'
                : won
                ? 'bg-amber-500/20 text-amber-400 ring-2 ring-amber-400/40'
                : 'bg-rose-500/20 text-rose-400 ring-2 ring-rose-400/40'
            }`}
          >
            {won ? <Trophy className="h-8 w-8" /> : isDraw ? <Award className="h-8 w-8" /> : <Skull className="h-8 w-8" />}
          </div>

          <h1
            className={`font-display text-4xl font-black tracking-wide ${
              isDraw ? 'text-slate-200' : won ? 'text-amber-300' : 'text-rose-400'
            }`}
          >
            {isDraw ? 'DRAW MATCH' : won ? 'VICTORY' : 'DEFEAT'}
          </h1>
          <p className="mt-1 text-sm text-slate-300">
            Winner:{' '}
            <span className="font-bold text-white">{matchResults.winner?.name || '—'}</span>
          </p>

          {matchResults.mode === 'tdm' && (
            <div className="mt-4 inline-flex items-center gap-6 rounded-xl border border-slate-800 bg-slate-950/70 px-6 py-2.5 text-sm">
              <div>
                <span className="text-sky-400 font-bold">ALPHA</span>{' '}
                <span className="font-display text-lg font-extrabold text-white ml-1">
                  {matchResults.teamScores.alpha}
                </span>
              </div>
              <span className="text-slate-600">VS</span>
              <div>
                <span className="font-display text-lg font-extrabold text-white mr-1">
                  {matchResults.teamScores.beta}
                </span>{' '}
                <span className="text-rose-400 font-bold">BETA</span>
              </div>
            </div>
          )}
        </div>

        {/* Scoreboard Table */}
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-400">
                <th className="py-3 px-3">#</th>
                <th className="py-3 px-3">Pilot</th>
                {matchResults.mode === 'tdm' && <th className="py-3 px-3">Squadron</th>}
                <th className="py-3 px-3 text-right">Score</th>
                <th className="py-3 px-3 text-right">Kills</th>
                <th className="py-3 px-3 text-right">Deaths</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {sortedPlayers.map((p, idx) => (
                <tr
                  key={p.id}
                  className={p.id === playerId ? 'bg-cyan-500/10' : 'hover:bg-slate-800/30'}
                >
                  <td className="py-3 px-3 font-display font-bold text-slate-300">
                    {idx + 1}
                  </td>
                  <td className="py-3 px-3 font-semibold text-white">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: p.shipColor }}
                      />
                      {p.name}
                      {p.id === playerId && (
                        <span className="text-[11px] text-cyan-400">(You)</span>
                      )}
                    </div>
                  </td>
                  {matchResults.mode === 'tdm' && (
                    <td className="py-3 px-3">
                      <span
                        className={`text-xs font-semibold uppercase ${
                          p.team === 'alpha' ? 'text-sky-400' : 'text-rose-400'
                        }`}
                      >
                        {p.team}
                      </span>
                    </td>
                  )}
                  <td className="py-3 px-3 text-right font-display font-bold text-cyan-300">
                    {p.score}
                  </td>
                  <td className="py-3 px-3 text-right text-emerald-400 font-semibold">
                    {p.kills}
                  </td>
                  <td className="py-3 px-3 text-right text-rose-400 font-semibold">
                    {p.deaths}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Actions */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-6">
          <button
            onClick={() => socketService.leaveRoom()}
            className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-5 py-2.5 text-sm font-semibold text-slate-300 hover:bg-slate-800 transition cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Exit to Lobby
          </button>

          {isHost ? (
            <button
              onClick={() => socketService.requestRematch()}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-6 py-3 text-sm font-bold uppercase tracking-wider text-white hover:brightness-110 transition cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Play Again (Rematch)
            </button>
          ) : (
            <span className="text-xs text-slate-400">
              Waiting for host to start a rematch...
            </span>
          )}
        </div>
      </div>
    </main>
  );
};
