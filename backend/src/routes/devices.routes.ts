
import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env.js';

import {
  getDevices,
  getDevice,
  setDeviceState,
  setDeviceMode,
  setAllLights
} from '../services/device.service.js';

const router = Router();

const stateSchema = z.object({
  isOn: z.boolean()
});

const modeSchema = z.object({
  mode: z.enum(['manual', 'automatic'])
});

router.get('/', (_req, res) => {
  res.json({
    success: true,
    data: getDevices()
  });
});

router.get('/:id', (req, res) => {
  const device = getDevice(req.params.id);

  if (!device) {
    res.status(404).json({
      success: false,
      message: 'Cihaz bulunamadı.'
    });
    return;
  }

  res.json({
    success: true,
    data: device
  });
});

// Fiziksel donanım entegrasyonundan önce
// sadece simülasyon kontrolüne izin ver.
router.use((_req, res, next) => {
  if (!env.SIMULATION_MODE) {
    res.status(503).json({
      success: false,
      message: 'Donanım kontrolü henüz hazır değil.'
    });
    return;
  }

  next();
});

router.patch('/lights/all', (req, res) => {
  const result = stateSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({
      success: false,
      message: 'Geçersiz cihaz durumu.'
    });
    return;
  }

  const devices = setAllLights(result.data.isOn);

  res.json({
    success: true,
    data: devices
  });
});

router.patch('/:id/state', (req, res) => {
  const result = stateSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({
      success: false,
      message: 'Geçersiz cihaz durumu.'
    });
    return;
  }

  const device = setDeviceState(
    req.params.id,
    result.data.isOn
  );

  if (!device) {
    res.status(404).json({
      success: false,
      message: 'Cihaz bulunamadı.'
    });
    return;
  }

  res.json({
    success: true,
    data: device
  });
});

router.patch('/:id/mode', (req, res) => {
  const result = modeSchema.safeParse(req.body);

  if (!result.success) {
    res.status(400).json({
      success: false,
      message: 'Geçersiz çalışma modu.'
    });
    return;
  }

  const device = setDeviceMode(
    req.params.id,
    result.data.mode
  );

  if (!device) {
    res.status(404).json({
      success: false,
      message: 'Cihaz bulunamadı.'
    });
    return;
  }

  res.json({
    success: true,
    data: device
  });
});

export default router;
