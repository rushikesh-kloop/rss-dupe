import { motion } from 'framer-motion';
import type { Card, GameState } from '@shared/types';
import UnoCard from './UnoCard';
import { canPlayCard } from '@shared/gameEngine';

interface PlayerHandProps {
  cards: Card[];
  gameState: GameState;
  isMyTurn: boolean;
  onPlayCard: (cardId: string) => void;
}

export default function PlayerHand({ cards, gameState, isMyTurn, onPlayCard }: PlayerHandProps) {
  // Sort cards by color then value for better organization
  const sortedCards = [...cards].sort((a, b) => {
    const colorOrder: Record<string, number> = { red: 0, yellow: 1, green: 2, blue: 3, wild: 4 };
    const colorDiff = (colorOrder[a.color] ?? 5) - (colorOrder[b.color] ?? 5);
    if (colorDiff !== 0) return colorDiff;
    return String(a.value).localeCompare(String(b.value));
  });

  const totalCards = sortedCards.length;

  // Dynamic overlap based on card count
  const getOverlap = () => {
    if (totalCards <= 5) return 24;
    if (totalCards <= 8) return 30;
    if (totalCards <= 12) return 38;
    if (totalCards <= 16) return 44;
    return 50;
  };

  const overlap = getOverlap();

  // Dynamic rotation for fan effect
  const getRotation = (index: number) => {
    const centerIndex = (totalCards - 1) / 2;
    const offset = index - centerIndex;
    const maxRotation = Math.min(totalCards * 1.2, 18);
    return offset * (maxRotation / Math.max(totalCards - 1, 1));
  };

  // Y offset for arc
  const getYOffset = (index: number) => {
    const centerIndex = (totalCards - 1) / 2;
    const offset = Math.abs(index - centerIndex);
    const maxOffset = Math.min(totalCards * 0.8, 12);
    return offset * offset * (maxOffset / Math.max((totalCards / 2) * (totalCards / 2), 1));
  };

  return (
    <div className="relative flex justify-center items-end pb-2 pt-1 px-2 md:px-4">
      <motion.div
        className="relative flex justify-center items-end"
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 25, delay: 0.3 }}
      >
        {sortedCards.map((card, index) => {
          const isCardPlayable = isMyTurn && canPlayCard(card, gameState);
          const rotation = getRotation(index);
          const yOffset = getYOffset(index);

          return (
            <motion.div
              key={card.id}
              className="relative"
              style={{
                marginLeft: index === 0 ? 0 : `-${overlap}px`,
                zIndex: index,
                transformOrigin: 'bottom center',
              }}
              animate={{
                rotate: rotation,
                y: yOffset,
              }}
              whileHover={{ zIndex: 100 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            >
              <UnoCard
                card={card}
                isPlayable={isCardPlayable}
                onClick={() => isCardPlayable && onPlayCard(card.id)}
                disabled={!isMyTurn}
                index={index}
                total={totalCards}
              />
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
