
import { io } from 'socket.io-client';

export const socket = io(
  import.meta.env.VITE_SOCKET_URL ||
  'http://127.0.0.1:4000',
  {
    autoConnect: false,
    reconnection: true,
    reconnectionAttempts: Infinity,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    timeout: 10000
  }
);

export function connectSocket() {
  if (!socket.connected) {
    socket.connect();
  }
}

export function disconnectSocket() {
  socket.disconnect();
}
