import React, { useEffect } from 'react';
import { PlusCircle, LogIn, RefreshCw, Users, Swords, ArrowRight } from 'lucide-react';
import { socketService } from '../services/socket';
import { useGameStore } from '../store/useGameStore';

export const LobbyPage: React.FC = () => {
  const { lobbyRooms, setPage, error } = useGameStore();

  useEffect(() => {
    socketService.refreshLobby();
  }, []);

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">
            GAME <span className="text-cyan-400">LOBBY</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Join an active sector or create a new room for your friends.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => socketService.refreshLobby()}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-800 transition cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
          <button
            onClick={() => setPage('join-room')}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-800 transition cursor-pointer"
          >
            <LogIn className="h-4 w-4" />
            Join by ID
          </button>
          <button
            onClick={() => setPage('create-room')}
            className="flex items-center gap-1.5 rounded-xl bg-cyan-500 px-4 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-400 transition cursor-pointer"
          >
            <PlusCircle className="h-4 w-4" />
            Create Room
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {error}
        </div>
      )}

      {lobbyRooms.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 p-12 text-center">
          <Swords className="mx-auto h-10 w-10 text-slate-500 mb-3" />
          <h3 className="font-display text-lg font-bold text-slate-200">No Active Sectors</h3>
          <p className="text-sm text-slate-400 mt-1 mb-5">
            Be the first commander to launch a multiplayer battle room.
          </p>
          <button
            onClick={() => setPage('create-room')}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-cyan-400 transition cursor-pointer"
          >
            <PlusCircle className="h-4 w-4" />
            Create Room
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {lobbyRooms.map((room) => (
            <div
              key={room.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/75 p-5 hover:border-cyan-500/40 transition"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-lg font-bold text-white">{room.name}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Host: <span className="text-slate-200">{room.hostName}</span> • ID:{' '}
                      <span className="font-mono text-cyan-300">{room.id}</span>
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${
                      room.status === 'waiting'
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                    }`}
                  >
                    {room.status === 'waiting' ? 'Open' : 'In Battle'}
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-4 text-xs text-slate-300">
                  <span className="rounded-lg bg-slate-800 px-2.5 py-1 font-medium">
                    {room.mode === 'ffa' ? 'Free For All' : 'Team Deathmatch'}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-cyan-400" />
                    {room.playerCount} / {room.maxPlayers} Pilots
                  </span>
                </div>
              </div>

              <button
                disabled={room.playerCount >= room.maxPlayers}
                onClick={() => void socketService.joinRoom(room.id)}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500/15 border border-cyan-500/30 py-2.5 text-sm font-semibold text-cyan-300 hover:bg-cyan-500 hover:text-slate-950 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                {room.playerCount >= room.maxPlayers ? 'Room Full' : 'Join Sector'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};
