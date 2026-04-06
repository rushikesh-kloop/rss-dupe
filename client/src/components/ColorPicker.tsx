import { motion, AnimatePresence } from 'framer-motion';
import type { CardColor } from '@shared/types';
import { soundManager } from '../sounds';

interface ColorPickerProps {
  show: boolean;
  onSelect: (color: CardColor) => void;
}

const COLORS: { color: CardColor; bg: string; hoverBg: string; label: string; shadow: string; icon: string }[] = [
  { color: 'red', bg: 'bg-gradient-to-br from-red-400 to-red-600', hoverBg: 'hover:from-red-300 hover:to-red-500', label: 'Red', shadow: 'shadow-red-500/40', icon: '\u2764' },
  { color: 'yellow', bg: 'bg-gradient-to-br from-yellow-300 to-amber-500', hoverBg: 'hover:from-yellow-200 hover:to-amber-400', label: 'Yellow', shadow: 'shadow-yellow-500/40', icon: '\u2B50' },
  { color: 'green', bg: 'bg-gradient-to-br from-emerald-400 to-green-600', hoverBg: 'hover:from-emerald-300 hover:to-green-500', label: 'Green', shadow: 'shadow-emerald-500/40', icon: '\u2618' },
  { color: 'blue', bg: 'bg-gradient-to-br from-blue-400 to-blue-600', hoverBg: 'hover:from-blue-300 hover:to-blue-500', label: 'Blue', shadow: 'shadow-blue-500/40', icon: '\u2666' },
];

export default function ColorPicker({ show, onSelect }: ColorPickerProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md"
        >
          <motion.div
            initial={{ scale: 0.4, opacity: 0, rotate: -10 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0.4, opacity: 0, rotate: 10 }}
            transition={{ type: 'spring', bounce: 0.35, duration: 0.5 }}
            className="glass-strong rounded-3xl p-6 md:p-8 text-center max-w-[320px] mx-4"
          >
            {/* Title */}
            <motion.div
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.15 }}
            >
              <h3 className="font-display font-bold text-xl md:text-2xl text-white mb-1">Choose a Color</h3>
              <p className="text-white/30 font-game text-xs mb-5">Pick the color for your wild card</p>
            </motion.div>

            {/* Color buttons */}
            <div className="grid grid-cols-2 gap-3">
              {COLORS.map(({ color, bg, hoverBg, label, shadow }, i) => (
                <motion.button
                  key={color}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1 + i * 0.06, type: 'spring', stiffness: 400 }}
                  whileHover={{ scale: 1.08, y: -2 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => {
                    soundManager.click();
                    onSelect(color);
                  }}
                  className={`${bg} ${hoverBg} w-full aspect-square max-w-[120px] mx-auto rounded-2xl text-white font-game font-bold text-base shadow-lg ${shadow} transition-all flex flex-col items-center justify-center gap-1 border border-white/10`}
                >
                  <span className="text-lg drop-shadow-sm">{label}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
