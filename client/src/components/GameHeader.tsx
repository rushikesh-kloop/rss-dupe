import { motion } from 'framer-motion';
import type { GameState, GameDirection } from '@shared/types';
import { useGameStore } from '../store';
import { soundManager } from '../sounds';
import { socket } from '../socket';

interface GameHeaderProps {
  gameState: GameState;
}

export default function GameHeader({ gameState }: GameHeaderProps) {
  const { soundEnabled, toggleSound } = useGameStore();
  const currentPlayer = gameState.players[gameState.currentPlayerIndex];

  return (
    <div className="absolute top-0 left-0 right-0 z-20 p-3 flex items-center justify-between">
      {/* Direction indicator */}
      <div className="flex items-center gap-3">
        <motion.div
          animate={{ rotate: gameState.direction === 'clockwise' ? 360 : -360 }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          className="w-8 h-8 flex items-center justify-center text-white/40 text-xl"
        >
          {gameState.direction === 'clockwise' ? '↻' : '↺'}
        </motion.div>
        <span className="text-white/40 text-xs font-game hidden md:block">
          {gameState.direction === 'clockwise' ? 'Clockwise' : 'Counter-clockwise'}
        </span>
      </div>

      {/* Current turn */}
      <motion.div
        key={currentPlayer?.id}
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className={`px-4 py-2 rounded-xl font-game font-bold text-sm ${
          currentPlayer?.id === socket.id
            ? 'bg-uno-yellow/20 text-uno-yellow border border-uno-yellow/30'
            : 'glass text-white/70'
        }`}
      >
        {currentPlayer?.id === socket.id ? "Your Turn!" : `${currentPlayer?.name}'s Turn`}
      </motion.div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={() => { toggleSound(); soundManager.click(); }}
          className="w-8 h-8 rounded-lg glass flex items-center justify-center text-white/50 hover:text-white transition-colors text-sm"
        >
          {soundEnabled ? '🔊' : '🔇'}
        </button>
      </div>
    </div>
  );
}
