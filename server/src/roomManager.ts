// ============================================================
// UNO Gaming Platform - Room Manager
// ============================================================

import { Server, Socket } from 'socket.io';
import { v4 as uuidv4 } from 'uuid';
import {
  Room, RoomPlayer, GameSettings, GameState, Player, CardColor,
  ClientToServerEvents, ServerToClientEvents
} from '../../shared/types';
import {
  initializeGame, playCard, handleDrawCard, drawCards,
  sanitizeStateForPlayer, DEFAULT_SETTINGS, getPlayableCards
} from '../../shared/gameEngine';
import { makeAIDecision, shouldSayUno } from '../../shared/aiEngine';

type GameSocket = Socket<ClientToServerEvents, ServerToClientEvents>;

const AI_AVATARS = ['🤖', '🧠', '💻', '🎯', '⚡', '🔮', '🎲', '🃏'];
const AI_NAMES = ['Bot Alpha', 'Bot Beta', 'Bot Gamma', 'Bot Delta', 'Bot Epsilon', 'Bot Zeta'];

export class RoomManager {
  private rooms: Map<string, Room> = new Map();
  private playerRooms: Map<string, string> = new Map(); // socketId -> roomCode
  private io: Server<ClientToServerEvents, ServerToClientEvents>;
  private aiTimers: Map<string, NodeJS.Timeout> = new Map();

  constructor(io: Server<ClientToServerEvents, ServerToClientEvents>) {
    this.io = io;
  }

  getRoomCount(): number {
    return this.rooms.size;
  }

  private generateRoomCode(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return this.rooms.has(code) ? this.generateRoomCode() : code;
  }

  createRoom(socket: GameSocket, data: { playerName: string; avatar: string; settings?: Partial<GameSettings> }): void {
    const code = this.generateRoomCode();
    const player: RoomPlayer = {
      id: socket.id,
      name: data.playerName,
      avatar: data.avatar,
      isReady: true,
      isHost: true,
      isAI: false,
    };

    const room: Room = {
      code,
      hostId: socket.id,
      gameState: null,
      players: [player],
      settings: { ...DEFAULT_SETTINGS, ...(data.settings || {}) },
      createdAt: Date.now(),
    };

    this.rooms.set(code, room);
    this.playerRooms.set(socket.id, code);
    socket.join(code);
    socket.emit('room_created', room);
  }

  joinRoom(socket: GameSocket, data: { roomCode: string; playerName: string; avatar: string }): void {
    const room = this.rooms.get(data.roomCode.toUpperCase());
    if (!room) {
      socket.emit('error', 'Room not found');
      return;
    }

    if (room.gameState && room.gameState.phase === 'playing') {
      socket.emit('error', 'Game already in progress');
      return;
    }

    if (room.players.length >= room.settings.maxPlayers) {
      socket.emit('error', 'Room is full');
      return;
    }

    const player: RoomPlayer = {
      id: socket.id,
      name: data.playerName,
      avatar: data.avatar,
      isReady: false,
      isHost: false,
      isAI: false,
    };

    room.players.push(player);
    this.playerRooms.set(socket.id, room.code);
    socket.join(room.code);

    socket.emit('room_joined', room);
    this.io.to(room.code).emit('room_updated', room);
  }

  leaveRoom(socket: GameSocket): void {
    const roomCode = this.playerRooms.get(socket.id);
    if (!roomCode) return;

    const room = this.rooms.get(roomCode);
    if (!room) return;

    room.players = room.players.filter(p => p.id !== socket.id);
    this.playerRooms.delete(socket.id);
    socket.leave(roomCode);

    if (room.players.filter(p => !p.isAI).length === 0) {
      this.cleanupRoom(roomCode);
      return;
    }

    // Transfer host
    if (room.hostId === socket.id) {
      const newHost = room.players.find(p => !p.isAI);
      if (newHost) {
        newHost.isHost = true;
        room.hostId = newHost.id;
      }
    }

    this.io.to(roomCode).emit('room_updated', room);
  }

  toggleReady(socket: GameSocket): void {
    const room = this.getPlayerRoom(socket);
    if (!room) return;

    const player = room.players.find(p => p.id === socket.id);
    if (player) {
      player.isReady = !player.isReady;
      this.io.to(room.code).emit('room_updated', room);
    }
  }

  startGame(socket: GameSocket): void {
    const room = this.getPlayerRoom(socket);
    if (!room) return;

    if (room.hostId !== socket.id) {
      socket.emit('error', 'Only the host can start the game');
      return;
    }

    if (room.players.length < 2) {
      socket.emit('error', 'Need at least 2 players');
      return;
    }

    const allReady = room.players.every(p => p.isReady || p.isAI);
    if (!allReady) {
      socket.emit('error', 'Not all players are ready');
      return;
    }

    // Convert room players to game players
    const gamePlayers: Player[] = room.players.map(p => ({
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

    const gameState = initializeGame(room.code, gamePlayers, room.settings);
    room.gameState = gameState;

    // Send sanitized state to each player
    for (const player of room.players) {
      if (!player.isAI) {
        const sanitized = sanitizeStateForPlayer(gameState, player.id);
        this.io.to(player.id).emit('game_started', sanitized);
      }
    }

    // Check if AI goes first
    this.checkAITurn(room);
  }

  playCard(socket: GameSocket, data: { cardId: string; chosenColor?: CardColor }): void {
    const room = this.getPlayerRoom(socket);
    if (!room || !room.gameState) return;

    const result = playCard(room.gameState, socket.id, data.cardId, data.chosenColor);
    if ('error' in result) {
      socket.emit('error', result.error);
      return;
    }

    room.gameState = result.state;
    this.broadcastGameState(room);

    if (room.gameState.phase === 'finished') {
      this.handleGameEnd(room);
      return;
    }

    this.checkAITurn(room);
  }

  drawCard(socket: GameSocket): void {
    const room = this.getPlayerRoom(socket);
    if (!room || !room.gameState) return;

    const result = handleDrawCard(room.gameState, socket.id);
    if ('error' in result) {
      socket.emit('error', result.error);
      return;
    }

    room.gameState = result.state;
    this.broadcastGameState(room);
    this.checkAITurn(room);
  }

  sayUno(socket: GameSocket): void {
    const room = this.getPlayerRoom(socket);
    if (!room || !room.gameState) return;

    const player = room.gameState.players.find(p => p.id === socket.id);
    if (player && player.cards.length <= 2) {
      player.saidUno = true;
      this.broadcastGameState(room);
    }
  }

  challengeUno(socket: GameSocket, targetId: string): void {
    const room = this.getPlayerRoom(socket);
    if (!room || !room.gameState) return;

    const target = room.gameState.players.find(p => p.id === targetId);
    if (!target) return;

    if (target.cards.length === 1 && !target.saidUno) {
      // Challenge successful - target draws 4
      const drawn = drawCards(room.gameState, 4);
      target.cards.push(...drawn);
      this.broadcastGameState(room);
    }
  }

  addAI(socket: GameSocket, difficulty: 'easy' | 'medium' | 'hard'): void {
    const room = this.getPlayerRoom(socket);
    if (!room) return;

    if (room.hostId !== socket.id) {
      socket.emit('error', 'Only the host can add AI players');
      return;
    }

    if (room.players.length >= room.settings.maxPlayers) {
      socket.emit('error', 'Room is full');
      return;
    }

    const aiCount = room.players.filter(p => p.isAI).length;
    const aiPlayer: RoomPlayer = {
      id: `ai_${uuidv4().slice(0, 8)}`,
      name: AI_NAMES[aiCount % AI_NAMES.length],
      avatar: AI_AVATARS[aiCount % AI_AVATARS.length],
      isReady: true,
      isHost: false,
      isAI: true,
      aiDifficulty: difficulty,
    };

    room.players.push(aiPlayer);
    this.io.to(room.code).emit('room_updated', room);
  }

  removeAI(socket: GameSocket, playerId: string): void {
    const room = this.getPlayerRoom(socket);
    if (!room) return;

    if (room.hostId !== socket.id) {
      socket.emit('error', 'Only the host can remove AI players');
      return;
    }

    room.players = room.players.filter(p => p.id !== playerId);
    this.io.to(room.code).emit('room_updated', room);
  }

  sendChat(socket: GameSocket, message: string): void {
    const room = this.getPlayerRoom(socket);
    if (!room) return;

    const player = room.players.find(p => p.id === socket.id);
    if (player) {
      this.io.to(room.code).emit('chat_message', {
        playerId: socket.id,
        name: player.name,
        message: message.slice(0, 200),
      });
    }
  }

  updateSettings(socket: GameSocket, settings: Partial<GameSettings>): void {
    const room = this.getPlayerRoom(socket);
    if (!room) return;

    if (room.hostId !== socket.id) {
      socket.emit('error', 'Only the host can update settings');
      return;
    }

    room.settings = { ...room.settings, ...settings };
    this.io.to(room.code).emit('room_updated', room);
  }

  handleDisconnect(socket: GameSocket): void {
    const roomCode = this.playerRooms.get(socket.id);
    if (!roomCode) return;

    const room = this.rooms.get(roomCode);
    if (!room) return;

    if (room.gameState) {
      const player = room.gameState.players.find(p => p.id === socket.id);
      if (player) {
        player.isConnected = false;
        this.io.to(roomCode).emit('player_disconnected', socket.id);
      }
    }

    // Auto-cleanup after 60 seconds if not reconnected
    setTimeout(() => {
      const r = this.rooms.get(roomCode);
      if (r) {
        const stillDisconnected = r.gameState?.players.find(
          p => p.id === socket.id && !p.isConnected
        );
        if (stillDisconnected) {
          this.leaveRoom(socket);
        }
      }
    }, 60000);
  }

  // Private helpers

  private getPlayerRoom(socket: GameSocket): Room | null {
    const roomCode = this.playerRooms.get(socket.id);
    if (!roomCode) {
      socket.emit('error', 'Not in a room');
      return null;
    }
    return this.rooms.get(roomCode) || null;
  }

  private broadcastGameState(room: Room): void {
    if (!room.gameState) return;
    for (const player of room.players) {
      if (!player.isAI) {
        const sanitized = sanitizeStateForPlayer(room.gameState, player.id);
        this.io.to(player.id).emit('game_state_update', sanitized);
      }
    }
  }

  private checkAITurn(room: Room): void {
    if (!room.gameState || room.gameState.phase !== 'playing') return;

    const currentPlayer = room.gameState.players[room.gameState.currentPlayerIndex];
    if (!currentPlayer || !currentPlayer.isAI) return;

    // Clear any existing AI timer for this room
    const existingTimer = this.aiTimers.get(room.code);
    if (existingTimer) clearTimeout(existingTimer);

    // AI plays after a delay (feels more natural)
    const delay = 800 + Math.random() * 1200;
    const timer = setTimeout(() => {
      this.executeAITurn(room, currentPlayer);
    }, delay);
    this.aiTimers.set(room.code, timer);
  }

  private executeAITurn(room: Room, aiPlayer: Player): void {
    if (!room.gameState || room.gameState.phase !== 'playing') return;

    const currentPlayer = room.gameState.players[room.gameState.currentPlayerIndex];
    if (!currentPlayer || currentPlayer.id !== aiPlayer.id) return;

    const decision = makeAIDecision(
      room.gameState,
      aiPlayer.id,
      aiPlayer.aiDifficulty || 'medium'
    );

    // Check if should say UNO
    if (aiPlayer.cards.length === 2 && decision.action === 'play') {
      if (shouldSayUno(aiPlayer, aiPlayer.aiDifficulty || 'medium')) {
        aiPlayer.saidUno = true;
      }
    }

    if (decision.action === 'play' && decision.cardId) {
      const result = playCard(room.gameState, aiPlayer.id, decision.cardId, decision.chosenColor);
      if ('error' in result) {
        // Fallback: draw a card
        const drawResult = handleDrawCard(room.gameState, aiPlayer.id);
        if (!('error' in drawResult)) {
          room.gameState = drawResult.state;
        }
      } else {
        room.gameState = result.state;
      }
    } else {
      const result = handleDrawCard(room.gameState, aiPlayer.id);
      if (!('error' in result)) {
        room.gameState = result.state;
      }
    }

    this.broadcastGameState(room);

    if (room.gameState.phase === 'finished') {
      this.handleGameEnd(room);
      return;
    }

    // Check if next player is also AI
    this.checkAITurn(room);
  }

  private handleGameEnd(room: Room): void {
    if (!room.gameState || !room.gameState.winner) return;
    const scores: Record<string, number> = {};
    for (const p of room.gameState.players) {
      scores[p.id] = p.score;
    }
    this.io.to(room.code).emit('game_over', { winnerId: room.gameState.winner, scores });
  }

  private cleanupRoom(roomCode: string): void {
    const timer = this.aiTimers.get(roomCode);
    if (timer) clearTimeout(timer);
    this.aiTimers.delete(roomCode);
    this.rooms.delete(roomCode);
  }
}
