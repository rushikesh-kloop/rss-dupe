import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { socket } from '../socket';
import { useGameStore } from '../store';
import { soundManager } from '../sounds';

const AVATARS = ['😎', '🎮', '🔥', '⭐', '🎯', '💎', '🚀', '🎪', '🦊', '🐱', '🦁', '🐼', '🎃', '👻', '🤠', '🥷'];

export default function HomePage() {
  const navigate = useNavigate();
  const { playerName, playerAvatar, setPlayerName, setPlayerAvatar, soundEnabled, toggleSound } = useGameStore();
  const [joinCode, setJoinCode] = useState('');
  const [mode, setMode] = useState<'home' | 'join'>('home');
  const [showAvatars, setShowAvatars] = useState(false);

  const handleCreate = () => {
    if (!playerName.trim()) return;
    soundManager.click();
    socket.emit('create_room', { playerName: playerName.trim(), avatar: playerAvatar });
    navigate('/lobby');
  };

  const handleJoin = () => {
    if (!playerName.trim() || !joinCode.trim()) return;
    soundManager.click();
    socket.emit('join_room', {
      roomCode: joinCode.trim().toUpperCase(),
      playerName: playerName.trim(),
      avatar: playerAvatar,
    });
    navigate('/lobby');
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-lg"
      >
        {/* Logo */}
        <motion.div
          className="text-center mb-10"
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', bounce: 0.5, duration: 0.8 }}
        >
          <h1 className="font-display font-bold text-7xl md:text-8xl tracking-tight">
            <span className="text-uno-red">U</span>
            <span className="text-uno-yellow">N</span>
            <span className="text-uno-green">O</span>
          </h1>
          <p className="text-white/50 mt-2 font-game text-lg">Premium Gaming Platform</p>
        </motion.div>

        {/* Main Card */}
        <motion.div
          className="glass rounded-3xl p-8 space-y-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          {/* Name Input */}
          <div>
            <label className="block text-sm font-semibold text-white/60 mb-2 font-game">Your Name</label>
            <div className="flex gap-3">
              <button
                onClick={() => { setShowAvatars(!showAvatars); soundManager.click(); }}
                className="w-14 h-14 rounded-xl glass flex items-center justify-center text-2xl hover:scale-110 transition-transform"
              >
                {playerAvatar}
              </button>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Enter your name..."
                maxLength={20}
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/30 font-game focus:outline-none focus:border-uno-yellow/50 focus:ring-1 focus:ring-uno-yellow/30 transition-all"
              />
            </div>
          </div>

          {/* Avatar Picker */}
          {showAvatars && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="grid grid-cols-8 gap-2"
            >
              {AVATARS.map((avatar) => (
                <button
                  key={avatar}
                  onClick={() => { setPlayerAvatar(avatar); setShowAvatars(false); soundManager.click(); }}
                  className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl transition-all hover:scale-125 ${
                    playerAvatar === avatar ? 'bg-uno-yellow/30 ring-2 ring-uno-yellow' : 'bg-white/5 hover:bg-white/10'
                  }`}
                >
                  {avatar}
                </button>
              ))}
            </motion.div>
          )}

          {mode === 'home' ? (
            <div className="space-y-3">
              {/* Create Room */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleCreate}
                disabled={!playerName.trim()}
                className="w-full py-4 rounded-xl font-game font-bold text-lg bg-gradient-to-r from-uno-red to-uno-yellow text-white shadow-lg shadow-uno-red/20 hover:shadow-uno-red/40 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Create Room
              </motion.button>

              {/* Join Room */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => { setMode('join'); soundManager.click(); }}
                disabled={!playerName.trim()}
                className="w-full py-4 rounded-xl font-game font-bold text-lg bg-gradient-to-r from-uno-blue to-uno-green text-white shadow-lg shadow-uno-blue/20 hover:shadow-uno-blue/40 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Join Room
              </motion.button>

              {/* Quick Play (vs AI) */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  if (!playerName.trim()) return;
                  soundManager.click();
                  socket.emit('create_room', { playerName: playerName.trim(), avatar: playerAvatar });
                  // Auto-add AI opponents after room creation
                  setTimeout(() => {
                    socket.emit('add_ai', 'medium');
                    setTimeout(() => socket.emit('add_ai', 'easy'), 200);
                    setTimeout(() => socket.emit('add_ai', 'hard'), 400);
                  }, 500);
                  navigate('/lobby');
                }}
                disabled={!playerName.trim()}
                className="w-full py-4 rounded-xl font-game font-bold text-lg glass text-white/80 hover:text-white hover:bg-white/10 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Quick Play vs AI
              </motion.button>
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-sm font-semibold text-white/60 mb-2 font-game">Room Code</label>
                <input
                  type="text"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="ABCDEF"
                  maxLength={6}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-center text-2xl font-bold tracking-[0.3em] placeholder-white/20 font-game focus:outline-none focus:border-uno-blue/50 focus:ring-1 focus:ring-uno-blue/30 transition-all uppercase"
                  autoFocus
                />
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleJoin}
                disabled={!playerName.trim() || joinCode.length < 4}
                className="w-full py-4 rounded-xl font-game font-bold text-lg bg-gradient-to-r from-uno-blue to-uno-green text-white shadow-lg shadow-uno-blue/20 hover:shadow-uno-blue/40 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Join Game
              </motion.button>

              <button
                onClick={() => { setMode('home'); soundManager.click(); }}
                className="w-full py-3 text-white/50 hover:text-white font-game transition-colors"
              >
                Back
              </button>
            </div>
          )}
        </motion.div>

        {/* Sound toggle */}
        <div className="flex justify-center mt-6">
          <button
            onClick={() => { toggleSound(); soundManager.click(); }}
            className="text-white/40 hover:text-white/70 transition-colors font-game text-sm flex items-center gap-2"
          >
            {soundEnabled ? '🔊' : '🔇'} Sound {soundEnabled ? 'On' : 'Off'}
          </button>
        </div>

        {/* Footer */}
        <p className="text-center text-white/20 text-xs mt-6 font-game">
          100% Free &middot; No Ads &middot; No Paywalls
        </p>
      </motion.div>
    </div>
  );
}
