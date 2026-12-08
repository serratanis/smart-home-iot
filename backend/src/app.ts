
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import type {
  Request,
  Response,
  NextFunction
} from 'express';

import { env } from './config/env.js';
import { db } from './database/database.js';

import deviceRoutes from './routes/devices.routes.js';
import sensorRoutes from './routes/sensors.routes.js';

export const app = express();

app.disable('x-powered-by');

app.use(helmet());

app.use(cors({
  origin: env.FRONTEND_URL,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
}));

app.use(express.json({
  limit: '1mb'
}));

app.use('/api', rateLimit({
  windowMs: 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false
}));

app.get('/', (_req, res) => {
  res.json({
    name: 'SmartHome IoT Backend',
    version: '0.1.0',
    status: 'running'
  });
});

app.get('/api/health', (_req, res) => {
  db.prepare('SELECT 1').get();

  res.json({
    success: true,
    status: 'healthy',
    database: 'connected',
    simulationMode: env.SIMULATION_MODE,
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString()
  });
});

app.get('/api/rooms', (_req, res) => {
  const rooms = db.prepare(`
    SELECT *
    FROM rooms
    ORDER BY rowid
  `).all();

  res.json({
    success: true,
    data: rooms
  });
});

// Cihaz ve sensor API modulleri
app.use('/api/devices', deviceRoutes);
app.use('/api/sensors', sensorRoutes);

app.get('/api/settings', (_req, res) => {
  const rows = db.prepare(`
    SELECT key, value
    FROM settings
  `).all() as {
    key: string;
    value: string;
  }[];

  const settings = Object.fromEntries(
    rows.map(row => [
      row.key,
      JSON.parse(row.value)
    ])
  );

  res.json({
    success: true,
    data: settings
  });
});

app.get('/api/activity', (_req, res) => {
  const activities = db.prepare(`
    SELECT *
    FROM activities
    ORDER BY timestamp DESC
    LIMIT 200
  `).all();

  res.json({
    success: true,
    data: activities
  });
});

// 404 hata kontrolu
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint bulunamadi.'
  });
});

// Genel hata kontrolu
app.use((
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  console.error('[ERROR]', error.message);

  res.status(500).json({
    success: false,
    message: 'Sunucu hatasi.'
  });
});
