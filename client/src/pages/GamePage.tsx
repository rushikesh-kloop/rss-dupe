import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { socket } from '../socket';
import { useGameStore } from '../store';
import { soundManager } from '../sounds';
import type { CardColor, Card } from '@shared/types';
import PlayerHand from '../components/PlayerHand';
import OpponentHand from '../components/OpponentHand';
import DiscardPile from '../components/DiscardPile';
import DrawPile from '../components/DrawPile';
import ColorPicker from '../components/ColorPicker';
import GameHeader from '../components/GameHeader';
import WinOverlay from '../components/WinOverlay';
import UnoButton from '../components/UnoButton';

const OPPONENT_POSITIONS = ['top', 'top-left', 'top-right', 'left', 'right'] as const;

export default function GamePage() {
  const navigate = useNavigate();
  const {
    gameState, showColorPicker, setShowColorPicker,
    pendingCardId, setPendingCardId
  } = useGameStore();
  const prevTurnRef = useRef<number>(-1);

  useEffect(() => {
    if (!gameState) {
      navigate('/');
    }
  }, [gameState, navigate]);

  // Sound on turn change
  useEffect(() => {
    if (!gameState) return;
    if (prevTurnRef.current !== gameState.currentPlayerIndex) {
      const isMyTurn = gameState.players[gameState.currentPlayerIndex]?.id === socket.id;
      if (isMyTurn && prevTurnRef.current !== -1) {
        soundManager.yourTurn();
      }
      prevTurnRef.current = gameState.currentPlayerIndex;
    }
  }, [gameState?.currentPlayerIndex]);

  if (!gameState) return null;

  const myPlayer = gameState.players.find(p => p.id === socket.id);
  const opponents = gameState.players.filter(p => p.id !== socket.id);
  const isMyTurn = gameState.players[gameState.currentPlayerIndex]?.id === socket.id;
  const topCard = gameState.discardPile.length > 0
    ? gameState.discardPile[gameState.discardPile.length - 1]
    : null;

  const handlePlayCard = (cardId: string) => {
    if (!myPlayer) return;
    const card = myPlayer.cards.find(c => c.id === cardId);
    if (!card) return;

    if (card.type === 'wild') {
      setPendingCardId(cardId);
      setShowColorPicker(true);
      return;
    }

    soundManager.playCard();
    socket.emit('play_card', { cardId });
  };

  const handleColorSelect = (color: CardColor) => {
    if (pendingCardId) {
      soundManager.playCard();
      socket.emit('play_card', { cardId: pendingCardId, chosenColor: color });
    }
    setShowColorPicker(false);
    setPendingCardId(null);
  };

  const handleDraw = () => {
    soundManager.drawCard();
    socket.emit('draw_card');
  };

  // Determine opponent positions
  const getOpponentPosition = (index: number, total: number) => {
    if (total === 1) return 'top' as const;
    if (total === 2) return (['top-left', 'top-right'] as const)[index];
    if (total === 3) return (['left', 'top', 'right'] as const)[index];
    if (total <= 5) return OPPONENT_POSITIONS[index % OPPONENT_POSITIONS.length];
    return OPPONENT_POSITIONS[index % OPPONENT_POSITIONS.length];
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-uno-darker">
      {/* Game table background */}
      <div className="absolute inset-0">
        <div className="absolute inset-[5%] rounded-[50%] bg-gradient-radial from-emerald-900/20 via-emerald-950/10 to-transparent" />
      </div>

      <GameHeader gameState={gameState} />

      {/* Opponents */}
      {opponents.map((opponent, i) => (
        <OpponentHand
          key={opponent.id}
          player={opponent}
          isCurrentTurn={gameState.players[gameState.currentPlayerIndex]?.id === opponent.id}
          position={getOpponentPosition(i, opponents.length)}
        />
      ))}

      {/* Center area: Draw pile + Discard pile */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-6 md:gap-10">
        <DrawPile
          cardsRemaining={gameState.drawPile.length}
          canDraw={isMyTurn && gameState.phase === 'playing'}
          drawStack={gameState.drawStack}
          onDraw={handleDraw}
        />
        <DiscardPile topCard={topCard} currentColor={gameState.currentColor} />
      </div>

      {/* Turn indicator ring */}
      {isMyTurn && (
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-48 md:w-96 md:h-56 rounded-[50%] border-2 border-uno-yellow/30 pointer-events-none"
          animate={{ scale: [1, 1.03, 1], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}

      {/* Last action indicator */}
      {gameState.lastAction && gameState.lastAction.type === 'play_card' && (
        <motion.div
          key={JSON.stringify(gameState.lastAction)}
          initial={{ opacity: 1, y: 0 }}
          animate={{ opacity: 0, y: -30 }}
          transition={{ duration: 1.5, delay: 0.5 }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-[150%] z-20 text-center"
        >
          {gameState.lastAction.card.type === 'action' && (
            <span className="font-display font-bold text-2xl text-white text-glow">
              {gameState.lastAction.card.value === 'skip' ? 'SKIP!' :
               gameState.lastAction.card.value === 'reverse' ? 'REVERSE!' :
               gameState.lastAction.card.value === 'draw2' ? 'DRAW 2!' : ''}
            </span>
          )}
          {gameState.lastAction.card.type === 'wild' && gameState.lastAction.card.value === 'wild4' && (
            <span className="font-display font-bold text-2xl text-white text-glow">DRAW 4!</span>
          )}
        </motion.div>
      )}

      {/* Player hand */}
      {myPlayer && (
        <div className="absolute bottom-0 left-0 right-0 z-20">
          {/* Player info bar */}
          <div className="flex justify-center mb-1">
            <motion.div
              className={`flex items-center gap-2 px-4 py-1.5 rounded-xl ${
                isMyTurn ? 'bg-uno-yellow/20 border border-uno-yellow/40' : 'glass'
              }`}
            >
              <span className="text-lg">{myPlayer.avatar}</span>
              <span className="font-game font-bold text-sm text-white">{myPlayer.name}</span>
              <span className="text-white/40 font-game text-xs">
                {myPlayer.cards.length} cards
              </span>
              {myPlayer.saidUno && (
                <span className="text-uno-red font-game font-bold text-xs animate-pulse">UNO!</span>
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

      {/* Color picker modal */}
      <ColorPicker show={showColorPicker} onSelect={handleColorSelect} />

      {/* Win overlay */}
      <WinOverlay gameState={gameState} />
    </div>
  );
}
