import { useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { socket } from '../socket';
import { useGameStore } from '../store';
import { soundManager } from '../sounds';
import type { CardColor } from '@shared/types';
import PlayerHand from '../components/PlayerHand';
import OpponentHand from '../components/OpponentHand';
import DiscardPile from '../components/DiscardPile';
import DrawPile from '../components/DrawPile';
import ColorPicker from '../components/ColorPicker';
import GameHeader from '../components/GameHeader';
import WinOverlay from '../components/WinOverlay';
import UnoButton from '../components/UnoButton';
import ChatPanel from '../components/ChatPanel';

const OPPONENT_POSITIONS = ['top', 'top-left', 'top-right', 'left', 'right'] as const;

export default function GamePage() {
  const navigate = useNavigate();
  const {
    gameState, showColorPicker, setShowColorPicker,
    pendingCardId, setPendingCardId
  } = useGameStore();
  const prevTurnRef = useRef<number>(-1);
  const prevActionRef = useRef<string | null>(null);

  useEffect(() => {
    if (!gameState) {
      navigate('/');
    }
  }, [gameState, navigate]);

  // Sound on turn change + special card sounds
  useEffect(() => {
    if (!gameState) return;
    if (prevTurnRef.current !== gameState.currentPlayerIndex) {
      const isMyTurn = gameState.players[gameState.currentPlayerIndex]?.id === socket.id;
      if (isMyTurn && prevTurnRef.current !== -1) {
        soundManager.yourTurn();
      }
      prevTurnRef.current = gameState.currentPlayerIndex;
    }

    // Play special card sounds
    if (gameState.lastAction && gameState.lastAction.type === 'play_card') {
      const actionKey = `${gameState.lastAction.playerId}-${gameState.lastAction.card.id}`;
      if (actionKey !== prevActionRef.current) {
        prevActionRef.current = actionKey;
        const card = gameState.lastAction.card;
        if (card.type === 'action') {
          if (card.value === 'skip') soundManager.skip();
          else if (card.value === 'reverse') soundManager.reverse();
          else if (card.value === 'draw2') soundManager.playCard();
        } else if (card.type === 'wild' && card.value === 'wild4') {
          soundManager.playCard();
        } else {
          soundManager.playCard();
        }
      }
    }
  }, [gameState?.currentPlayerIndex, gameState?.lastAction]);

  const handlePlayCard = useCallback((cardId: string) => {
    if (!gameState) return;
    const myPlayer = gameState.players.find(p => p.id === socket.id);
    if (!myPlayer) return;
    const card = myPlayer.cards.find(c => c.id === cardId);
    if (!card) return;

    if (card.type === 'wild') {
      setPendingCardId(cardId);
      setShowColorPicker(true);
      return;
    }

    socket.emit('play_card', { cardId });
  }, [gameState, setPendingCardId, setShowColorPicker]);

  const handleColorSelect = useCallback((color: CardColor) => {
    if (pendingCardId) {
      soundManager.playCard();
      socket.emit('play_card', { cardId: pendingCardId, chosenColor: color });
    }
    setShowColorPicker(false);
    setPendingCardId(null);
  }, [pendingCardId, setShowColorPicker, setPendingCardId]);

  const handleDraw = useCallback(() => {
    soundManager.drawCard();
    socket.emit('draw_card');
  }, []);

  const handleChallengeUno = useCallback((targetId: string) => {
    soundManager.click();
    socket.emit('challenge_uno', targetId);
  }, []);

  if (!gameState) return null;

  const myPlayer = gameState.players.find(p => p.id === socket.id);
  const opponents = gameState.players.filter(p => p.id !== socket.id);
  const isMyTurn = gameState.players[gameState.currentPlayerIndex]?.id === socket.id;
  const topCard = gameState.discardPile.length > 0
    ? gameState.discardPile[gameState.discardPile.length - 1]
    : null;

  // Determine opponent positions
  const getOpponentPosition = (index: number, total: number) => {
    if (total === 1) return 'top' as const;
    if (total === 2) return (['top-left', 'top-right'] as const)[index];
    if (total === 3) return (['left', 'top', 'right'] as const)[index];
    if (total <= 5) return OPPONENT_POSITIONS[index % OPPONENT_POSITIONS.length];
    return OPPONENT_POSITIONS[index % OPPONENT_POSITIONS.length];
  };

  return (
    <div className="relative w-full h-screen overflow-hidden game-table">
      {/* Subtle table felt glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-[8%] rounded-[50%] bg-gradient-radial from-emerald-900/15 via-transparent to-transparent opacity-60" />
      </div>

      {/* Game header with turn timer */}
      <GameHeader gameState={gameState} />

      {/* Opponents */}
      {opponents.map((opponent, i) => (
        <OpponentHand
          key={opponent.id}
          player={opponent}
          isCurrentTurn={gameState.players[gameState.currentPlayerIndex]?.id === opponent.id}
          position={getOpponentPosition(i, opponents.length)}
          onChallenge={
            opponent.cards.length === 1 && !opponent.saidUno
              ? () => handleChallengeUno(opponent.id)
              : undefined
          }
        />
      ))}

      {/* Center area: Draw pile + Discard pile */}
      <div className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-5 md:gap-8">
        <DrawPile
          cardsRemaining={gameState.drawPile.length}
          canDraw={isMyTurn && gameState.phase === 'playing'}
          drawStack={gameState.drawStack}
          onDraw={handleDraw}
        />
        <DiscardPile topCard={topCard} currentColor={gameState.currentColor} />
      </div>

      {/* Turn indicator ring */}
      {isMyTurn && gameState.phase === 'playing' && (
        <motion.div
          className="absolute top-[42%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-44 md:w-96 md:h-56 rounded-[50%] pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{
            opacity: [0.15, 0.35, 0.15],
            scale: [1, 1.02, 1],
            borderColor: ['rgba(255,170,0,0.2)', 'rgba(255,170,0,0.5)', 'rgba(255,170,0,0.2)'],
          }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{ border: '2px solid rgba(255,170,0,0.3)' }}
        />
      )}

      {/* Last action indicator */}
      <AnimatePresence>
        {gameState.lastAction && gameState.lastAction.type === 'play_card' && (
          <motion.div
            key={gameState.lastAction.card.id}
            initial={{ opacity: 1, y: 0, scale: 1 }}
            animate={{ opacity: 0, y: -40, scale: 1.1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.8, delay: 0.3 }}
            className="absolute top-[28%] left-1/2 -translate-x-1/2 z-20 text-center pointer-events-none"
          >
            {gameState.lastAction.card.type === 'action' && (
              <span className="font-display font-bold text-xl md:text-2xl text-white text-glow-strong">
                {gameState.lastAction.card.value === 'skip' ? 'SKIP!' :
                 gameState.lastAction.card.value === 'reverse' ? 'REVERSE!' :
                 gameState.lastAction.card.value === 'draw2' ? 'DRAW 2!' : ''}
              </span>
            )}
            {gameState.lastAction.card.type === 'wild' && gameState.lastAction.card.value === 'wild4' && (
              <span className="font-display font-bold text-xl md:text-2xl text-white text-glow-strong">
                WILD +4!
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Player hand */}
      {myPlayer && (
        <div className="absolute bottom-0 left-0 right-0 z-20">
          {/* Player info bar */}
          <div className="flex justify-center mb-0.5 md:mb-1">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex items-center gap-2 px-3 py-1 md:px-4 md:py-1.5 rounded-xl transition-all ${
                isMyTurn
                  ? 'bg-uno-yellow/15 border border-uno-yellow/30 shadow-md shadow-uno-yellow/10'
                  : 'glass'
              }`}
            >
              <span className="text-base md:text-lg">{myPlayer.avatar}</span>
              <span className="font-game font-bold text-xs md:text-sm text-white">{myPlayer.name}</span>
              <span className="text-white/30 font-game text-[10px] md:text-xs">
                {myPlayer.cards.length} cards
              </span>
              {myPlayer.saidUno && (
                <motion.span
                  className="text-uno-red font-game font-bold text-[10px]"
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 0.6, repeat: Infinity }}
                >
                  UNO!
                </motion.span>
              )}
            </motion.div>
          </div>

          <PlayerHand
            cards={myPlayer.cards}
            gameState={gameState}
            isMyTurn={isMyTurn}
            onPlayCard={handlePlayCard}
          />
        </div>
      )}

      {/* UNO button */}
      <UnoButton gameState={gameState} />

      {/* Chat panel */}
      <ChatPanel />

      {/* Color picker modal */}
      <ColorPicker show={showColorPicker} onSelect={handleColorSelect} />

      {/* Win overlay */}
      <WinOverlay gameState={gameState} />

      {/* Noise texture */}
      <div className="noise-overlay" />
    </div>
  );
}
