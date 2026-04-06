import { motion, AnimatePresence } from 'framer-motion';
import type { Card, CardColor } from '@shared/types';
import UnoCard from './UnoCard';

interface DiscardPileProps {
  topCard: Card | null;
  currentColor: CardColor;
}

const COLOR_BG: Record<CardColor, string> = {
  red: 'border-red-500/30 shadow-red-500/10',
  yellow: 'border-yellow-400/30 shadow-yellow-400/10',
  green: 'border-emerald-500/30 shadow-emerald-500/10',
  blue: 'border-blue-500/30 shadow-blue-400/10',
};

const COLOR_GLOW: Record<CardColor, string> = {
  red: 'rgba(239, 68, 68, 0.15)',
  yellow: 'rgba(245, 158, 11, 0.15)',
  green: 'rgba(16, 185, 129, 0.15)',
  blue: 'rgba(59, 130, 246, 0.15)',
};

const COLOR_LABEL_BG: Record<CardColor, string> = {
  red: 'bg-red-500/20 text-red-400 border-red-500/30',
  yellow: 'bg-yellow-400/20 text-yellow-400 border-yellow-400/30',
  green: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  blue: 'bg-blue-500/20 text-blue-400 border-blue-400/30',
};

export default function DiscardPile({ topCard, currentColor }: DiscardPileProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      {/* Discard area with color glow */}
      <motion.div
        className={`relative p-3 md:p-4 rounded-2xl border ${COLOR_BG[currentColor]}`}
        animate={{
          boxShadow: `0 0 30px ${COLOR_GLOW[currentColor]}, 0 0 60px ${COLOR_GLOW[currentColor]}`,
          backgroundColor: `${COLOR_GLOW[currentColor]}`,
        }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        {/* Subtle ring behind card */}
        <div className="absolute inset-0 rounded-2xl opacity-20">
          <div className="absolute inset-2 rounded-xl border border-white/10" />
        </div>

        <AnimatePresence mode="popLayout">
          {topCard ? (
            <motion.div
              key={topCard.id}
              initial={{ scale: 1.4, rotate: Math.random() * 30 - 15, opacity: 0, y: 40 }}
              animate={{ scale: 1, rotate: Math.random() * 6 - 3, opacity: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            >
              <UnoCard card={topCard} disabled />
            </motion.div>
          ) : (
            <div className="w-[76px] h-[114px] md:w-[88px] md:h-[132px] rounded-xl border-2 border-dashed border-white/15 flex items-center justify-center">
              <span className="text-white/20 font-game text-xs">Discard</span>
            </div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Current color indicator */}
      <motion.div
        key={currentColor}
        initial={{ scale: 0, y: -5 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 20 }}
        className={`px-3 py-1 rounded-full text-[10px] font-game font-bold uppercase tracking-widest border ${COLOR_LABEL_BG[currentColor]}`}
      >
        {currentColor}
      </motion.div>
    </div>
  );
}
