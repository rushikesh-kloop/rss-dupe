// ============================================================
// UNO Gaming Platform - Server Entry Point
// ============================================================

import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import path from 'path';
import { RoomManager } from './roomManager';
import { ClientToServerEvents, ServerToClientEvents } from '../../shared/types';

const app = express();
const server = createServer(app);

const io = new Server<ClientToServerEvents, ServerToClientEvents>(server, {
  cors: {
    origin: process.env.NODE_ENV === 'production' ? false : ['http://localhost:5173', 'http://localhost:3000'],
    methods: ['GET', 'POST'],
  },
  pingTimeout: 60000,
  pingInterval: 25000,
});

app.use(cors());
app.use(express.json());

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../../client/dist')));
}

const roomManager = new RoomManager(io);

io.on('connection', (socket) => {
  console.log(`Player connected: ${socket.id}`);

  socket.on('create_room', (data) => {
    roomManager.createRoom(socket, data);
  });

  socket.on('join_room', (data) => {
    roomManager.joinRoom(socket, data);
  });

  socket.on('leave_room', () => {
    roomManager.leaveRoom(socket);
  });

  socket.on('toggle_ready', () => {
    roomManager.toggleReady(socket);
  });

  socket.on('start_game', () => {
    roomManager.startGame(socket);
  });

  socket.on('play_card', (data) => {
    roomManager.playCard(socket, data);
  });

  socket.on('draw_card', () => {
    roomManager.drawCard(socket);
  });

  socket.on('say_uno', () => {
    roomManager.sayUno(socket);
  });

  socket.on('challenge_uno', (targetId) => {
    roomManager.challengeUno(socket, targetId);
  });

  socket.on('add_ai', (difficulty) => {
    roomManager.addAI(socket, difficulty);
  });

  socket.on('remove_ai', (playerId) => {
    roomManager.removeAI(socket, playerId);
  });

  socket.on('send_chat', (message) => {
    roomManager.sendChat(socket, message);
  });

  socket.on('update_settings', (settings) => {
    roomManager.updateSettings(socket, settings);
  });

  socket.on('disconnect', () => {
    console.log(`Player disconnected: ${socket.id}`);
    roomManager.handleDisconnect(socket);
  });
});

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', rooms: roomManager.getRoomCount() });
});

// Catch-all for SPA in production
if (process.env.NODE_ENV === 'production') {
  app.get('*', (_req, res) => {
    res.sendFile(path.join(__dirname, '../../client/dist/index.html'));
  });
}

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🎮 UNO Server running on port ${PORT}`);
});
