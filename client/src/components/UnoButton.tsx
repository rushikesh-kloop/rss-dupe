import { motion, AnimatePresence } from 'framer-motion';
import { socket } from '../socket';
import { soundManager } from '../sounds';
import type { GameState } from '@shared/types';

interface UnoButtonProps {
  gameState: GameState;
}

export default function UnoButton({ gameState }: UnoButtonProps) {
  const me = gameState.players.find(p => p.id === socket.id);
  const showButton = me && me.cards.length <= 2 && !me.saidUno && gameState.phase === 'playing';

  const handleUno = () => {
    soundManager.uno();
    socket.emit('say_uno');
  };

  return (
    <AnimatePresence>
      {showButton && (
        <motion.button
          initial={{ scale: 0, rotate: -30 }}
          animate={{ scale: 1, rotate: 0 }}
          exit={{ scale: 0, rotate: 30, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 15 }}
          whileHover={{ scale: 1.12 }}
          whileTap={{ scale: 0.85 }}
          onClick={handleUno}
          className="fixed bottom-36 right-3 md:bottom-44 md:right-6 z-30 w-[72px] h-[72px] md:w-20 md:h-20 rounded-full bg-gradient-to-br from-uno-red via-red-500 to-uno-yellow text-white font-display font-bold text-lg md:text-xl shadow-xl shadow-uno-red/40 flex items-center justify-center border-2 border-white/20"
        >
          {/* Pulsing ring */}
          <motion.div
            className="absolute inset-0 rounded-full border-2 border-uno-red/50"
            animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          <motion.span
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 0.7, repeat: Infinity }}
            className="relative z-10 drop-shadow-md"
          >
            UNO!
          </motion.span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
