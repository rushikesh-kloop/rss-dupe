// ============================================================
// UNO Gaming Platform - Game Engine (Full Rule Enforcement)
// ============================================================

import {
  Card, CardColor, NumberCard, ActionCard, WildCard,
  NumberValue, Player, GameState, GameDirection,
  GameSettings, GameAction
} from './types';
// Simple UUID generator (crypto-based when available, fallback otherwise)
function uuidv4(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

// Default game settings
export const DEFAULT_SETTINGS: GameSettings = {
  maxPlayers: 10,
  drawStackRule: true,
  forcePlay: true,
  sevenSwap: false,
  jumpIn: false,
  turnTimeLimit: 30,
};

// Create a standard UNO deck (108 cards)
export function createDeck(): Card[] {
  const deck: Card[] = [];
  const colors: CardColor[] = ['red', 'yellow', 'green', 'blue'];

  for (const color of colors) {
    // One 0 per color
    deck.push({ type: 'number', color, value: 0 as NumberValue, id: uuidv4() });

    // Two of each 1-9 per color
    for (let v = 1; v <= 9; v++) {
      deck.push({ type: 'number', color, value: v as NumberValue, id: uuidv4() });
      deck.push({ type: 'number', color, value: v as NumberValue, id: uuidv4() });
    }

    // Two skip, reverse, draw2 per color
    for (let i = 0; i < 2; i++) {
      deck.push({ type: 'action', color, value: 'skip', id: uuidv4() });
      deck.push({ type: 'action', color, value: 'reverse', id: uuidv4() });
      deck.push({ type: 'action', color, value: 'draw2', id: uuidv4() });
    }
  }

  // Four wild and four wild draw four
  for (let i = 0; i < 4; i++) {
    deck.push({ type: 'wild', color: 'wild', value: 'wild', id: uuidv4() });
    deck.push({ type: 'wild', color: 'wild', value: 'wild4', id: uuidv4() });
  }

  return deck;
}

// Fisher-Yates shuffle
export function shuffleDeck(deck: Card[]): Card[] {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

// Deal cards to players
export function dealCards(state: GameState, cardsPerPlayer: number = 7): GameState {
  const newState = { ...state };
  for (const player of newState.players) {
    player.cards = newState.drawPile.splice(0, cardsPerPlayer);
  }
  return newState;
}

// Initialize a new game
export function initializeGame(
  roomCode: string,
  players: Player[],
  settings: GameSettings = DEFAULT_SETTINGS
): GameState {
  let deck = shuffleDeck(createDeck());

  const state: GameState = {
    id: uuidv4(),
    roomCode,
    players: players.map(p => ({ ...p, cards: [], saidUno: false })),
    currentPlayerIndex: 0,
    direction: 'clockwise',
    drawPile: deck,
    discardPile: [],
    phase: 'playing',
    currentColor: 'red',
    winner: null,
    turnTimer: settings.turnTimeLimit,
    drawStack: 0,
    lastAction: null,
    settings,
  };

  // Deal 7 cards to each player
  const dealt = dealCards(state);

  // Flip first card for discard pile (must be a number card)
  let firstCard: Card | undefined;
  while (dealt.drawPile.length > 0) {
    const card = dealt.drawPile.shift()!;
    if (card.type === 'number') {
      firstCard = card;
      break;
    }
    dealt.drawPile.push(card);
  }

  if (firstCard) {
    dealt.discardPile.push(firstCard);
    dealt.currentColor = (firstCard as NumberCard).color;
  }

  return dealt;
}

// Get the top card of the discard pile
export function getTopCard(state: GameState): Card | null {
  return state.discardPile.length > 0
    ? state.discardPile[state.discardPile.length - 1]
    : null;
}

// Check if a card can be played
export function canPlayCard(card: Card, state: GameState): boolean {
  const topCard = getTopCard(state);
  if (!topCard) return true;

  // If there's a draw stack, only draw2/wild4 can be played (stacking rule)
  if (state.drawStack > 0 && state.settings.drawStackRule) {
    if (card.type === 'action' && card.value === 'draw2' && state.drawStack > 0) {
      return topCard.type === 'action' && topCard.value === 'draw2' ||
             (topCard.type === 'wild' && topCard.value === 'wild4');
    }
    if (card.type === 'wild' && card.value === 'wild4') {
      return true;
    }
    return false;
  }

  // Wild cards can always be played
  if (card.type === 'wild') return true;

  // Match by color
  if (card.color === state.currentColor) return true;

  // Match by value/number
  if (card.type === 'number' && topCard.type === 'number' && card.value === topCard.value) return true;
  if (card.type === 'action' && topCard.type === 'action' && card.value === topCard.value) return true;

  return false;
}

// Get all playable cards for a player
export function getPlayableCards(player: Player, state: GameState): Card[] {
  return player.cards.filter(card => canPlayCard(card, state));
}

// Get next player index
export function getNextPlayerIndex(state: GameState, skip: number = 1): number {
  const numPlayers = state.players.length;
  const delta = state.direction === 'clockwise' ? skip : -skip;
  return ((state.currentPlayerIndex + delta) % numPlayers + numPlayers) % numPlayers;
}

// Recycle discard pile into draw pile when empty
function recycleDiscardPile(state: GameState): void {
  if (state.drawPile.length === 0 && state.discardPile.length > 1) {
    const topCard = state.discardPile.pop()!;
    state.drawPile = shuffleDeck(state.discardPile);
    state.discardPile = [topCard];
  }
}

// Draw cards from the pile
export function drawCards(state: GameState, count: number): Card[] {
  const drawn: Card[] = [];
  for (let i = 0; i < count; i++) {
    recycleDiscardPile(state);
    if (state.drawPile.length > 0) {
      drawn.push(state.drawPile.shift()!);
    }
  }
  return drawn;
}

// Play a card and return updated state
export function playCard(
  state: GameState,
  playerId: string,
  cardId: string,
  chosenColor?: CardColor
): { state: GameState; action: GameAction } | { error: string } {
  const playerIndex = state.players.findIndex(p => p.id === playerId);
  if (playerIndex === -1) return { error: 'Player not found' };
  if (playerIndex !== state.currentPlayerIndex) return { error: 'Not your turn' };
  if (state.phase !== 'playing') return { error: 'Game is not in playing phase' };

  const player = state.players[playerIndex];
  const cardIndex = player.cards.findIndex(c => c.id === cardId);
  if (cardIndex === -1) return { error: 'Card not in hand' };

  const card = player.cards[cardIndex];
  if (!canPlayCard(card, state)) return { error: 'Cannot play this card' };

  // Remove card from hand
  player.cards.splice(cardIndex, 1);

  // Handle wild color choice
  if (card.type === 'wild') {
    if (!chosenColor) return { error: 'Must choose a color for wild card' };
    (card as WildCard).chosenColor = chosenColor;
    state.currentColor = chosenColor;
  } else {
    state.currentColor = card.color as CardColor;
  }

  // Add to discard pile
  state.discardPile.push(card);

  // Reset UNO call
  player.saidUno = false;

  const action: GameAction = {
    type: 'play_card',
    playerId,
    card,
    chosenColor,
  };

  state.lastAction = action;

  // Handle special cards
  switch (card.type) {
    case 'action':
      switch (card.value) {
        case 'skip':
          state.currentPlayerIndex = getNextPlayerIndex(state, 2);
          break;
        case 'reverse':
          if (state.players.length === 2) {
            // In 2-player, reverse acts like skip
            state.currentPlayerIndex = getNextPlayerIndex(state, 2);
          } else {
            state.direction = state.direction === 'clockwise' ? 'counterclockwise' : 'clockwise';
            state.currentPlayerIndex = getNextPlayerIndex(state);
          }
          break;
        case 'draw2':
          state.drawStack += 2;
          // If stacking is off, force next player to draw immediately
          if (!state.settings.drawStackRule) {
            const nextIdx = getNextPlayerIndex(state);
            const nextPlayer = state.players[nextIdx];
            const drawn = drawCards(state, 2);
            nextPlayer.cards.push(...drawn);
            state.drawStack = 0;
            state.currentPlayerIndex = getNextPlayerIndex(state, 2);
          } else {
            state.currentPlayerIndex = getNextPlayerIndex(state);
          }
          break;
      }
      break;

    case 'wild':
      if (card.value === 'wild4') {
        state.drawStack += 4;
        if (!state.settings.drawStackRule) {
          const nextIdx = getNextPlayerIndex(state);
          const nextPlayer = state.players[nextIdx];
          const drawn = drawCards(state, 4);
          nextPlayer.cards.push(...drawn);
          state.drawStack = 0;
          state.currentPlayerIndex = getNextPlayerIndex(state, 2);
        } else {
          state.currentPlayerIndex = getNextPlayerIndex(state);
        }
      } else {
        state.currentPlayerIndex = getNextPlayerIndex(state);
      }
      break;

    default:
      state.currentPlayerIndex = getNextPlayerIndex(state);
      break;
  }

  // Check for win
  if (player.cards.length === 0) {
    state.phase = 'finished';
    state.winner = playerId;
    // Calculate scores
    for (const p of state.players) {
      if (p.id !== playerId) {
        let score = 0;
        for (const c of p.cards) {
          score += getCardPoints(c);
        }
        player.score += score;
      }
    }
  }

  return { state, action };
}

// Handle drawing a card
export function handleDrawCard(
  state: GameState,
  playerId: string
): { state: GameState; action: GameAction; drawnCards: Card[] } | { error: string } {
  const playerIndex = state.players.findIndex(p => p.id === playerId);
  if (playerIndex === -1) return { error: 'Player not found' };
  if (playerIndex !== state.currentPlayerIndex) return { error: 'Not your turn' };

  const player = state.players[playerIndex];

  let count = 1;
  if (state.drawStack > 0) {
    count = state.drawStack;
    state.drawStack = 0;
  }

  const drawn = drawCards(state, count);
  player.cards.push(...drawn);

  const action: GameAction = {
    type: 'draw_card',
    playerId,
    cardsDrawn: count,
  };
  state.lastAction = action;

  // If force play is off or drew multiple, move to next player
  if (!state.settings.forcePlay || count > 1) {
    state.currentPlayerIndex = getNextPlayerIndex(state);
  } else {
    // If force play is on and drew 1, check if it can be played
    const drawnCard = drawn[0];
    if (drawnCard && !canPlayCard(drawnCard, state)) {
      state.currentPlayerIndex = getNextPlayerIndex(state);
    }
    // Otherwise, player can play the drawn card (stay on their turn)
  }

  return { state, action, drawnCards: drawn };
}

// Get point value of a card
export function getCardPoints(card: Card): number {
  switch (card.type) {
    case 'number':
      return card.value;
    case 'action':
      return 20;
    case 'wild':
      return 50;
    default:
      return 0;
  }
}

// Get display text for a card
export function getCardDisplay(card: Card): string {
  switch (card.type) {
    case 'number':
      return String(card.value);
    case 'action':
      switch (card.value) {
        case 'skip': return '⊘';
        case 'reverse': return '⟲';
        case 'draw2': return '+2';
      }
      break;
    case 'wild':
      return card.value === 'wild' ? 'W' : '+4';
  }
  return '';
}

// Sanitize game state for a specific player (hide other players' cards)
export function sanitizeStateForPlayer(state: GameState, playerId: string): GameState {
  return {
    ...state,
    players: state.players.map(p => ({
      ...p,
      cards: p.id === playerId ? p.cards : p.cards.map(() => ({
        type: 'number' as const,
        color: 'red' as const,
        value: 0 as NumberValue,
        id: 'hidden',
      })),
    })),
    drawPile: [], // Don't reveal draw pile
  };
}
