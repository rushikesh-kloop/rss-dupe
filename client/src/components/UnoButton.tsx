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
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          exit={{ scale: 0, rotate: 20 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={handleUno}
          className="fixed bottom-36 right-4 md:bottom-44 md:right-8 z-30 w-20 h-20 rounded-full bg-gradient-to-br from-uno-red to-uno-yellow text-white font-display font-bold text-xl shadow-xl shadow-uno-red/40 flex items-center justify-center"
        >
          <motion.span
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 0.8, repeat: Infinity }}
          >
            UNO!
          </motion.span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
