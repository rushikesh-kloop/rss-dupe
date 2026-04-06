import { motion } from 'framer-motion';
import type { Card, WildCard } from '@shared/types';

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
  red: {
    bg: 'from-red-500 via-red-500 to-red-700',
    border: 'border-red-400/80',
    glow: 'shadow-red-500/50',
    accent: '#ef4444',
    ring: 'ring-red-400/40',
  },
  yellow: {
    bg: 'from-amber-400 via-yellow-400 to-amber-600',
    border: 'border-yellow-300/80',
    glow: 'shadow-yellow-400/50',
    accent: '#f59e0b',
    ring: 'ring-yellow-400/40',
  },
  green: {
    bg: 'from-emerald-500 via-green-500 to-emerald-700',
    border: 'border-emerald-400/80',
    glow: 'shadow-emerald-500/50',
    accent: '#10b981',
    ring: 'ring-emerald-400/40',
  },
  blue: {
    bg: 'from-blue-500 via-blue-500 to-blue-700',
    border: 'border-blue-400/80',
    glow: 'shadow-blue-500/50',
    accent: '#3b82f6',
    ring: 'ring-blue-400/40',
  },
  wild: {
    bg: 'from-violet-600 via-fuchsia-500 to-orange-400',
    border: 'border-fuchsia-400/80',
    glow: 'shadow-fuchsia-500/50',
    accent: '#a855f7',
    ring: 'ring-fuchsia-400/40',
  },
};

function getCardLabel(card: Card): string {
  if (card.type === 'number') return String(card.value);
  if (card.type === 'action') {
    switch (card.value) {
      case 'skip': return '\u29B8';
      case 'reverse': return '\u27F2';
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
      case 'reverse': return 'REVERSE';
      case 'draw2': return 'DRAW TWO';
    }
  }
  if (card.type === 'wild') {
    return card.value === 'wild' ? 'WILD' : 'WILD +4';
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
}: UnoCardProps) {
  const effectiveColor = card.type === 'wild' && (card as WildCard).chosenColor
    ? (card as WildCard).chosenColor!
    : card.color;
  const colors = COLOR_MAP[effectiveColor as keyof typeof COLOR_MAP] || COLOR_MAP.wild;

  const w = small ? 'w-[60px] h-[90px]' : 'w-[76px] h-[114px] md:w-[88px] md:h-[132px]';
  const fontSize = small ? 'text-xl' : 'text-3xl md:text-4xl';
  const subSize = small ? 'text-[5px]' : 'text-[7px] md:text-[8px]';
  const cornerSize = small ? 'text-[8px]' : 'text-[10px] md:text-xs';

  if (faceDown) {
    return (
      <motion.div
        className={`${w} rounded-xl bg-gradient-to-br from-slate-700 via-slate-750 to-slate-900 border-2 border-slate-500/50 flex items-center justify-center cursor-default card-shadow relative overflow-hidden`}
        whileHover={onClick ? { y: -5, scale: 1.02 } : undefined}
        onClick={onClick}
      >
        {/* Inner border */}
        <div className="absolute inset-[5px] rounded-lg border border-white/[0.07]" />
        {/* Diagonal pattern */}
        <div className="absolute inset-0 opacity-[0.04]" style={{
          backgroundImage: 'repeating-linear-gradient(45deg, white 0, white 1px, transparent 0, transparent 8px)',
        }} />
        <div className="flex flex-col items-center justify-center gap-0.5 relative z-10">
          <span className="font-display font-bold text-white/30 text-sm tracking-widest">UNO</span>
        </div>
        {/* Subtle sheen */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/[0.06] via-transparent to-transparent rounded-xl" />
      </motion.div>
    );
  }

  return (
    <motion.div
      layout
      initial={{ scale: 0.7, opacity: 0, rotateY: 180 }}
      animate={{ scale: 1, opacity: 1, rotateY: 0 }}
      exit={{ scale: 0.5, opacity: 0, y: -60 }}
      transition={{ type: 'spring', stiffness: 350, damping: 28, delay: index * 0.025 }}
      whileHover={
        !disabled && isPlayable
          ? { y: -24, scale: 1.12, zIndex: 50, transition: { type: 'spring', stiffness: 400, damping: 20 } }
          : !disabled
          ? { y: -10, scale: 1.04, zIndex: 40 }
          : undefined
      }
      whileTap={!disabled && isPlayable ? { scale: 0.92, y: -10 } : undefined}
      onClick={!disabled ? onClick : undefined}
      className={`
        ${w} rounded-xl bg-gradient-to-br ${colors.bg}
        border-2 ${isPlayable ? colors.border : 'border-white/10'}
        flex flex-col items-center justify-center relative
        ${!disabled && isPlayable ? 'cursor-pointer' : !disabled ? 'cursor-default' : 'cursor-not-allowed opacity-50'}
        ${isPlayable ? `shadow-lg ${colors.glow} ring-1 ${colors.ring}` : 'card-shadow'}
        select-none overflow-hidden
      `}
      style={{ perspective: '600px' }}
    >
      {/* Card background sheen */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-black/10 rounded-xl" />

      {/* White center oval */}
      <div className="absolute inset-[8%] bg-white/90 rounded-[45%] rotate-[25deg] transform scale-[1.15]" />
      {/* Inner oval shadow */}
      <div className="absolute inset-[8%] rounded-[45%] rotate-[25deg] transform scale-[1.15] shadow-inner" />

      {/* Card content */}
      <div className="relative z-10 flex flex-col items-center">
        <span
          className={`font-display font-bold ${fontSize} drop-shadow-sm leading-none`}
          style={{ color: colors.accent }}
        >
          {getCardLabel(card)}
        </span>
        {getCardSubLabel(card) && (
          <span className={`font-game font-bold ${subSize} uppercase tracking-wider text-gray-500 mt-0.5`}>
            {getCardSubLabel(card)}
          </span>
        )}
      </div>

      {/* Corner labels */}
      <span className={`absolute top-1.5 left-1.5 font-display font-bold ${cornerSize} text-white drop-shadow-md leading-none`}>
        {getCardLabel(card)}
      </span>
      <span className={`absolute bottom-1.5 right-1.5 font-display font-bold ${cornerSize} text-white drop-shadow-md rotate-180 leading-none`}>
        {getCardLabel(card)}
      </span>

      {/* Wild card multi-color indicator */}
      {card.type === 'wild' && !(card as WildCard).chosenColor && (
        <div className="absolute bottom-[12%] left-1/2 -translate-x-1/2 flex gap-0.5">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-sm shadow-red-500/50" />
          <div className="w-2.5 h-2.5 rounded-full bg-yellow-400 shadow-sm shadow-yellow-400/50" />
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" />
          <div className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-sm shadow-blue-500/50" />
        </div>
      )}

      {/* Playable glow animation */}
      {isPlayable && (
        <motion.div
          className="absolute inset-0 rounded-xl pointer-events-none"
          animate={{
            boxShadow: [
              `0 0 12px ${colors.accent}33, inset 0 0 12px ${colors.accent}11`,
              `0 0 24px ${colors.accent}55, inset 0 0 20px ${colors.accent}22`,
              `0 0 12px ${colors.accent}33, inset 0 0 12px ${colors.accent}11`,
            ],
          }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      {/* Bottom edge highlight */}
      <div className="absolute bottom-0 left-[10%] right-[10%] h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent" />
    </motion.div>
  );
}
