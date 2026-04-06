// ============================================================
// UNO Gaming Platform - Shared Types
// ============================================================

export type CardColor = 'red' | 'yellow' | 'green' | 'blue';
export type WildColor = CardColor | 'wild';

export type NumberValue = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export type ActionValue = 'skip' | 'reverse' | 'draw2';
export type WildValue = 'wild' | 'wild4';

export interface NumberCard {
  type: 'number';
  color: CardColor;
  value: NumberValue;
  id: string;
}

export interface ActionCard {
  type: 'action';
  color: CardColor;
  value: ActionValue;
  id: string;
}

export interface WildCard {
  type: 'wild';
  color: 'wild';
  value: WildValue;
  chosenColor?: CardColor;
  id: string;
}

export type Card = NumberCard | ActionCard | WildCard;

export interface Player {
  id: string;
  name: string;
  avatar: string;
  cards: Card[];
  isAI: boolean;
  aiDifficulty?: 'easy' | 'medium' | 'hard';
  score: number;
  isConnected: boolean;
  saidUno: boolean;
}

export type GameDirection = 'clockwise' | 'counterclockwise';

export type GamePhase = 'waiting' | 'playing' | 'choosing_color' | 'finished';

export interface GameState {
  id: string;
  roomCode: string;
  players: Player[];
  currentPlayerIndex: number;
  direction: GameDirection;
  drawPile: Card[];
  discardPile: Card[];
  phase: GamePhase;
  currentColor: CardColor;
  winner: string | null;
  turnTimer: number;
  drawStack: number;
  lastAction: GameAction | null;
  settings: GameSettings;
}

export interface GameSettings {
  maxPlayers: number;
  drawStackRule: boolean;
  forcePlay: boolean;
  sevenSwap: boolean;
  jumpIn: boolean;
  turnTimeLimit: number;
}

export interface Room {
  code: string;
  hostId: string;
  gameState: GameState | null;
  players: RoomPlayer[];
  settings: GameSettings;
  createdAt: number;
}

export interface RoomPlayer {
  id: string;
  name: string;
  avatar: string;
  isReady: boolean;
  isHost: boolean;
  isAI: boolean;
  aiDifficulty?: 'easy' | 'medium' | 'hard';
}

export type GameAction =
  | { type: 'play_card'; playerId: string; card: Card; chosenColor?: CardColor }
  | { type: 'draw_card'; playerId: string; cardsDrawn: number }
  | { type: 'say_uno'; playerId: string }
  | { type: 'challenge_uno'; challengerId: string; targetId: string; success: boolean }
  | { type: 'skip'; playerId: string }
  | { type: 'reverse'; playerId: string }
  | { type: 'game_start' }
  | { type: 'game_end'; winnerId: string };

// Socket Events
export interface ServerToClientEvents {
  room_created: (room: Room) => void;
  room_joined: (room: Room) => void;
  room_updated: (room: Room) => void;
  game_started: (state: GameState) => void;
  game_state_update: (state: GameState) => void;
  game_action: (action: GameAction) => void;
  card_played: (data: { playerId: string; card: Card; newState: GameState }) => void;
  card_drawn: (data: { playerId: string; count: number; newState: GameState }) => void;
  turn_changed: (data: { currentPlayerIndex: number; currentColor: CardColor }) => void;
  game_over: (data: { winnerId: string; scores: Record<string, number> }) => void;
  error: (message: string) => void;
  player_disconnected: (playerId: string) => void;
  player_reconnected: (playerId: string) => void;
  chat_message: (data: { playerId: string; name: string; message: string }) => void;
}

export interface ClientToServerEvents {
  create_room: (data: { playerName: string; avatar: string; settings?: Partial<GameSettings> }) => void;
  join_room: (data: { roomCode: string; playerName: string; avatar: string }) => void;
  leave_room: () => void;
  start_game: () => void;
  play_card: (data: { cardId: string; chosenColor?: CardColor }) => void;
  draw_card: () => void;
  say_uno: () => void;
  challenge_uno: (targetId: string) => void;
  toggle_ready: () => void;
  add_ai: (difficulty: 'easy' | 'medium' | 'hard') => void;
  remove_ai: (playerId: string) => void;
  send_chat: (message: string) => void;
  update_settings: (settings: Partial<GameSettings>) => void;
}
