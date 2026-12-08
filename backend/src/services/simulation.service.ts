
import { env } from '../config/env.js';

import {
  getLatestSensor,
  saveSensorReading
} from './sensor.service.js';

import type {
  SensorData
} from './sensor.service.js';

import {
  evaluateAutomations
} from './automation.service.js';

let timer: ReturnType<typeof setInterval> | null = null;

function clamp(
  value: number,
  min: number,
  max: number
) {
  return Math.max(min, Math.min(max, value));
}

export function generateSensorReading() {
  const current = getLatestSensor();

  const temperature = Number(
    clamp(
      (current?.temperature ?? 24.5) +
      (Math.random() - 0.5) * 0.6,
      18,
      35
    ).toFixed(1)
  );

  const humidity = Math.round(
    clamp(
      (current?.humidity ?? 48) +
      (Math.random() - 0.5) * 3,
      25,
      80
    )
  );

  const lightLevel = Math.round(
    clamp(
      (current?.lightLevel ?? 65) +
      (Math.random() - 0.5) * 8,
      0,
      100
    )
  );

  return saveSensorReading({
    temperature,
    humidity,
    lightLevel,
    gasLevel: current?.gasLevel ?? 12,
    motionDetected: current?.motionDetected ?? false,
    gasDetected: current?.gasDetected ?? false,
    source: 'simulation'
  });
}

export function startSimulation(
  onUpdate?: (sensor: SensorData) => void
) {
  if (!env.SIMULATION_MODE || timer !== null) return;

  console.log('[SIMULATION] Sensor engine started.');

  timer = setInterval(() => {
    try {
      const sensor = generateSensorReading();

      evaluateAutomations();

      onUpdate?.(sensor);
    } catch (error) {
      console.error('[SIMULATION ERROR]', error);
    }
  }, 3000);
}

export function stopSimulation() {
  if (timer !== null) {
    clearInterval(timer);
    timer = null;

    console.log('[SIMULATION] Sensor engine stopped.');
  }
}
