
import { db } from '../database/database.js';
import { env } from '../config/env.js';

import {
  getDevice,
  setDeviceState
} from './device.service.js';

import {
  getLatestSensor
} from './sensor.service.js';

interface Settings {
  automationEnabled: boolean;
  securityEnabled: boolean;
  fanOnTemperature: number;
  fanOffTemperature: number;
  lightThreshold: number;
  gasThreshold: number;
}

interface AutomationRule {
  id: string;
  name: string;
  enabled: number;
  sensor:
    | 'temperature'
    | 'humidity'
    | 'lightLevel'
    | 'gasLevel'
    | 'motionDetected';
  operator: 'greater' | 'less' | 'equal';
  threshold: number;
  deviceId: string;
  action: 'on' | 'off';
}

function getSettings(): Settings {
  const rows = db.prepare(`
    SELECT key, value FROM settings
  `).all() as {
    key: string;
    value: string;
  }[];

  return Object.fromEntries(
    rows.map(row => [
      row.key,
      JSON.parse(row.value)
    ])
  ) as Settings;
}

export function evaluateAutomations() {
  if (!env.SIMULATION_MODE) return;

  const sensors = getLatestSensor();

  if (!sensors) return;

  const settings = getSettings();

  function control(id: string, isOn: boolean) {
    const device = getDevice(id);

    if (
      device &&
      device.mode === 'automatic' &&
      device.isOn !== isOn
    ) {
      setDeviceState(id, isOn, 'automatic');
    }
  }

  // Güvenlik alarmı
  const gasDanger =
    sensors.gasDetected ||
    sensors.gasLevel >= settings.gasThreshold;

  const motionDanger =
    settings.securityEnabled &&
    sensors.motionDetected;

  control(
    'alarm-1',
    gasDanger || motionDanger
  );

  if (!settings.automationEnabled) return;

  // Otomatik bahçe aydınlatması
  if (sensors.lightLevel < settings.lightThreshold) {
    control('light-7', true);
  } else if (
    sensors.lightLevel >= settings.lightThreshold + 5
  ) {
    control('light-7', false);
  }

  // Otomatik fan kontrolü
  if (
    sensors.temperature >= settings.fanOnTemperature
  ) {
    control('fan-1', true);
  } else if (
    sensors.temperature <= settings.fanOffTemperature
  ) {
    control('fan-1', false);
  }

  // Kullanıcı tanımlı kurallar
  const rules = db.prepare(`
    SELECT
      id,
      name,
      enabled,
      sensor,
      operator,
      threshold,
      device_id AS deviceId,
      action
    FROM automations
    WHERE enabled = 1
    ORDER BY created_at, id
  `).all() as AutomationRule[];

  const handled = new Set<string>();

  for (const rule of rules) {
    const device = getDevice(rule.deviceId);

    if (!device) continue;
    if (device.mode !== 'automatic') continue;

    if (
      device.type !== 'light' ||
      device.id === 'light-7'
    ) {
      continue;
    }

    if (handled.has(device.id)) continue;

    const value = Number(sensors[rule.sensor]);

    const matches =
      rule.operator === 'greater'
        ? value > rule.threshold
        : rule.operator === 'less'
          ? value < rule.threshold
          : value === rule.threshold;

    if (matches) {
      handled.add(device.id);

      control(
        device.id,
        rule.action === 'on'
      );
    }
  }
}
