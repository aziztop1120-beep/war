import React, { useEffect } from 'react';
import { HowToPlayModal } from './components/HowToPlayModal';
import { Navbar } from './components/Navbar';
import { SpaceBackground } from './components/SpaceBackground';
import { CreateRoomPage } from './pages/CreateRoomPage';
import { GameArenaPage } from './pages/GameArenaPage';
import { GameResultsPage } from './pages/GameResultsPage';
import { HomePage } from './pages/HomePage';
import { JoinRoomPage } from './pages/JoinRoomPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { LobbyPage } from './pages/LobbyPage';
import { SettingsPage } from './pages/SettingsPage';
import { WaitingRoomPage } from './pages/WaitingRoomPage';
import { socketService } from './services/socket';
import { useGameStore } from './store/useGameStore';

export function App() {
  const page = useGameStore((s) => s.page);

  useEffect(() => {
    socketService.connect();
  }, []);

  return (
    <div className="min-h-screen text-slate-100">
      <SpaceBackground />
      <Navbar />
      <HowToPlayModal />

      {page === 'home' && <HomePage />}
      {page === 'lobby' && <LobbyPage />}
      {page === 'create-room' && <CreateRoomPage />}
      {page === 'join-room' && <JoinRoomPage />}
      {page === 'waiting-room' && <WaitingRoomPage />}
      {page === 'arena' && <GameArenaPage />}
      {page === 'results' && <GameResultsPage />}
      {page === 'leaderboard' && <LeaderboardPage />}
      {page === 'settings' && <SettingsPage />}
    </div>
  );
}

export default App;
