// ============================================================
// UNO Gaming Platform - Local Game Engine
// Runs the full game locally in the browser (no server needed)
// Used for AI games and local play on static deployments
// ============================================================

import type {
  Card, CardColor, GameState, Player, GameSettings, Room, RoomPlayer, GameAction
} from '@shared/types';
import {
  initializeGame, playCard, handleDrawCard, drawCards,
  sanitizeStateForPlayer, DEFAULT_SETTINGS, getPlayableCards, canPlayCard
} from '@shared/gameEngine';
import { makeAIDecision, shouldSayUno } from '@shared/aiEngine';

type EventCallback = (...args: any[]) => void;

const AI_AVATARS = ['🤖', '🧠', '💻', '🎯', '⚡', '🔮', '🎲', '🃏'];
const AI_NAMES = ['Bot Alpha', 'Bot Beta', 'Bot Gamma', 'Bot Delta', 'Bot Epsilon', 'Bot Zeta'];

let idCounter = 0;
function localId(): string {
  return `local_${++idCounter}_${Date.now()}`;
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

export class LocalGameEngine {
  private events: Map<string, EventCallback[]> = new Map();
  private room: Room | null = null;
  private gameState: GameState | null = null;
  private aiTimers: number[] = [];
  public id: string;
  public connected = true;

  constructor() {
    this.id = localId();
  }

  // Socket.io-compatible event emitter
  on(event: string, callback: EventCallback): this {
    if (!this.events.has(event)) this.events.set(event, []);
    this.events.get(event)!.push(callback);
    return this;
  }

  off(event: string, _callback?: EventCallback): this {
    this.events.delete(event);
    return this;
  }

  private emit(event: string, ...args: any[]): void {
    const cbs = this.events.get(event);
    if (cbs) cbs.forEach(cb => cb(...args));
  }

  connect(): void {
    this.connected = true;
    setTimeout(() => this.emit('connect'), 50);
  }

  disconnect(): void {
    this.connected = false;
    this.clearAITimers();
    this.emit('disconnect');
  }

  private clearAITimers(): void {
    this.aiTimers.forEach(t => clearTimeout(t));
    this.aiTimers = [];
  }

  // ---- Socket.io-compatible command interface ----
  // The frontend calls socket.emit('event', data), which maps here

  handleEmit(event: string, ...args: any[]): void {
    switch (event) {
      case 'create_room': return this.createRoom(args[0]);
      case 'join_room': return this.joinRoom(args[0]);
      case 'leave_room': return this.leaveRoom();
      case 'toggle_ready': return this.toggleReady();
      case 'start_game': return this.startGame();
      case 'play_card': return this.playCardAction(args[0]);
      case 'draw_card': return this.drawCardAction();
      case 'say_uno': return this.sayUno();
      case 'challenge_uno': return this.challengeUno(args[0]);
      case 'add_ai': return this.addAI(args[0]);
      case 'remove_ai': return this.removeAI(args[0]);
      case 'send_chat': return this.sendChat(args[0]);
      case 'update_settings': return this.updateSettings(args[0]);
    }
  }

  private createRoom(data: { playerName: string; avatar: string; settings?: Partial<GameSettings> }): void {
    const code = generateRoomCode();
    const player: RoomPlayer = {
      id: this.id,
      name: data.playerName,
      avatar: data.avatar,
      isReady: true,
      isHost: true,
      isAI: false,
    };

    this.room = {
      code,
      hostId: this.id,
      gameState: null,
      players: [player],
      settings: { ...DEFAULT_SETTINGS, ...(data.settings || {}) },
      createdAt: Date.now(),
    };

    setTimeout(() => this.emit('room_created', this.room!), 30);
  }

  private joinRoom(data: { roomCode: string; playerName: string; avatar: string }): void {
    // In local mode, joining is not supported (single-client)
    this.emit('error', 'Online multiplayer requires a game server. Use "Create Room" and add AI opponents for local play.');
  }

  private leaveRoom(): void {
    this.clearAITimers();
    this.room = null;
    this.gameState = null;
  }

  private toggleReady(): void {
    if (!this.room) return;
    const player = this.room.players.find(p => p.id === this.id);
    if (player) {
      player.isReady = !player.isReady;
      this.emit('room_updated', { ...this.room });
    }
  }

  private startGame(): void {
    if (!this.room) return;
    if (this.room.players.length < 2) {
      this.emit('error', 'Need at least 2 players. Add AI opponents!');
      return;
    }

    const gamePlayers: Player[] = this.room.players.map(p => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      cards: [],
      isAI: p.isAI,
      aiDifficulty: p.aiDifficulty,
      score: 0,
      isConnected: true,
      saidUno: false,
    }));

    this.gameState = initializeGame(this.room.code, gamePlayers, this.room.settings);
    const sanitized = sanitizeStateForPlayer(this.gameState, this.id);
    this.emit('game_started', sanitized);

    this.scheduleAITurn();
  }

  private playCardAction(data: { cardId: string; chosenColor?: CardColor }): void {
    if (!this.gameState) return;

    const result = playCard(this.gameState, this.id, data.cardId, data.chosenColor);
    if ('error' in result) {
      this.emit('error', result.error);
      return;
    }

    this.gameState = result.state;
    this.broadcastState();

    if (this.gameState.phase === 'finished') {
      this.handleGameEnd();
      return;
    }

    this.scheduleAITurn();
  }

  private drawCardAction(): void {
    if (!this.gameState) return;

    const result = handleDrawCard(this.gameState, this.id);
    if ('error' in result) {
      this.emit('error', result.error);
      return;
    }

    this.gameState = result.state;
    this.broadcastState();
    this.scheduleAITurn();
  }

  private sayUno(): void {
    if (!this.gameState) return;
    const player = this.gameState.players.find(p => p.id === this.id);
    if (player && player.cards.length <= 2) {
      player.saidUno = true;
      this.broadcastState();
    }
  }

  private challengeUno(targetId: string): void {
    if (!this.gameState) return;
    const target = this.gameState.players.find(p => p.id === targetId);
    if (target && target.cards.length === 1 && !target.saidUno) {
      const drawn = drawCards(this.gameState, 4);
      target.cards.push(...drawn);
      this.broadcastState();
    }
  }

  private addAI(difficulty: 'easy' | 'medium' | 'hard'): void {
    if (!this.room) return;
    if (this.room.players.length >= this.room.settings.maxPlayers) {
      this.emit('error', 'Room is full');
      return;
    }

    const aiCount = this.room.players.filter(p => p.isAI).length;
    const aiPlayer: RoomPlayer = {
      id: `ai_${localId()}`,
      name: AI_NAMES[aiCount % AI_NAMES.length],
      avatar: AI_AVATARS[aiCount % AI_AVATARS.length],
      isReady: true,
      isHost: false,
      isAI: true,
      aiDifficulty: difficulty,
    };

    this.room.players.push(aiPlayer);
    this.emit('room_updated', { ...this.room });
  }

  private removeAI(playerId: string): void {
    if (!this.room) return;
    this.room.players = this.room.players.filter(p => p.id !== playerId);
    this.emit('room_updated', { ...this.room });
  }

  private sendChat(message: string): void {
    if (!this.room) return;
    const player = this.room.players.find(p => p.id === this.id);
    if (player) {
      this.emit('chat_message', {
        playerId: this.id,
        name: player.name,
        message: message.slice(0, 200),
      });
    }
  }

  private updateSettings(settings: Partial<GameSettings>): void {
    if (!this.room) return;
    this.room.settings = { ...this.room.settings, ...settings };
    this.emit('room_updated', { ...this.room });
  }

  // ---- Internal ----

  private broadcastState(): void {
    if (!this.gameState) return;
    const sanitized = sanitizeStateForPlayer(this.gameState, this.id);
    this.emit('game_state_update', sanitized);
  }

  private scheduleAITurn(): void {
    if (!this.gameState || this.gameState.phase !== 'playing') return;

    const currentPlayer = this.gameState.players[this.gameState.currentPlayerIndex];
    if (!currentPlayer || !currentPlayer.isAI) return;

    const delay = 800 + Math.random() * 1200;
    const timer = window.setTimeout(() => {
      this.executeAITurn(currentPlayer);
    }, delay);
    this.aiTimers.push(timer);
  }

  private executeAITurn(aiPlayer: Player): void {
    if (!this.gameState || this.gameState.phase !== 'playing') return;

    const currentPlayer = this.gameState.players[this.gameState.currentPlayerIndex];
    if (!currentPlayer || currentPlayer.id !== aiPlayer.id) return;

    const decision = makeAIDecision(
      this.gameState,
      aiPlayer.id,
      aiPlayer.aiDifficulty || 'medium'
    );

    if (aiPlayer.cards.length === 2 && decision.action === 'play') {
      if (shouldSayUno(aiPlayer, aiPlayer.aiDifficulty || 'medium')) {
        aiPlayer.saidUno = true;
      }
    }

    if (decision.action === 'play' && decision.cardId) {
      const result = playCard(this.gameState, aiPlayer.id, decision.cardId, decision.chosenColor);
      if ('error' in result) {
        const drawResult = handleDrawCard(this.gameState, aiPlayer.id);
        if (!('error' in drawResult)) this.gameState = drawResult.state;
      } else {
        this.gameState = result.state;
      }
    } else {
      const result = handleDrawCard(this.gameState, aiPlayer.id);
      if (!('error' in result)) this.gameState = result.state;
    }

    this.broadcastState();

    if (this.gameState.phase === 'finished') {
      this.handleGameEnd();
      return;
    }

    this.scheduleAITurn();
  }

  private handleGameEnd(): void {
    if (!this.gameState || !this.gameState.winner) return;
    const scores: Record<string, number> = {};
    for (const p of this.gameState.players) {
      scores[p.id] = p.score;
    }
    this.emit('game_over', { winnerId: this.gameState.winner, scores });
  }
}
