
import { db } from '../database/database.js';

export interface SensorData {
  temperature: number;
  humidity: number;
  lightLevel: number;
  gasLevel: number;
  motionDetected: boolean;
  gasDetected: boolean;
  source: 'simulation' | 'esp32';
  timestamp: string;
}

type SensorRow = Omit<
  SensorData,
  'motionDetected' | 'gasDetected'
> & {
  motionDetected: number;
  gasDetected: number;
};

const sensorQuery = `
  SELECT
    temperature,
    humidity,
    light_level AS lightLevel,
    gas_level AS gasLevel,
    motion_detected AS motionDetected,
    gas_detected AS gasDetected,
    source,
    timestamp
  FROM sensor_readings
`;

function mapSensor(row: SensorRow): SensorData {
  return {
    ...row,
    motionDetected: Boolean(row.motionDetected),
    gasDetected: Boolean(row.gasDetected)
  };
}

export function getLatestSensor(): SensorData | null {
  const row = db.prepare(`
    ${sensorQuery}
    ORDER BY id DESC
    LIMIT 1
  `).get() as SensorRow | undefined;

  return row ? mapSensor(row) : null;
}

export function getSensorHistory(limit = 300) {
  const safeLimit = Math.min(
    10000,
    Math.max(1, Math.trunc(limit))
  );

  const rows = db.prepare(`
    ${sensorQuery}
    ORDER BY id DESC
    LIMIT ?
  `).all(safeLimit) as SensorRow[];

  return rows.reverse().map(mapSensor);
}

export function saveSensorReading(
  sensor: Omit<SensorData, 'timestamp'>
): SensorData {
  const timestamp = new Date().toISOString();

  db.prepare(`
    INSERT INTO sensor_readings (
      temperature,
      humidity,
      light_level,
      gas_level,
      motion_detected,
      gas_detected,
      source,
      timestamp
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    sensor.temperature,
    sensor.humidity,
    sensor.lightLevel,
    sensor.gasLevel,
    sensor.motionDetected ? 1 : 0,
    sensor.gasDetected ? 1 : 0,
    sensor.source,
    timestamp
  );

  return {
    ...sensor,
    timestamp
  };
}
