import { io, Socket } from 'socket.io-client';
import type { ClientToServerEvents, ServerToClientEvents } from '@shared/types';
import { LocalGameEngine } from './localEngine';

// Determine if we should use local mode
// Local mode is used when deployed as a static site (GitHub Pages, etc.)
// or when the server is not available
const SERVER_URL = import.meta.env.PROD ? window.location.origin : 'http://localhost:3001';
const USE_LOCAL = import.meta.env.VITE_LOCAL_MODE === 'true' || import.meta.env.PROD;

// Create a socket-like wrapper around LocalGameEngine
function createLocalSocket(): any {
  const engine = new LocalGameEngine();

  // Create a proxy that mimics Socket.io interface
  const proxy = {
    id: engine.id,
    connected: false,

    on(event: string, callback: (...args: any[]) => void) {
      engine.on(event, callback);
      return proxy;
    },

    off(event: string, callback?: (...args: any[]) => void) {
      engine.off(event, callback);
      return proxy;
    },

    emit(event: string, ...args: any[]) {
      engine.handleEmit(event, ...args);
      return proxy;
    },

    connect() {
      proxy.connected = true;
      engine.connect();
    },

    disconnect() {
      proxy.connected = false;
      engine.disconnect();
    },
  };

  return proxy;
}

// Try real socket first in dev, always use local in production (static deploy)
let socket: any;

if (USE_LOCAL) {
  socket = createLocalSocket();
} else {
  socket = io(SERVER_URL, {
    autoConnect: false,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    timeout: 10000,
  });

  // Fallback to local mode if server connection fails
  let failCount = 0;
  const originalSocket = socket;
  originalSocket.on('connect_error', () => {
    failCount++;
    if (failCount >= 3) {
      console.log('Server unavailable, switching to local mode');
      originalSocket.disconnect();
      const localProxy = createLocalSocket();
      // Copy over all registered event handlers
      Object.assign(socket, localProxy);
      socket.id = localProxy.id;
      socket.connected = false;
      socket.connect = localProxy.connect;
      socket.disconnect = localProxy.disconnect;
      socket.emit = localProxy.emit;
      socket.on = localProxy.on;
      socket.off = localProxy.off;
      localProxy.connect();
    }
  });
}

export { socket };

export function connectSocket(): void {
  if (!socket.connected) {
    socket.connect();
  }
}

export function disconnectSocket(): void {
  if (socket.connected) {
    socket.disconnect();
  }
}
