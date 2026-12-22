import { create } from 'zustand';
import { audioEngine } from '../services/audio';
import {
  GameSettings,
  GameSnapshot,
  PageRoute,
  PublicRoomState,
  PublicRoomSummary,
} from '../types/game';

function getOrCreatePlayerId(): string {
  const key = 'space_war_player_id';
  let id = localStorage.getItem(key);
  if (!id) {
    id = 'pilot_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
    localStorage.setItem(key, id);
  }
  return id;
}

function getSavedPlayerName(): string {
  return localStorage.getItem('space_war_player_name') || 'Commander';
}

function getSavedSettings(): GameSettings {
  try {
    const raw = localStorage.getItem('space_war_settings');
    if (raw) {
      return JSON.parse(raw) as GameSettings;
    }
  } catch {
    // ignore
  }
  return {
    soundEnabled: true,
    musicEnabled: true,
    masterVolume: 0.65,
    mouseSensitivity: 1.0,
    invertY: false,
    graphicsQuality: 'high',
  };
}

interface GameStoreState {
  page: PageRoute;
  playerId: string;
  playerName: string;
  connected: boolean;
  onlineCount: number;
  lobbyRooms: PublicRoomSummary[];
  currentRoom: PublicRoomState | null;
  gameSnapshot: GameSnapshot | null;
  matchResults: PublicRoomState | null;
  error: string | null;
  showHowToPlay: boolean;
  settings: GameSettings;

  setPage: (page: PageRoute) => void;
  setPlayerName: (name: string) => void;
  setConnected: (connected: boolean) => void;
  setOnlineCount: (count: number) => void;
  setLobbyRooms: (rooms: PublicRoomSummary[]) => void;
  setCurrentRoom: (room: PublicRoomState | null) => void;
  setGameSnapshot: (snapshot: GameSnapshot | null) => void;
  setMatchResults: (results: PublicRoomState | null) => void;
  setError: (error: string | null) => void;
  setShowHowToPlay: (show: boolean) => void;
  updateSettings: (partial: Partial<GameSettings>) => void;
}

const initialSettings = getSavedSettings();
audioEngine.updateSettings(initialSettings);

export const useGameStore = create<GameStoreState>((set, get) => ({
  page: 'home',
  playerId: getOrCreatePlayerId(),
  playerName: getSavedPlayerName(),
  connected: false,
  onlineCount: 1,
  lobbyRooms: [],
  currentRoom: null,
  gameSnapshot: null,
  matchResults: null,
  error: null,
  showHowToPlay: false,
  settings: initialSettings,

  setPage: (page) => {
    audioEngine.playClick();
    set({ page, error: null });
  },

  setPlayerName: (name) => {
    const clean = name.slice(0, 20);
    localStorage.setItem('space_war_player_name', clean);
    set({ playerName: clean });
  },

  setConnected: (connected) => set({ connected }),
  setOnlineCount: (onlineCount) => set({ onlineCount }),
  setLobbyRooms: (lobbyRooms) => set({ lobbyRooms }),
  setCurrentRoom: (currentRoom) => set({ currentRoom }),
  setGameSnapshot: (gameSnapshot) => set({ gameSnapshot }),
  setMatchResults: (matchResults) => set({ matchResults }),
  setError: (error) => set({ error }),
  setShowHowToPlay: (showHowToPlay) => {
    audioEngine.playClick();
    set({ showHowToPlay });
  },

  updateSettings: (partial) => {
    const next = { ...get().settings, ...partial };
    localStorage.setItem('space_war_settings', JSON.stringify(next));
    audioEngine.updateSettings(next);
    set({ settings: next });
  },
}));
