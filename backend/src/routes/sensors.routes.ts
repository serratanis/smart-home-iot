
import { Router } from 'express';
import { z } from 'zod';

import { env } from '../config/env.js';

import {
  getLatestSensor,
  getSensorHistory,
  saveSensorReading
} from '../services/sensor.service.js';

import {
  evaluateAutomations
} from '../services/automation.service.js';

const router = Router();

const simulationSchema = z.object({
  temperature: z.number().min(18).max(35).optional(),
  humidity: z.number().min(0).max(100).optional(),
  lightLevel: z.number().int().min(0).max(100).optional(),
  gasLevel: z.number().int().min(0).max(100).optional(),
  motionDetected: z.boolean().optional(),
  gasDetected: z.boolean().optional()
}).strict();

router.get('/latest', (_req, res) => {
  res.json({
    success: true,
    data: getLatestSensor()
  });
});

router.get('/history', (req, res) => {
  const result = z.coerce.number()
    .int()
    .min(1)
    .max(10000)
    .safeParse(req.query.limit ?? 300);

  if (!result.success) {
    res.status(400).json({
      success: false,
      message: 'Geçersiz kayıt sınırı.'
    });
    return;
  }

  res.json({
    success: true,
    data: getSensorHistory(result.data)
  });
});

router.post('/simulate', (req, res) => {
  if (!env.SIMULATION_MODE) {
    res.status(403).json({
      success: false,
      message: 'Simülasyon modu kapalı.'
    });
    return;
  }

  const result = simulationSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({
      success: false,
      message: 'Geçersiz sensör değerleri.'
    });
    return;
  }

  const current = getLatestSensor();

  if (!current) {
    res.status(503).json({
      success: false,
      message: 'Sensör kaydı bulunamadı.'
    });
    return;
  }

  const sensor = saveSensorReading({
    ...current,
    ...result.data,
    source: 'simulation'
  });

  evaluateAutomations();

  res.json({
    success: true,
    data: sensor
  });
});

export default router;
