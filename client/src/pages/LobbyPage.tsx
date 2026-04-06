import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { socket } from '../socket';
import { useGameStore } from '../store';
import { soundManager } from '../sounds';
import GameSettingsPanel from '../components/GameSettingsPanel';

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

  const handleUpdateSettings = (settings: Partial<typeof room.settings>) => {
    socket.emit('update_settings', settings);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4">
      {/* Ambient blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-uno-red/[0.03] blur-[150px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-uno-blue/[0.03] blur-[150px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl relative z-10"
      >
        {/* Header */}
        <div className="text-center mb-6 md:mb-8">
          <motion.h2
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display font-bold text-3xl md:text-4xl text-white mb-3"
          >
            Game Lobby
          </motion.h2>
          <motion.button
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={copyRoomCode}
            className="inline-flex items-center gap-2 glass px-5 py-2.5 rounded-xl hover:bg-white/[0.08] transition-all group"
          >
            <span className="text-white/40 text-xs font-game uppercase tracking-wider">Room:</span>
            <span className="text-xl md:text-2xl font-bold tracking-[0.2em] font-game text-uno-yellow group-hover:text-glow transition-all">
              {room.code}
            </span>
            <span className="text-white/20 text-sm group-hover:text-white/40 transition-colors">\uD83D\uDCCB</span>
          </motion.button>
        </div>

        <div className="grid gap-4 md:grid-cols-[1fr,280px]">
          {/* Left: Players */}
          <div className="space-y-4">
            <div className="glass rounded-2xl p-5">
              <h3 className="font-game font-bold text-white/40 text-[11px] uppercase tracking-wider mb-3">
                Players ({room.players.length}/{room.settings.maxPlayers})
              </h3>

              <div className="space-y-2">
                <AnimatePresence>
                  {room.players.map((player, i) => (
                    <motion.div
                      key={player.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ delay: i * 0.04 }}
                      className="flex items-center gap-3 bg-white/[0.03] hover:bg-white/[0.05] rounded-xl px-4 py-2.5 transition-colors"
                    >
                      <span className="text-2xl md:text-3xl">{player.avatar}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-game font-bold text-white text-sm truncate">{player.name}</span>
                          {player.isHost && (
                            <span className="text-[10px] bg-uno-yellow/15 text-uno-yellow px-1.5 py-0.5 rounded-full font-game font-bold">
                              HOST
                            </span>
                          )}
                          {player.isAI && (
                            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-game font-bold capitalize ${
                              player.aiDifficulty === 'hard' ? 'bg-red-500/15 text-red-400' :
                              player.aiDifficulty === 'medium' ? 'bg-yellow-500/15 text-yellow-400' :
                              'bg-green-500/15 text-green-400'
                            }`}>
                              {player.aiDifficulty} AI
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {player.isReady || player.isAI ? (
                          <span className="text-uno-green font-game text-xs font-bold flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-uno-green inline-block" />
                            Ready
                          </span>
                        ) : (
                          <span className="text-white/20 font-game text-xs flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-white/20 inline-block" />
                            Waiting
                          </span>
                        )}
                        {isHost && player.isAI && (
                          <button
                            onClick={() => handleRemoveAI(player.id)}
                            className="text-white/20 hover:text-uno-red transition-colors text-sm ml-1 w-6 h-6 flex items-center justify-center rounded hover:bg-red-500/10"
                          >
                            \u2715
                          </button>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {/* Add AI */}
              {isHost && room.players.length < room.settings.maxPlayers && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-3 pt-3 border-t border-white/5 flex flex-wrap items-center gap-2"
                >
                  <span className="text-white/30 text-xs font-game font-bold uppercase tracking-wider">Add AI:</span>
                  {(['easy', 'medium', 'hard'] as const).map((diff) => (
                    <motion.button
                      key={diff}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleAddAI(diff)}
                      className={`px-3 py-1.5 rounded-lg font-game text-xs font-bold transition-all ${
                        diff === 'easy' ? 'bg-green-500/10 text-green-400 hover:bg-green-500/20 border border-green-500/20' :
                        diff === 'medium' ? 'bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20 border border-yellow-500/20' :
                        'bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20'
                      }`}
                    >
                      {diff.charAt(0).toUpperCase() + diff.slice(1)}
                    </motion.button>
                  ))}
                </motion.div>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-2.5">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleLeave}
                className="px-5 py-3 md:py-3.5 rounded-xl font-game font-bold text-sm glass text-white/50 hover:text-white hover:bg-white/[0.08] transition-all"
              >
                Leave
              </motion.button>

              {!isHost && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleToggleReady}
                  className={`flex-1 py-3 md:py-3.5 rounded-xl font-game font-bold text-sm transition-all ${
                    room.players.find(p => p.id === socket.id)?.isReady
                      ? 'bg-uno-green/15 text-uno-green border border-uno-green/25'
                      : 'bg-gradient-to-r from-uno-blue to-uno-green text-white shadow-lg shadow-uno-blue/15'
                  }`}
                >
                  {room.players.find(p => p.id === socket.id)?.isReady ? 'Ready \u2713' : 'Ready Up'}
                </motion.button>
              )}

              {isHost && (
                <motion.button
                  whileHover={{ scale: canStart ? 1.02 : 1 }}
                  whileTap={{ scale: canStart ? 0.98 : 1 }}
                  onClick={handleStartGame}
                  disabled={!canStart}
                  className="flex-1 py-3 md:py-3.5 rounded-xl font-game font-bold text-sm bg-gradient-to-r from-uno-red to-uno-yellow text-white shadow-lg shadow-uno-red/15 transition-all disabled:opacity-30 disabled:cursor-not-allowed relative overflow-hidden group"
                >
                  <span className="relative z-10">
                    {room.players.length < 2 ? 'Need 2+ Players' : !allReady ? 'Waiting for Players' : 'Start Game'}
                  </span>
                  {canStart && (
                    <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                  )}
                </motion.button>
              )}
            </div>
          </div>

          {/* Right: Settings */}
          <div className="hidden md:block">
            <GameSettingsPanel
              settings={room.settings}
              isHost={isHost}
              onUpdate={handleUpdateSettings}
            />
          </div>
        </div>

        {/* Mobile settings (collapsible) */}
        <div className="md:hidden mt-4">
          <GameSettingsPanel
            settings={room.settings}
            isHost={isHost}
            onUpdate={handleUpdateSettings}
          />
        </div>
      </motion.div>

      {/* Noise */}
      <div className="noise-overlay" />
    </div>
  );
}
