import { motion } from 'framer-motion';
import type { Card, GameState } from '@shared/types';
import UnoCard from './UnoCard';
import { canPlayCard } from '@shared/gameEngine';
import { socket } from '../socket';

interface PlayerHandProps {
  cards: Card[];
  gameState: GameState;
  isMyTurn: boolean;
  onPlayCard: (cardId: string) => void;
}

export default function PlayerHand({ cards, gameState, isMyTurn, onPlayCard }: PlayerHandProps) {
  // Sort cards by color then value
  const sortedCards = [...cards].sort((a, b) => {
    const colorOrder = { red: 0, yellow: 1, green: 2, blue: 3, wild: 4 };
    const colorDiff = colorOrder[a.color] - colorOrder[b.color];
    if (colorDiff !== 0) return colorDiff;
    return String(a.value).localeCompare(String(b.value));
  });

  const maxSpread = Math.min(sortedCards.length * 70, 800);
  const cardWidth = Math.max(40, maxSpread / sortedCards.length);

  return (
    <div className="relative flex justify-center items-end py-2 px-4">
      <div
        className="relative flex justify-center"
        style={{ width: `${Math.min(sortedCards.length * cardWidth + 40, 900)}px` }}
      >
        {sortedCards.map((card, index) => {
          const isCardPlayable = isMyTurn && canPlayCard(card, gameState);
          const totalCards = sortedCards.length;
          const centerIndex = (totalCards - 1) / 2;
          const offset = index - centerIndex;
          const rotation = offset * Math.max(1, 15 / totalCards);
          const yOffset = Math.abs(offset) * Math.max(1, 8 / totalCards) * Math.abs(offset);

          return (
            <motion.div
              key={card.id}
              style={{
                position: 'relative',
                marginLeft: index === 0 ? 0 : `-${Math.max(20, 50 - totalCards * 2)}px`,
                zIndex: index,
                rotate: `${rotation}deg`,
                y: yOffset,
              }}
              whileHover={{ zIndex: 50 }}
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
      </div>
    </div>
  );
}
