import { motion } from 'framer-motion';

interface DrawPileProps {
  cardsRemaining: number;
  canDraw: boolean;
  drawStack: number;
  onDraw: () => void;
}

export default function DrawPile({ cardsRemaining, canDraw, drawStack, onDraw }: DrawPileProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      <motion.button
        whileHover={canDraw ? { scale: 1.06, y: -3 } : undefined}
        whileTap={canDraw ? { scale: 0.95 } : undefined}
        onClick={canDraw ? onDraw : undefined}
        className={`relative ${canDraw ? 'cursor-pointer' : 'cursor-default'}`}
        disabled={!canDraw}
      >
        {/* Stacked cards effect - 3 layers */}
        <div className="relative">
          <div className="absolute -top-1 -left-1 w-[76px] h-[114px] md:w-[88px] md:h-[132px] rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700/50" />
          <div className="absolute -top-0.5 -left-0.5 w-[76px] h-[114px] md:w-[88px] md:h-[132px] rounded-xl bg-gradient-to-br from-slate-750 to-slate-850 border border-slate-600/50" />

          {/* Main draw card */}
          <motion.div
            className={`relative w-[76px] h-[114px] md:w-[88px] md:h-[132px] rounded-xl bg-gradient-to-br from-slate-600 via-slate-700 to-slate-900 border-2 ${
              canDraw
                ? 'border-uno-yellow/50 shadow-lg shadow-uno-yellow/15'
                : 'border-slate-600/60'
            } flex flex-col items-center justify-center overflow-hidden transition-colors duration-300`}
            animate={canDraw ? {
              borderColor: ['rgba(255,170,0,0.3)', 'rgba(255,170,0,0.6)', 'rgba(255,170,0,0.3)'],
            } : {}}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            {/* Diagonal pattern */}
            <div className="absolute inset-0 opacity-[0.03]" style={{
              backgroundImage: 'repeating-linear-gradient(45deg, white 0, white 1px, transparent 0, transparent 8px)',
            }} />

            {/* Inner frame */}
            <div className="absolute inset-[6px] rounded-lg border border-white/[0.08] flex flex-col items-center justify-center gap-1">
              <span className="font-display font-bold text-white/40 text-base md:text-lg tracking-wider">UNO</span>
              {canDraw && (
                <motion.span
                  className="text-uno-yellow font-game text-[10px] md:text-xs font-bold tracking-wider"
                  animate={{ opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                >
                  TAP TO DRAW
                </motion.span>
              )}
            </div>

            {/* Top sheen */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/[0.05] via-transparent to-transparent rounded-xl" />

            {/* Draw stack badge */}
            {drawStack > 0 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 0.8, repeat: Infinity }}
                className="absolute -top-2.5 -right-2.5 bg-gradient-to-br from-uno-red to-red-700 text-white w-9 h-9 rounded-full flex items-center justify-center font-game font-bold text-sm shadow-lg shadow-uno-red/40 border border-red-400/30"
              >
                +{drawStack}
              </motion.div>
            )}

            {/* Can-draw glow */}
            {canDraw && (
              <motion.div
                className="absolute inset-0 rounded-xl pointer-events-none"
                animate={{
                  boxShadow: [
                    '0 0 8px rgba(255,170,0,0.1), inset 0 0 8px rgba(255,170,0,0.05)',
                    '0 0 20px rgba(255,170,0,0.25), inset 0 0 15px rgba(255,170,0,0.1)',
                    '0 0 8px rgba(255,170,0,0.1), inset 0 0 8px rgba(255,170,0,0.05)',
                  ],
                }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
              />
            )}
          </motion.div>
        </div>
      </motion.button>

      <span className="text-white/30 text-[10px] font-game font-bold tracking-wider">
        {cardsRemaining} LEFT
      </span>
    </div>
  );
}
