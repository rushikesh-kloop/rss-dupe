import { motion } from 'framer-motion';
import type { Player } from '@shared/types';

interface OpponentHandProps {
  player: Player;
  isCurrentTurn: boolean;
  position: 'top' | 'left' | 'right' | 'top-left' | 'top-right';
  onChallenge?: () => void;
}

export default function OpponentHand({ player, isCurrentTurn, position, onChallenge }: OpponentHandProps) {
  const cardCount = player.cards.length;

  const positionClasses: Record<string, string> = {
    'top': 'top-16 left-1/2 -translate-x-1/2',
    'left': 'left-3 top-[40%] -translate-y-1/2',
    'right': 'right-3 top-[40%] -translate-y-1/2',
    'top-left': 'top-16 left-[12%] md:left-[18%]',
    'top-right': 'top-16 right-[12%] md:right-[18%]',
  };

  const isVertical = position === 'left' || position === 'right';
  const displayCards = Math.min(cardCount, 8);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      className={`absolute ${positionClasses[position]} z-10`}
    >
      <div className={`flex flex-col items-center gap-1.5`}>
        {/* Player info badge */}
        <motion.div
          className={`flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all ${
            isCurrentTurn
              ? 'bg-uno-yellow/20 border border-uno-yellow/40 shadow-lg shadow-uno-yellow/20'
              : 'glass'
          }`}
          animate={isCurrentTurn ? {
            scale: [1, 1.04, 1],
            borderColor: ['rgba(255,170,0,0.4)', 'rgba(255,170,0,0.7)', 'rgba(255,170,0,0.4)'],
          } : {}}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <span className="text-lg">{player.avatar}</span>
          <div className="text-center min-w-0">
            <p className="font-game font-bold text-xs md:text-sm text-white leading-tight truncate max-w-[80px] md:max-w-[120px]">
              {player.name}
            </p>
            <div className="flex items-center justify-center gap-1">
              <p className={`text-[10px] md:text-xs font-game ${isCurrentTurn ? 'text-uno-yellow' : 'text-white/50'}`}>
                {cardCount} card{cardCount !== 1 ? 's' : ''}
              </p>
              {player.saidUno && cardCount <= 2 && (
                <motion.span
                  className="text-uno-red font-game font-bold text-[10px]"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.6, repeat: Infinity }}
                >
                  UNO!
                </motion.span>
              )}
            </div>
          </div>
          {player.isAI && (
            <span className={`text-[9px] px-1 py-0.5 rounded font-game font-bold ${
              player.aiDifficulty === 'hard' ? 'bg-red-500/20 text-red-400' :
              player.aiDifficulty === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
              'bg-green-500/20 text-green-400'
            }`}>
              {player.aiDifficulty?.toUpperCase() || 'AI'}
            </span>
          )}
        </motion.div>

        {/* Challenge UNO button */}
        {cardCount === 1 && !player.saidUno && onChallenge && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={onChallenge}
            className="px-2.5 py-1 rounded-lg bg-uno-red/30 border border-uno-red/50 text-uno-red font-game font-bold text-[10px] hover:bg-uno-red/40 transition-colors"
          >
            Challenge!
          </motion.button>
        )}

        {/* Mini cards fan */}
        <div className={`flex ${isVertical ? 'flex-col' : ''} justify-center items-center`}>
          {Array.from({ length: displayCards }).map((_, i) => {
            const centerIdx = (displayCards - 1) / 2;
            const offset = i - centerIdx;
            const rotation = isVertical ? 0 : offset * 4;
            const yShift = isVertical ? 0 : Math.abs(offset) * 0.5;

            return (
              <motion.div
                key={i}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: i * 0.03, type: 'spring', stiffness: 300 }}
                className={`w-5 h-8 md:w-6 md:h-9 rounded-sm bg-gradient-to-br from-slate-600 to-slate-750 border border-slate-500/60 ${
                  isVertical ? '-mt-5 first:mt-0' : '-ml-2.5 first:ml-0'
                }`}
                style={{
                  transform: `rotate(${rotation}deg) translateY(${yShift}px)`,
                  zIndex: i,
                }}
              />
            );
          })}
          {cardCount > 8 && (
            <span className="text-[10px] text-white/30 font-game ml-1 font-bold">+{cardCount - 8}</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
