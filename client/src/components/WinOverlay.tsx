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

  // Sort players: winner first, then by remaining cards (fewer = better)
  const sortedPlayers = [...gameState.players].sort((a, b) => {
    if (a.id === gameState.winner) return -1;
    if (b.id === gameState.winner) return 1;
    return a.cards.length - b.cards.length;
  });

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-lg"
        >
          {/* Confetti for winner */}
          {isMe && (
            <Confetti
              width={typeof window !== 'undefined' ? window.innerWidth : 800}
              height={typeof window !== 'undefined' ? window.innerHeight : 600}
              recycle={false}
              numberOfPieces={400}
              colors={['#FF5555', '#FFAA00', '#55AA55', '#5555FF', '#ffffff', '#a855f7']}
              gravity={0.12}
            />
          )}

          <motion.div
            initial={{ scale: 0.3, y: 80, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            transition={{ type: 'spring', bounce: 0.4, delay: 0.15 }}
            className="glass-strong rounded-3xl p-6 md:p-10 text-center max-w-sm w-full mx-4"
          >
            {/* Trophy / emoji */}
            <motion.div
              className="text-6xl md:text-7xl mb-3"
              animate={isMe ? {
                scale: [1, 1.25, 1],
                rotate: [0, 8, -8, 0],
              } : {
                scale: [1, 1.05, 1],
              }}
              transition={{ duration: 1.2, repeat: isMe ? 3 : 0, repeatType: 'loop' }}
            >
              {isMe ? '\uD83C\uDFC6' : '\uD83D\uDE14'}
            </motion.div>

            {/* Title */}
            <motion.h2
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className={`font-display font-bold text-3xl md:text-4xl mb-1 ${
                isMe ? 'text-uno-yellow text-glow' : 'text-white'
              }`}
            >
              {isMe ? 'You Won!' : `${winner?.name} Wins!`}
            </motion.h2>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-white/40 font-game text-sm mb-6"
            >
              {isMe ? 'Amazing play, champion!' : 'Better luck next time!'}
            </motion.p>

            {/* Scoreboard */}
            <div className="space-y-1.5 mb-6">
              {sortedPlayers.map((player, i) => (
                <motion.div
                  key={player.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + i * 0.08 }}
                  className={`flex items-center gap-3 px-3 py-2 rounded-xl transition-all ${
                    player.id === gameState.winner
                      ? 'bg-uno-yellow/15 border border-uno-yellow/25'
                      : 'bg-white/[0.03]'
                  }`}
                >
                  <span className={`font-game font-bold text-xs w-5 ${
                    i === 0 ? 'text-uno-yellow' : 'text-white/30'
                  }`}>
                    #{i + 1}
                  </span>
                  <span className="text-xl">{player.avatar}</span>
                  <span className="flex-1 text-left font-game font-bold text-white text-sm truncate">
                    {player.name}
                    {player.id === socket.id && (
                      <span className="text-white/30 font-normal ml-1 text-xs">(You)</span>
                    )}
                  </span>
                  <span className={`font-game font-bold text-sm ${
                    player.id === gameState.winner ? 'text-uno-yellow' : 'text-white/40'
                  }`}>
                    {player.cards.length === 0 ? '\uD83C\uDFC6' : `${player.cards.length} cards`}
                  </span>
                </motion.div>
              ))}
            </div>

            {/* Action buttons */}
            <div className="flex gap-2.5">
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={handleBackToHome}
                className="flex-1 py-3 rounded-xl font-game font-bold text-sm glass text-white/50 hover:text-white hover:bg-white/10 transition-all"
              >
                Home
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={handleBackToLobby}
                className="flex-1 py-3 rounded-xl font-game font-bold text-sm bg-gradient-to-r from-uno-red to-uno-yellow text-white shadow-lg shadow-uno-red/20 hover:shadow-uno-red/30 transition-all"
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
