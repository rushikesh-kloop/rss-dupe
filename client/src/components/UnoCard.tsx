import { motion } from 'framer-motion';
import type { Card } from '@shared/types';

interface UnoCardProps {
  card: Card;
  onClick?: () => void;
  disabled?: boolean;
  isPlayable?: boolean;
  small?: boolean;
  faceDown?: boolean;
  index?: number;
  total?: number;
}

const COLOR_MAP = {
  red: { bg: 'from-red-500 to-red-600', border: 'border-red-400', glow: 'shadow-red-500/40' },
  yellow: { bg: 'from-yellow-400 to-amber-500', border: 'border-yellow-400', glow: 'shadow-yellow-500/40' },
  green: { bg: 'from-emerald-500 to-green-600', border: 'border-green-400', glow: 'shadow-green-500/40' },
  blue: { bg: 'from-blue-500 to-blue-600', border: 'border-blue-400', glow: 'shadow-blue-500/40' },
  wild: { bg: 'from-purple-600 via-pink-500 to-orange-400', border: 'border-purple-400', glow: 'shadow-purple-500/40' },
};

function getCardLabel(card: Card): string {
  if (card.type === 'number') return String(card.value);
  if (card.type === 'action') {
    switch (card.value) {
      case 'skip': return '⊘';
      case 'reverse': return '⟲';
      case 'draw2': return '+2';
    }
  }
  if (card.type === 'wild') {
    return card.value === 'wild' ? 'W' : '+4';
  }
  return '';
}

function getCardSubLabel(card: Card): string {
  if (card.type === 'action') {
    switch (card.value) {
      case 'skip': return 'SKIP';
      case 'reverse': return 'REV';
      case 'draw2': return 'DRAW';
    }
  }
  if (card.type === 'wild') {
    return card.value === 'wild' ? 'WILD' : 'WILD';
  }
  return '';
}

export default function UnoCard({
  card,
  onClick,
  disabled,
  isPlayable,
  small,
  faceDown,
  index = 0,
  total = 1,
}: UnoCardProps) {
  const effectiveColor = card.type === 'wild' && (card as any).chosenColor
    ? (card as any).chosenColor
    : card.color;
  const colors = COLOR_MAP[effectiveColor as keyof typeof COLOR_MAP] || COLOR_MAP.wild;

  const w = small ? 'w-16 h-24' : 'w-20 h-32 md:w-24 md:h-36';
  const fontSize = small ? 'text-xl' : 'text-3xl md:text-4xl';
  const subSize = small ? 'text-[6px]' : 'text-[8px] md:text-[10px]';

  if (faceDown) {
    return (
      <motion.div
        className={`${w} rounded-xl bg-gradient-to-br from-slate-700 to-slate-800 border-2 border-slate-600 flex items-center justify-center cursor-default card-shadow relative overflow-hidden`}
        whileHover={onClick ? { y: -5 } : undefined}
        onClick={onClick}
      >
        <div className="absolute inset-2 rounded-lg border border-white/10 flex items-center justify-center">
          <span className="font-display font-bold text-white/40 text-lg">UNO</span>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      layout
      initial={{ scale: 0.8, opacity: 0, rotateY: 180 }}
      animate={{ scale: 1, opacity: 1, rotateY: 0 }}
      exit={{ scale: 0.5, opacity: 0, y: -50 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25, delay: index * 0.03 }}
      whileHover={
        !disabled && isPlayable
          ? { y: -20, scale: 1.08, zIndex: 50 }
          : !disabled
          ? { y: -8, scale: 1.03 }
          : undefined
      }
      whileTap={!disabled && isPlayable ? { scale: 0.95 } : undefined}
      onClick={!disabled ? onClick : undefined}
      className={`
        ${w} rounded-xl bg-gradient-to-br ${colors.bg}
        border-2 ${isPlayable ? colors.border : 'border-white/20'}
        flex flex-col items-center justify-center relative
        ${!disabled && isPlayable ? 'cursor-pointer' : !disabled ? 'cursor-default' : 'cursor-not-allowed opacity-60'}
        ${isPlayable ? `shadow-lg ${colors.glow}` : 'card-shadow'}
        select-none overflow-hidden transition-shadow
      `}
    >
      {/* White oval background */}
      <div className="absolute inset-3 bg-white/90 rounded-[40%] rotate-[30deg] transform scale-125" />

      {/* Card content */}
      <div className="relative z-10 flex flex-col items-center">
        <span className={`font-display font-bold ${fontSize} text-gray-800 drop-shadow-sm`}>
          {getCardLabel(card)}
        </span>
        {getCardSubLabel(card) && (
          <span className={`font-game font-bold ${subSize} uppercase tracking-wider text-gray-600 -mt-1`}>
            {getCardSubLabel(card)}
          </span>
        )}
      </div>

      {/* Corner labels */}
      <span className="absolute top-1.5 left-2 font-display font-bold text-xs text-white drop-shadow-md">
        {getCardLabel(card)}
      </span>
      <span className="absolute bottom-1.5 right-2 font-display font-bold text-xs text-white drop-shadow-md rotate-180">
        {getCardLabel(card)}
      </span>

      {/* Wild card multi-color indicator */}
      {card.type === 'wild' && !((card as any).chosenColor) && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-0.5">
          <div className="w-2 h-2 rounded-full bg-red-500" />
          <div className="w-2 h-2 rounded-full bg-yellow-400" />
          <div className="w-2 h-2 rounded-full bg-green-500" />
          <div className="w-2 h-2 rounded-full bg-blue-500" />
        </div>
      )}

      {/* Playable glow effect */}
      {isPlayable && (
        <motion.div
          className="absolute inset-0 rounded-xl"
          animate={{ boxShadow: ['0 0 15px rgba(255,255,255,0.1)', '0 0 25px rgba(255,255,255,0.25)', '0 0 15px rgba(255,255,255,0.1)'] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        />
      )}
    </motion.div>
  );
}
