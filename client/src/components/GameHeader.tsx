import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import type { GameState } from '@shared/types';
import { useGameStore } from '../store';
import { soundManager } from '../sounds';
import { socket } from '../socket';

interface GameHeaderProps {
  gameState: GameState;
}

export default function GameHeader({ gameState }: GameHeaderProps) {
  const { soundEnabled, toggleSound } = useGameStore();
  const currentPlayer = gameState.players[gameState.currentPlayerIndex];
  const isMyTurn = currentPlayer?.id === socket.id;
  const timerLimit = gameState.settings.turnTimeLimit;

  // Turn timer
  const [timerPercent, setTimerPercent] = useState(100);
  const timerRef = useRef<number | null>(null);
  const turnStartRef = useRef<number>(Date.now());

  useEffect(() => {
    turnStartRef.current = Date.now();
    setTimerPercent(100);

    if (timerRef.current) clearInterval(timerRef.current);

    if (timerLimit > 0 && gameState.phase === 'playing') {
      timerRef.current = window.setInterval(() => {
        const elapsed = (Date.now() - turnStartRef.current) / 1000;
        const remaining = Math.max(0, 100 - (elapsed / timerLimit) * 100);
        setTimerPercent(remaining);
        if (remaining <= 0 && timerRef.current) {
          clearInterval(timerRef.current);
        }
      }, 100);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState.currentPlayerIndex, timerLimit, gameState.phase]);

  const timerColor = timerPercent > 50 ? 'bg-uno-green' : timerPercent > 20 ? 'bg-uno-yellow' : 'bg-uno-red';

  return (
    <div className="absolute top-0 left-0 right-0 z-30">
      {/* Turn timer bar */}
      {timerLimit > 0 && gameState.phase === 'playing' && (
        <div className="h-1 w-full bg-white/5">
          <motion.div
            className={`h-full ${timerColor} transition-colors duration-500`}
            style={{ width: `${timerPercent}%` }}
            transition={{ duration: 0.1 }}
          />
        </div>
      )}

      <div className="p-2 md:p-3 flex items-center justify-between">
        {/* Direction indicator */}
        <div className="flex items-center gap-2">
          <motion.div
            animate={{ rotate: gameState.direction === 'clockwise' ? 360 : -360 }}
            transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
            className="w-7 h-7 md:w-8 md:h-8 flex items-center justify-center text-white/30 text-lg rounded-full glass"
          >
            {gameState.direction === 'clockwise' ? '\u21BB' : '\u21BA'}
          </motion.div>
          <span className="text-white/30 text-[10px] font-game hidden md:block uppercase tracking-wider">
            {gameState.direction === 'clockwise' ? 'Clockwise' : 'Counter-CW'}
          </span>
        </div>

        {/* Current turn indicator */}
        <motion.div
          key={currentPlayer?.id}
          initial={{ y: -15, opacity: 0, scale: 0.9 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          className={`px-4 py-1.5 md:py-2 rounded-xl font-game font-bold text-xs md:text-sm flex items-center gap-2 ${
            isMyTurn
              ? 'bg-uno-yellow/20 text-uno-yellow border border-uno-yellow/30 shadow-md shadow-uno-yellow/10'
              : 'glass text-white/60'
          }`}
        >
          <span className="text-base">{currentPlayer?.avatar}</span>
          <span>{isMyTurn ? "Your Turn!" : `${currentPlayer?.name}'s Turn`}</span>
          {isMyTurn && (
            <motion.div
              className="w-2 h-2 rounded-full bg-uno-yellow"
              animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
          )}
        </motion.div>

        {/* Controls */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => { toggleSound(); soundManager.click(); }}
            className="w-7 h-7 md:w-8 md:h-8 rounded-lg glass flex items-center justify-center text-white/40 hover:text-white/70 transition-colors text-sm"
            title={soundEnabled ? 'Mute sounds' : 'Enable sounds'}
          >
            {soundEnabled ? '\uD83D\uDD0A' : '\uD83D\uDD07'}
          </button>
        </div>
      </div>
    </div>
  );
}
