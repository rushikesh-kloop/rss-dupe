import { motion, AnimatePresence } from 'framer-motion';
import Confetti from 'react-confetti';
import { useNavigate } from 'react-router-dom';
import type { GameState } from '@shared/types';
import { socket } from '../socket';
import { useGameStore } from '../store';
import { soundManager } from '../sounds';

interface WinOverlayProps {
  gameState: GameState;
}

export default function WinOverlay({ gameState }: WinOverlayProps) {
  const navigate = useNavigate();
  const show = gameState.phase === 'finished' && gameState.winner;
  const winner = gameState.players.find(p => p.id === gameState.winner);
  const isMe = gameState.winner === socket.id;

  const handleBackToLobby = () => {
    soundManager.click();
    useGameStore.getState().setGameState(null);
    navigate('/lobby');
  };

  const handleBackToHome = () => {
    soundManager.click();
    socket.emit('leave_room');
    useGameStore.getState().reset();
    navigate('/');
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md"
        >
          {isMe && (
            <Confetti
              width={window.innerWidth}
              height={window.innerHeight}
              recycle={false}
              numberOfPieces={300}
              colors={['#FF5555', '#FFAA00', '#55AA55', '#5555FF', '#ffffff']}
            />
          )}

          <motion.div
            initial={{ scale: 0.5, y: 50, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            transition={{ type: 'spring', bounce: 0.5, delay: 0.2 }}
            className="glass-strong rounded-3xl p-8 md:p-12 text-center max-w-md mx-4"
          >
            <motion.div
              className="text-6xl mb-4"
              animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
              transition={{ duration: 1, repeat: 2 }}
            >
              {isMe ? '🏆' : '😢'}
            </motion.div>

            <h2 className="font-display font-bold text-4xl text-white mb-2">
              {isMe ? 'You Won!' : `${winner?.name} Wins!`}
            </h2>

            <p className="text-white/50 font-game mb-6">
              {isMe ? 'Congratulations, champion!' : 'Better luck next time!'}
            </p>

            {/* Scoreboard */}
            <div className="space-y-2 mb-8">
              {[...gameState.players]
                .sort((a, b) => b.score - a.score)
                .map((player, i) => (
                  <div
                    key={player.id}
                    className={`flex items-center gap-3 px-4 py-2 rounded-xl ${
                      player.id === gameState.winner ? 'bg-uno-yellow/20 border border-uno-yellow/30' : 'bg-white/5'
                    }`}
                  >
                    <span className="text-white/40 font-game text-sm w-6">#{i + 1}</span>
                    <span className="text-xl">{player.avatar}</span>
                    <span className="flex-1 text-left font-game font-bold text-white text-sm">
                      {player.name}
                      {player.id === socket.id && <span className="text-white/40 ml-1">(You)</span>}
                    </span>
                    <span className="font-game font-bold text-uno-yellow">
                      {player.cards.length === 0 ? '🏆' : `${player.cards.length} cards`}
                    </span>
                  </div>
                ))}
            </div>

            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleBackToHome}
                className="flex-1 py-3 rounded-xl font-game font-bold glass text-white/60 hover:text-white transition-all"
              >
                Home
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleBackToLobby}
                className="flex-1 py-3 rounded-xl font-game font-bold bg-gradient-to-r from-uno-red to-uno-yellow text-white shadow-lg"
              >
                Play Again
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
