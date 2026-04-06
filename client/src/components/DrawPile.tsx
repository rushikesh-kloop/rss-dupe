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
        whileHover={canDraw ? { scale: 1.05 } : undefined}
        whileTap={canDraw ? { scale: 0.95 } : undefined}
        onClick={canDraw ? onDraw : undefined}
        className={`relative ${canDraw ? 'cursor-pointer' : 'cursor-default'}`}
        disabled={!canDraw}
      >
        {/* Stacked cards effect */}
        <div className="relative">
          <div className="absolute -top-0.5 -left-0.5 w-20 h-32 md:w-24 md:h-36 rounded-xl bg-slate-800 border border-slate-600" />
          <div className="absolute -top-1 -left-1 w-20 h-32 md:w-24 md:h-36 rounded-xl bg-slate-800 border border-slate-700" />
          <div
            className={`relative w-20 h-32 md:w-24 md:h-36 rounded-xl bg-gradient-to-br from-slate-700 to-slate-800 border-2 ${
              canDraw ? 'border-uno-yellow/50 shadow-lg shadow-uno-yellow/20' : 'border-slate-600'
            } flex flex-col items-center justify-center overflow-hidden transition-all`}
          >
            <div className="absolute inset-2 rounded-lg border border-white/10 flex flex-col items-center justify-center">
              <span className="font-display font-bold text-white/60 text-lg">UNO</span>
              {canDraw && (
                <motion.span
                  className="text-uno-yellow font-game text-xs font-bold mt-1"
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  DRAW
                </motion.span>
              )}
            </div>

            {/* Draw stack indicator */}
            {drawStack > 0 && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-2 -right-2 bg-uno-red text-white w-8 h-8 rounded-full flex items-center justify-center font-game font-bold text-sm shadow-lg shadow-uno-red/30"
              >
                +{drawStack}
              </motion.div>
            )}

            {/* Playable glow */}
            {canDraw && (
              <motion.div
                className="absolute inset-0 rounded-xl"
                animate={{
                  boxShadow: [
                    '0 0 10px rgba(255,170,0,0.1)',
                    '0 0 20px rgba(255,170,0,0.3)',
                    '0 0 10px rgba(255,170,0,0.1)',
                  ],
                }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            )}
          </div>
        </div>
      </motion.button>

      <span className="text-white/40 text-xs font-game">{cardsRemaining} cards</span>
    </div>
  );
}
