
import { createServer } from 'node:http';
import { Server } from 'socket.io';

import { app } from './app.js';
import { env } from './config/env.js';

import {
  startSimulation,
  stopSimulation
} from './services/simulation.service.js';

import {
  getDevices
} from './services/device.service.js';

import {
  getLatestSensor
} from './services/sensor.service.js';

import {
  initializeDatabase,
  closeDatabase
} from './database/database.js';

import { seedDatabase } from './database/seed.js';

initializeDatabase();
seedDatabase();

const httpServer = createServer(app);

export const io = new Server(httpServer, {
  cors: {
    origin: env.FRONTEND_URL,
    methods: ['GET', 'POST']
  }
});

io.on('connection', socket => {
  console.log(
    `[SOCKET] Client connected: ${socket.id}`
  );

  socket.emit('system:connected', {
    message: 'SmartHome backend connected',
    timestamp: new Date().toISOString()
  });

  socket.emit('devices:update', getDevices());

  socket.emit(
    'sensors:update',
    getLatestSensor()
  );

  socket.on('system:ping', () => {
    socket.emit('system:pong', {
      timestamp: new Date().toISOString()
    });
  });

  socket.on('disconnect', reason => {
    console.log(
      `[SOCKET] Client disconnected: ${reason}`
    );
  });
});

httpServer.on('error', error => {
  console.error('[SERVER ERROR]', error);
  stopSimulation();
  closeDatabase();
  process.exit(1);
});

httpServer.listen(env.PORT, env.HOST, () => {
  console.log('');
  console.log('======================================');
  console.log('       SMARTHOME IoT BACKEND');
  console.log('======================================');
  console.log(`Environment : ${env.NODE_ENV}`);
  console.log(`Server      : http://${env.HOST}:${env.PORT}`);
  console.log(`Frontend    : ${env.FRONTEND_URL}`);
  console.log(`Simulation  : ${env.SIMULATION_MODE}`);
  console.log('Database    : SQLite');
  console.log('Realtime    : Socket.IO');
  console.log('Status      : READY');
  console.log('======================================');

  startSimulation(sensor => {
    io.emit('sensors:update', sensor);
    io.emit('devices:update', getDevices());
  });
});

let shuttingDown = false;

function shutdown() {
  if (shuttingDown) return;

  shuttingDown = true;

  console.log('[SERVER] Shutting down...');

  stopSimulation();

  io.close(() => {
    closeDatabase();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
