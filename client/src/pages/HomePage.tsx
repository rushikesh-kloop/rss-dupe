import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { socket } from '../socket';
import { useGameStore } from '../store';
import { soundManager } from '../sounds';

const AVATARS = ['😎', '🎮', '🔥', '⭐', '🎯', '💎', '🚀', '🎪', '🦊', '🐱', '🦁', '🐼', '🎃', '👻', '🤠', '🥷'];

// Floating card data for background animation
function useFloatingCards() {
  return useMemo(() => {
    const cards = [];
    const cardSymbols = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '+2', '+4', 'W', '\u29B8', '\u27F2'];
    const colors = ['#FF5555', '#FFAA00', '#55AA55', '#5555FF'];
    for (let i = 0; i < 14; i++) {
      cards.push({
        id: i,
        symbol: cardSymbols[i % cardSymbols.length],
        color: colors[i % colors.length],
        x: Math.random() * 100,
        y: Math.random() * 100,
        rotation: Math.random() * 360 - 180,
        scale: 0.5 + Math.random() * 0.5,
        duration: 15 + Math.random() * 20,
        delay: Math.random() * -20,
      });
    }
    return cards;
  }, []);
}

export default function HomePage() {
  const navigate = useNavigate();
  const { playerName, playerAvatar, setPlayerName, setPlayerAvatar, soundEnabled, toggleSound } = useGameStore();
  const [joinCode, setJoinCode] = useState('');
  const [mode, setMode] = useState<'home' | 'join'>('home');
  const [showAvatars, setShowAvatars] = useState(false);
  const floatingCards = useFloatingCards();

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

  const handleQuickPlay = () => {
    if (!playerName.trim()) return;
    soundManager.click();
    socket.emit('create_room', { playerName: playerName.trim(), avatar: playerAvatar });
    setTimeout(() => {
      socket.emit('add_ai', 'medium');
      setTimeout(() => socket.emit('add_ai', 'easy'), 200);
      setTimeout(() => socket.emit('add_ai', 'hard'), 400);
    }, 500);
    navigate('/lobby');
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden">
      {/* Animated floating cards background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {floatingCards.map((card) => (
          <motion.div
            key={card.id}
            className="absolute w-12 h-18 rounded-lg flex items-center justify-center font-display font-bold text-sm opacity-[0.04]"
            style={{
              left: `${card.x}%`,
              top: `${card.y}%`,
              color: card.color,
              border: `1px solid ${card.color}`,
              transform: `rotate(${card.rotation}deg) scale(${card.scale})`,
            }}
            animate={{
              y: [0, -80, -160, -240],
              opacity: [0, 0.06, 0.06, 0],
              rotate: [card.rotation, card.rotation + 40, card.rotation + 80],
            }}
            transition={{
              duration: card.duration,
              repeat: Infinity,
              delay: card.delay,
              ease: 'linear',
            }}
          >
            {card.symbol}
          </motion.div>
        ))}
      </div>

      {/* Ambient gradient blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-25%] left-[-15%] w-[55vw] h-[55vw] rounded-full bg-uno-red/[0.04] blur-[150px]" />
        <div className="absolute bottom-[-25%] right-[-15%] w-[55vw] h-[55vw] rounded-full bg-uno-blue/[0.04] blur-[150px]" />
        <div className="absolute top-[20%] right-[10%] w-[35vw] h-[35vw] rounded-full bg-uno-yellow/[0.03] blur-[120px]" />
        <div className="absolute bottom-[20%] left-[10%] w-[25vw] h-[25vw] rounded-full bg-uno-green/[0.03] blur-[100px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-lg relative z-10"
      >
        {/* Logo */}
        <motion.div
          className="text-center mb-8 md:mb-10"
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', bounce: 0.5, duration: 0.8 }}
        >
          <h1 className="font-display font-bold text-7xl md:text-8xl tracking-tight">
            <motion.span
              className="inline-block text-uno-red"
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 2, repeat: Infinity, delay: 0 }}
            >U</motion.span>
            <motion.span
              className="inline-block text-uno-yellow"
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 2, repeat: Infinity, delay: 0.15 }}
            >N</motion.span>
            <motion.span
              className="inline-block text-uno-green"
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
            >O</motion.span>
          </h1>
          <p className="text-white/30 mt-1.5 font-game text-sm md:text-base tracking-wider">
            Premium Gaming Platform
          </p>
        </motion.div>

        {/* Main Card */}
        <motion.div
          className="glass rounded-3xl p-6 md:p-8 space-y-5"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        >
          {/* Name Input */}
          <div>
            <label className="block text-[11px] font-bold text-white/40 mb-2 font-game uppercase tracking-wider">
              Your Name
            </label>
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => { setShowAvatars(!showAvatars); soundManager.click(); }}
                className="w-12 h-12 md:w-14 md:h-14 rounded-xl glass flex items-center justify-center text-2xl hover:bg-white/10 transition-colors"
              >
                {playerAvatar}
              </motion.button>
              <input
                type="text"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Enter your name..."
                maxLength={20}
                className="flex-1 bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-white placeholder-white/20 font-game text-sm focus:outline-none focus:border-uno-yellow/40 focus:ring-1 focus:ring-uno-yellow/20 focus:bg-white/[0.06] transition-all"
              />
            </div>
          </div>

          {/* Avatar Picker */}
          <AnimatePresence>
            {showAvatars && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-8 gap-2 py-1">
                  {AVATARS.map((avatar, i) => (
                    <motion.button
                      key={avatar}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: i * 0.02, type: 'spring' }}
                      whileHover={{ scale: 1.25 }}
                      onClick={() => { setPlayerAvatar(avatar); setShowAvatars(false); soundManager.click(); }}
                      className={`w-9 h-9 md:w-10 md:h-10 rounded-lg flex items-center justify-center text-lg md:text-xl transition-all ${
                        playerAvatar === avatar
                          ? 'bg-uno-yellow/25 ring-2 ring-uno-yellow/60 scale-110'
                          : 'bg-white/[0.04] hover:bg-white/[0.08]'
                      }`}
                    >
                      {avatar}
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {mode === 'home' ? (
            <div className="space-y-2.5">
              {/* Create Room */}
              <motion.button
                whileHover={{ scale: 1.015, y: -1 }}
                whileTap={{ scale: 0.985 }}
                onClick={handleCreate}
                disabled={!playerName.trim()}
                className="w-full py-3.5 md:py-4 rounded-xl font-game font-bold text-base bg-gradient-to-r from-uno-red to-uno-yellow text-white shadow-lg shadow-uno-red/15 hover:shadow-uno-red/30 transition-all disabled:opacity-30 disabled:cursor-not-allowed relative overflow-hidden group"
              >
                <span className="relative z-10">Create Room</span>
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
              </motion.button>

              {/* Join Room */}
              <motion.button
                whileHover={{ scale: 1.015, y: -1 }}
                whileTap={{ scale: 0.985 }}
                onClick={() => { setMode('join'); soundManager.click(); }}
                disabled={!playerName.trim()}
                className="w-full py-3.5 md:py-4 rounded-xl font-game font-bold text-base bg-gradient-to-r from-uno-blue to-uno-green text-white shadow-lg shadow-uno-blue/15 hover:shadow-uno-blue/30 transition-all disabled:opacity-30 disabled:cursor-not-allowed relative overflow-hidden group"
              >
                <span className="relative z-10">Join Room</span>
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
              </motion.button>

              {/* Quick Play (vs AI) */}
              <motion.button
                whileHover={{ scale: 1.015, y: -1 }}
                whileTap={{ scale: 0.985 }}
                onClick={handleQuickPlay}
                disabled={!playerName.trim()}
                className="w-full py-3.5 md:py-4 rounded-xl font-game font-bold text-base glass text-white/70 hover:text-white hover:bg-white/[0.08] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Quick Play vs AI
              </motion.button>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-3"
            >
              <div>
                <label className="block text-[11px] font-bold text-white/40 mb-2 font-game uppercase tracking-wider">
                  Room Code
                </label>
                <input
                  type="text"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="ABCDEF"
                  maxLength={6}
                  className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-white text-center text-2xl font-bold tracking-[0.3em] placeholder-white/15 font-game focus:outline-none focus:border-uno-blue/40 focus:ring-1 focus:ring-uno-blue/20 transition-all uppercase"
                  autoFocus
                />
              </div>

              <motion.button
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                onClick={handleJoin}
                disabled={!playerName.trim() || joinCode.length < 4}
                className="w-full py-3.5 md:py-4 rounded-xl font-game font-bold text-base bg-gradient-to-r from-uno-blue to-uno-green text-white shadow-lg shadow-uno-blue/15 hover:shadow-uno-blue/30 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              >
                Join Game
              </motion.button>

              <button
                onClick={() => { setMode('home'); soundManager.click(); }}
                className="w-full py-2.5 text-white/40 hover:text-white/70 font-game text-sm transition-colors"
              >
                Back
              </button>
            </motion.div>
          )}
        </motion.div>

        {/* Sound toggle */}
        <div className="flex justify-center mt-5">
          <button
            onClick={() => { toggleSound(); soundManager.click(); }}
            className="text-white/25 hover:text-white/50 transition-colors font-game text-xs flex items-center gap-1.5"
          >
            {soundEnabled ? '\uD83D\uDD0A' : '\uD83D\uDD07'} Sound {soundEnabled ? 'On' : 'Off'}
          </button>
        </div>

        {/* Footer */}
        <p className="text-center text-white/[0.12] text-[10px] mt-4 font-game tracking-wider">
          100% Free \u00b7 No Ads \u00b7 No Paywalls
        </p>
      </motion.div>

      {/* Noise texture */}
      <div className="noise-overlay" />
    </div>
  );
}
