import { motion, AnimatePresence } from 'framer-motion';
import type { Card, CardColor } from '@shared/types';
import UnoCard from './UnoCard';

interface DiscardPileProps {
  topCard: Card | null;
  currentColor: CardColor;
}

const COLOR_BG: Record<CardColor, string> = {
  red: 'bg-red-500/20 border-red-500/40',
  yellow: 'bg-yellow-400/20 border-yellow-400/40',
  green: 'bg-emerald-500/20 border-emerald-500/40',
  blue: 'bg-blue-500/20 border-blue-400/40',
};

export default function DiscardPile({ topCard, currentColor }: DiscardPileProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`p-4 rounded-2xl border-2 ${COLOR_BG[currentColor]} transition-colors duration-500`}>
        <AnimatePresence mode="popLayout">
          {topCard ? (
            <motion.div
              key={topCard.id}
              initial={{ scale: 1.5, rotate: Math.random() * 20 - 10, opacity: 0 }}
              animate={{ scale: 1, rotate: Math.random() * 6 - 3, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 25 }}
            >
              <UnoCard card={topCard} disabled />
            </motion.div>
          ) : (
            <div className="w-20 h-32 md:w-24 md:h-36 rounded-xl border-2 border-dashed border-white/20 flex items-center justify-center">
              <span className="text-white/30 font-game text-sm">Empty</span>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Current color indicator */}
      <motion.div
        key={currentColor}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        className={`px-3 py-1 rounded-full text-xs font-game font-bold uppercase tracking-wider ${COLOR_BG[currentColor]} text-white`}
      >
        {currentColor}
      </motion.div>
    </div>
  );
}
