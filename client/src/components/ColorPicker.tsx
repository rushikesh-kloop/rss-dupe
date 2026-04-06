import { motion, AnimatePresence } from 'framer-motion';
import type { CardColor } from '@shared/types';

interface ColorPickerProps {
  show: boolean;
  onSelect: (color: CardColor) => void;
}

const COLORS: { color: CardColor; bg: string; label: string }[] = [
  { color: 'red', bg: 'bg-red-500 hover:bg-red-400', label: 'Red' },
  { color: 'yellow', bg: 'bg-yellow-400 hover:bg-yellow-300', label: 'Yellow' },
  { color: 'green', bg: 'bg-emerald-500 hover:bg-emerald-400', label: 'Green' },
  { color: 'blue', bg: 'bg-blue-500 hover:bg-blue-400', label: 'Blue' },
];

export default function ColorPicker({ show, onSelect }: ColorPickerProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.5, opacity: 0 }}
            transition={{ type: 'spring', bounce: 0.4 }}
            className="glass-strong rounded-3xl p-8 text-center"
          >
            <h3 className="font-display font-bold text-2xl text-white mb-6">Choose a Color</h3>
            <div className="grid grid-cols-2 gap-4">
              {COLORS.map(({ color, bg, label }) => (
                <motion.button
                  key={color}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => onSelect(color)}
                  className={`${bg} w-24 h-24 rounded-2xl text-white font-game font-bold text-lg shadow-lg transition-colors`}
                >
                  {label}
                </motion.button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
