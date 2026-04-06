import { useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import toast, { Toaster } from 'react-hot-toast';
import { AnimatePresence } from 'framer-motion';
import { socket, connectSocket } from './socket';
import { useGameStore } from './store';
import { soundManager } from './sounds';
import type { Room, GameState } from '@shared/types';
import HomePage from './pages/HomePage';
import LobbyPage from './pages/LobbyPage';
import GamePage from './pages/GamePage';

export default function App() {
  const { setRoom, setGameState, setIsConnected, addChatMessage, soundEnabled } = useGameStore();

  useEffect(() => {
    soundManager.setEnabled(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    connectSocket();

    socket.on('connect', () => {
      setIsConnected(true);
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
    });

    socket.on('room_created', (room: Room) => {
      setRoom(room);
    });

    socket.on('room_joined', (room: Room) => {
      setRoom(room);
    });

    socket.on('room_updated', (room: Room) => {
      setRoom(room);
    });

    socket.on('game_started', (state: GameState) => {
      setGameState(state);
      soundManager.yourTurn();
    });

    socket.on('game_state_update', (state: GameState) => {
      setGameState(state);
    });

    socket.on('game_over', (data: { winnerId: string }) => {
      const store = useGameStore.getState();
      if (data.winnerId === socket.id) {
        soundManager.win();
      } else {
        soundManager.lose();
      }
    });

    socket.on('chat_message', (data: { playerId: string; name: string; message: string }) => {
      addChatMessage(data);
    });

    socket.on('error', (message: string) => {
      toast.error(message);
      soundManager.error();
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('room_created');
      socket.off('room_joined');
      socket.off('room_updated');
      socket.off('game_started');
      socket.off('game_state_update');
      socket.off('game_over');
      socket.off('chat_message');
      socket.off('error');
    };
  }, []);

  return (
    <div className="min-h-screen bg-uno-darker">
      {/* Ambient background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-uno-red/5 blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-uno-blue/5 blur-[120px]" />
        <div className="absolute top-[30%] right-[20%] w-[30vw] h-[30vw] rounded-full bg-uno-yellow/3 blur-[100px]" />
      </div>

      <AnimatePresence mode="wait">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/lobby" element={<LobbyPage />} />
          <Route path="/game" element={<GamePage />} />
        </Routes>
      </AnimatePresence>

      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#1a1a2e',
            color: '#fff',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '12px',
            fontFamily: 'Nunito, sans-serif',
          },
        }}
      />
    </div>
  );
}
