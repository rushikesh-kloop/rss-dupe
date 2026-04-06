import { create } from 'zustand';
import type { Room, GameState, CardColor } from '@shared/types';

interface GameStore {
  // Player
  playerName: string;
  playerAvatar: string;
  setPlayerName: (name: string) => void;
  setPlayerAvatar: (avatar: string) => void;

  // Room
  room: Room | null;
  setRoom: (room: Room | null) => void;

  // Game
  gameState: GameState | null;
  setGameState: (state: GameState | null) => void;

  // UI
  soundEnabled: boolean;
  toggleSound: () => void;
  selectedColor: CardColor | null;
  setSelectedColor: (color: CardColor | null) => void;
  showColorPicker: boolean;
  setShowColorPicker: (show: boolean) => void;
  pendingCardId: string | null;
  setPendingCardId: (id: string | null) => void;

  // Chat
  chatMessages: Array<{ playerId: string; name: string; message: string; timestamp: number }>;
  addChatMessage: (msg: { playerId: string; name: string; message: string }) => void;

  // Connection
  isConnected: boolean;
  setIsConnected: (connected: boolean) => void;

  // Reset
  reset: () => void;
}

export const useGameStore = create<GameStore>((set) => ({
  playerName: localStorage.getItem('uno_name') || '',
  playerAvatar: localStorage.getItem('uno_avatar') || '😎',
  setPlayerName: (name) => {
    localStorage.setItem('uno_name', name);
    set({ playerName: name });
  },
  setPlayerAvatar: (avatar) => {
    localStorage.setItem('uno_avatar', avatar);
    set({ playerAvatar: avatar });
  },

  room: null,
  setRoom: (room) => set({ room }),

  gameState: null,
  setGameState: (gameState) => set({ gameState }),

  soundEnabled: localStorage.getItem('uno_sound') !== 'false',
  toggleSound: () => set((s) => {
    const newVal = !s.soundEnabled;
    localStorage.setItem('uno_sound', String(newVal));
    return { soundEnabled: newVal };
  }),

  selectedColor: null,
  setSelectedColor: (selectedColor) => set({ selectedColor }),
  showColorPicker: false,
  setShowColorPicker: (showColorPicker) => set({ showColorPicker }),
  pendingCardId: null,
  setPendingCardId: (pendingCardId) => set({ pendingCardId }),

  chatMessages: [],
  addChatMessage: (msg) => set((s) => ({
    chatMessages: [...s.chatMessages.slice(-50), { ...msg, timestamp: Date.now() }],
  })),

  isConnected: false,
  setIsConnected: (isConnected) => set({ isConnected }),

  reset: () => set({
    room: null,
    gameState: null,
    chatMessages: [],
    showColorPicker: false,
    pendingCardId: null,
    selectedColor: null,
  }),
}));
