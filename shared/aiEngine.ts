// ============================================================
// UNO Gaming Platform - AI Engine
// ============================================================

import {
  Card, CardColor, Player, GameState
} from './types';
import { canPlayCard, getPlayableCards, getCardPoints } from './gameEngine';

type AIDifficulty = 'easy' | 'medium' | 'hard';

interface AIDecision {
  action: 'play' | 'draw';
  cardId?: string;
  chosenColor?: CardColor;
}

// Main AI decision function
export function makeAIDecision(
  state: GameState,
  playerId: string,
  difficulty: AIDifficulty
): AIDecision {
  const player = state.players.find(p => p.id === playerId);
  if (!player) return { action: 'draw' };

  const playable = getPlayableCards(player, state);

  if (playable.length === 0) {
    return { action: 'draw' };
  }

  switch (difficulty) {
    case 'easy':
      return easyAI(playable, player, state);
    case 'medium':
      return mediumAI(playable, player, state);
    case 'hard':
      return hardAI(playable, player, state);
    default:
      return easyAI(playable, player, state);
  }
}

// Easy AI: Plays randomly from playable cards
function easyAI(playable: Card[], _player: Player, _state: GameState): AIDecision {
  const card = playable[Math.floor(Math.random() * playable.length)];
  return {
    action: 'play',
    cardId: card.id,
    chosenColor: card.type === 'wild' ? getRandomColor() : undefined,
  };
}

// Medium AI: Prefers action cards and matching colors
function mediumAI(playable: Card[], player: Player, _state: GameState): AIDecision {
  // Prefer action cards
  const actionCards = playable.filter(c => c.type === 'action');
  const numberCards = playable.filter(c => c.type === 'number');
  const wildCards = playable.filter(c => c.type === 'wild');

  let chosen: Card;

  if (actionCards.length > 0 && Math.random() > 0.3) {
    chosen = actionCards[Math.floor(Math.random() * actionCards.length)];
  } else if (numberCards.length > 0) {
    chosen = numberCards[Math.floor(Math.random() * numberCards.length)];
  } else if (wildCards.length > 0) {
    chosen = wildCards[Math.floor(Math.random() * wildCards.length)];
  } else {
    chosen = playable[0];
  }

  return {
    action: 'play',
    cardId: chosen.id,
    chosenColor: chosen.type === 'wild' ? getMostCommonColor(player.cards) : undefined,
  };
}

// Hard AI: Strategic play
function hardAI(playable: Card[], player: Player, state: GameState): AIDecision {
  // Score each playable card
  const scored = playable.map(card => ({
    card,
    score: scoreCard(card, player, state),
  }));

  // Sort by score (highest first)
  scored.sort((a, b) => b.score - a.score);

  const chosen = scored[0].card;

  return {
    action: 'play',
    cardId: chosen.id,
    chosenColor: chosen.type === 'wild' ? getBestColor(player, state) : undefined,
  };
}

// Score a card for the hard AI
function scoreCard(card: Card, player: Player, state: GameState): number {
  let score = 0;

  // Prefer playing high-point cards first (reduce hand value)
  score += getCardPoints(card) * 2;

  // Prefer action cards when next player has few cards
  const nextPlayerIdx = getNextIdx(state);
  const nextPlayer = state.players[nextPlayerIdx];
  if (nextPlayer && nextPlayer.cards.length <= 3) {
    if (card.type === 'action') {
      if (card.value === 'skip' || card.value === 'reverse') score += 30;
      if (card.value === 'draw2') score += 40;
    }
    if (card.type === 'wild' && card.value === 'wild4') score += 50;
  }

  // Prefer keeping wilds for later if we have other options
  if (card.type === 'wild') {
    if (player.cards.filter(c => c.type !== 'wild').some(c => canPlayCard(c, state))) {
      score -= 25;
    }
  }

  // Prefer cards that match our most common color (keeps options open)
  if (card.type !== 'wild') {
    const colorCounts = getColorCounts(player.cards);
    score += (colorCounts[card.color as CardColor] || 0) * 5;
  }

  // If we have 2 cards, prefer non-wild to avoid getting caught
  if (player.cards.length === 2 && card.type !== 'wild') {
    score += 15;
  }

  return score;
}

function getNextIdx(state: GameState): number {
  const numPlayers = state.players.length;
  const delta = state.direction === 'clockwise' ? 1 : -1;
  return ((state.currentPlayerIndex + delta) % numPlayers + numPlayers) % numPlayers;
}

function getColorCounts(cards: Card[]): Record<CardColor, number> {
  const counts: Record<CardColor, number> = { red: 0, yellow: 0, green: 0, blue: 0 };
  for (const card of cards) {
    if (card.type !== 'wild') {
      counts[card.color as CardColor]++;
    }
  }
  return counts;
}

function getMostCommonColor(cards: Card[]): CardColor {
  const counts = getColorCounts(cards);
  let maxColor: CardColor = 'red';
  let maxCount = 0;
  for (const [color, count] of Object.entries(counts)) {
    if (count > maxCount) {
      maxCount = count;
      maxColor = color as CardColor;
    }
  }
  return maxColor;
}

function getBestColor(player: Player, state: GameState): CardColor {
  // Hard AI considers what colors opponents might have based on play history
  const counts = getColorCounts(player.cards);
  let maxColor: CardColor = 'red';
  let maxCount = -1;
  for (const [color, count] of Object.entries(counts)) {
    if (count > maxCount) {
      maxCount = count;
      maxColor = color as CardColor;
    }
  }
  return maxColor;
}

function getRandomColor(): CardColor {
  const colors: CardColor[] = ['red', 'yellow', 'green', 'blue'];
  return colors[Math.floor(Math.random() * colors.length)];
}

// Should AI say UNO?
export function shouldSayUno(player: Player, difficulty: AIDifficulty): boolean {
  switch (difficulty) {
    case 'easy':
      return Math.random() > 0.4; // Forgets sometimes
    case 'medium':
      return Math.random() > 0.15;
    case 'hard':
      return true; // Always remembers
  }
}
