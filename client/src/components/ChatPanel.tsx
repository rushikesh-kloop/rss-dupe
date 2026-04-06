import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { socket } from '../socket';
import { useGameStore } from '../store';
import { soundManager } from '../sounds';

export default function ChatPanel() {
  const { chatMessages } = useGameStore();
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const prevCountRef = useRef(chatMessages.length);

  useEffect(() => {
    if (chatMessages.length > prevCountRef.current && !isOpen) {
      setUnreadCount(prev => prev + (chatMessages.length - prevCountRef.current));
    }
    prevCountRef.current = chatMessages.length;
  }, [chatMessages.length, isOpen]);

  useEffect(() => {
    if (isOpen) {
      setUnreadCount(0);
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, chatMessages.length]);

  const handleSend = () => {
    const trimmed = message.trim();
    if (!trimmed) return;
    soundManager.click();
    socket.emit('send_chat', trimmed);
    setMessage('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Toggle button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => { setIsOpen(!isOpen); soundManager.click(); }}
        className="fixed bottom-36 left-3 md:bottom-44 md:left-4 z-30 w-10 h-10 md:w-11 md:h-11 rounded-full glass flex items-center justify-center text-white/50 hover:text-white/80 transition-colors"
      >
        <span className="text-lg">{isOpen ? '\u2715' : '\uD83D\uDCAC'}</span>
        {unreadCount > 0 && !isOpen && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-uno-red text-white text-[10px] font-bold flex items-center justify-center"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </motion.div>
        )}
      </motion.button>

      {/* Chat panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, x: -20, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="fixed left-3 md:left-4 bottom-48 md:bottom-56 z-30 w-64 md:w-72 glass-card rounded-2xl overflow-hidden flex flex-col"
            style={{ maxHeight: '300px' }}
          >
            {/* Header */}
            <div className="px-3 py-2 border-b border-white/5 flex items-center justify-between">
              <span className="font-game font-bold text-xs text-white/50 uppercase tracking-wider">Chat</span>
              <span className="text-[10px] text-white/30 font-game">{chatMessages.length} msgs</span>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1.5 min-h-[100px] max-h-[180px]">
              {chatMessages.length === 0 ? (
                <p className="text-white/20 text-xs font-game text-center py-4">No messages yet</p>
              ) : (
                chatMessages.map((msg, i) => {
                  const isMe = msg.playerId === socket.id;
                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`text-xs ${isMe ? 'text-right' : 'text-left'}`}
                    >
                      <span className="text-white/30 font-game font-bold text-[10px]">
                        {isMe ? 'You' : msg.name}
                      </span>
                      <div className={`mt-0.5 inline-block px-2.5 py-1 rounded-xl max-w-[85%] break-words ${
                        isMe
                          ? 'bg-uno-blue/20 text-white/80 ml-auto'
                          : 'bg-white/5 text-white/70'
                      }`}>
                        <span className="font-game text-xs">{msg.message}</span>
                      </div>
                    </motion.div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-2 border-t border-white/5 flex gap-1.5">
              <input
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a message..."
                maxLength={200}
                className="flex-1 bg-white/5 border border-white/5 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-white/20 font-game focus:outline-none focus:border-white/15 transition-colors"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleSend}
                disabled={!message.trim()}
                className="px-3 py-1.5 rounded-lg bg-uno-blue/30 text-white/70 font-game font-bold text-xs hover:bg-uno-blue/40 transition-colors disabled:opacity-30"
              >
                Send
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
