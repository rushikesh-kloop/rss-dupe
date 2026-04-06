import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { socket } from '../socket';
import { useGameStore } from '../store';
import { soundManager } from '../sounds';

export default function LobbyPage() {
  const navigate = useNavigate();
  const { room, gameState } = useGameStore();

  useEffect(() => {
    if (!room) {
      navigate('/');
    }
  }, [room, navigate]);

  useEffect(() => {
    if (gameState) {
      navigate('/game');
    }
  }, [gameState, navigate]);

  if (!room) return null;

  const isHost = room.hostId === socket.id;
  const allReady = room.players.every(p => p.isReady || p.isAI);
  const canStart = isHost && allReady && room.players.length >= 2;

  const handleStartGame = () => {
    soundManager.click();
    socket.emit('start_game');
  };

  const handleLeave = () => {
    soundManager.click();
    socket.emit('leave_room');
    useGameStore.getState().reset();
    navigate('/');
  };

  const handleAddAI = (difficulty: 'easy' | 'medium' | 'hard') => {
    soundManager.click();
    socket.emit('add_ai', difficulty);
  };

  const handleRemoveAI = (id: string) => {
    soundManager.click();
    socket.emit('remove_ai', id);
  };

  const handleToggleReady = () => {
    soundManager.click();
    socket.emit('toggle_ready');
  };

  const copyRoomCode = () => {
    navigator.clipboard.writeText(room.code);
    soundManager.click();
    toast.success('Room code copied!');
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="font-display font-bold text-4xl text-white mb-2">Game Lobby</h2>
          <button
            onClick={copyRoomCode}
            className="inline-flex items-center gap-2 glass px-6 py-3 rounded-xl hover:bg-white/10 transition-all group"
          >
            <span className="text-white/50 text-sm font-game">Room Code:</span>
            <span className="text-2xl font-bold tracking-[0.2em] font-game text-uno-yellow group-hover:text-glow">
              {room.code}
            </span>
            <span className="text-white/30 text-sm">📋</span>
          </button>
        </div>

        {/* Players */}
        <div className="glass rounded-3xl p-6 mb-6">
          <h3 className="font-game font-bold text-white/60 text-sm uppercase tracking-wider mb-4">
            Players ({room.players.length}/{room.settings.maxPlayers})
          </h3>

          <div className="space-y-3">
            <AnimatePresence>
              {room.players.map((player, i) => (
                <motion.div
                  key={player.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center gap-4 bg-white/5 rounded-xl px-4 py-3"
                >
                  <span className="text-3xl">{player.avatar}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-game font-bold text-white">{player.name}</span>
                      {player.isHost && (
                        <span className="text-xs bg-uno-yellow/20 text-uno-yellow px-2 py-0.5 rounded-full font-game">
                          Host
                        </span>
                      )}
                      {player.isAI && (
                        <span className="text-xs bg-uno-blue/20 text-uno-blue px-2 py-0.5 rounded-full font-game capitalize">
                          AI ({player.aiDifficulty})
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {player.isReady || player.isAI ? (
                      <span className="text-uno-green font-game text-sm font-bold">Ready ✓</span>
                    ) : (
                      <span className="text-white/30 font-game text-sm">Waiting...</span>
                    )}
                    {isHost && player.isAI && (
                      <button
                        onClick={() => handleRemoveAI(player.id)}
                        className="text-white/30 hover:text-uno-red transition-colors text-sm ml-2"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Add AI */}
          {isHost && room.players.length < room.settings.maxPlayers && (
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="text-white/40 text-sm font-game self-center">Add AI:</span>
              {(['easy', 'medium', 'hard'] as const).map((diff) => (
                <button
                  key={diff}
                  onClick={() => handleAddAI(diff)}
                  className={`px-4 py-2 rounded-lg font-game text-sm font-bold transition-all hover:scale-105 ${
                    diff === 'easy' ? 'bg-uno-green/20 text-uno-green hover:bg-uno-green/30' :
                    diff === 'medium' ? 'bg-uno-yellow/20 text-uno-yellow hover:bg-uno-yellow/30' :
                    'bg-uno-red/20 text-uno-red hover:bg-uno-red/30'
                  }`}
                >
                  {diff.charAt(0).toUpperCase() + diff.slice(1)}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleLeave}
            className="px-6 py-4 rounded-xl font-game font-bold glass text-white/60 hover:text-white hover:bg-white/10 transition-all"
          >
            Leave
          </motion.button>

          {!isHost && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleToggleReady}
              className={`flex-1 py-4 rounded-xl font-game font-bold text-lg transition-all ${
                room.players.find(p => p.id === socket.id)?.isReady
                  ? 'bg-uno-green/20 text-uno-green border border-uno-green/30'
                  : 'bg-gradient-to-r from-uno-blue to-uno-green text-white shadow-lg'
              }`}
            >
              {room.players.find(p => p.id === socket.id)?.isReady ? 'Ready ✓' : 'Ready Up'}
            </motion.button>
          )}

          {isHost && (
            <motion.button
              whileHover={{ scale: canStart ? 1.02 : 1 }}
              whileTap={{ scale: canStart ? 0.98 : 1 }}
              onClick={handleStartGame}
              disabled={!canStart}
              className="flex-1 py-4 rounded-xl font-game font-bold text-lg bg-gradient-to-r from-uno-red to-uno-yellow text-white shadow-lg shadow-uno-red/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Start Game
            </motion.button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
