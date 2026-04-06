import { motion } from 'framer-motion';
import type { Player } from '@shared/types';

interface OpponentHandProps {
  player: Player;
  isCurrentTurn: boolean;
  position: 'top' | 'left' | 'right' | 'top-left' | 'top-right';
}

export default function OpponentHand({ player, isCurrentTurn, position }: OpponentHandProps) {
  const cardCount = player.cards.length;

  const positionClasses = {
    'top': 'top-4 left-1/2 -translate-x-1/2',
    'left': 'left-4 top-1/2 -translate-y-1/2',
    'right': 'right-4 top-1/2 -translate-y-1/2',
    'top-left': 'top-4 left-[15%]',
    'top-right': 'top-4 right-[15%]',
  };

  const isVertical = position === 'left' || position === 'right';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`absolute ${positionClasses[position]} z-10`}
    >
      <div className={`flex flex-col items-center gap-1 ${isCurrentTurn ? '' : ''}`}>
        {/* Player info */}
        <motion.div
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl ${
            isCurrentTurn
              ? 'bg-uno-yellow/20 border border-uno-yellow/40 shadow-lg shadow-uno-yellow/20'
              : 'glass'
          }`}
          animate={isCurrentTurn ? { scale: [1, 1.05, 1] } : {}}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <span className="text-lg">{player.avatar}</span>
          <div className="text-center">
            <p className="font-game font-bold text-sm text-white leading-tight">{player.name}</p>
            <p className={`text-xs font-game ${isCurrentTurn ? 'text-uno-yellow' : 'text-white/50'}`}>
              {cardCount} card{cardCount !== 1 ? 's' : ''}
              {player.saidUno && cardCount <= 2 && (
                <span className="ml-1 text-uno-red font-bold">UNO!</span>
              )}
            </p>
          </div>
          {player.isAI && (
            <span className="text-xs bg-white/10 px-1.5 py-0.5 rounded text-white/40">AI</span>
          )}
        </motion.div>

        {/* Mini cards */}
        <div className={`flex ${isVertical ? 'flex-col' : ''} justify-center mt-1`}>
          {Array.from({ length: Math.min(cardCount, 10) }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: i * 0.02 }}
              className={`w-6 h-9 rounded bg-gradient-to-br from-slate-600 to-slate-700 border border-slate-500 ${
                isVertical ? '-mt-5 first:mt-0' : '-ml-3 first:ml-0'
              }`}
              style={{
                transform: isVertical ? undefined : `rotate(${(i - Math.min(cardCount, 10) / 2) * 3}deg)`,
              }}
            />
          ))}
          {cardCount > 10 && (
            <span className="text-xs text-white/40 font-game ml-1">+{cardCount - 10}</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
