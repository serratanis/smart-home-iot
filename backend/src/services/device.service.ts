
import { randomUUID } from 'node:crypto';
import { db } from '../database/database.js';

export interface Device {
  id: string;
  name: string;
  room: string;
  type: 'light' | 'fan' | 'door' | 'alarm';
  isOn: boolean;
  online: boolean;
  mode: 'manual' | 'automatic';
  lastUpdated: string;
}

type DeviceRow = Omit<Device, 'isOn' | 'online'> & {
  isOn: number;
  online: number;
};

const deviceQuery = `
  SELECT
    id,
    name,
    room_id AS room,
    type,
    is_on AS isOn,
    online,
    mode,
    last_updated AS lastUpdated
  FROM devices
`;

function mapDevice(row: DeviceRow): Device {
  return {
    ...row,
    isOn: Boolean(row.isOn),
    online: Boolean(row.online)
  };
}

export function getDevices(): Device[] {
  const rows = db.prepare(
    `${deviceQuery} ORDER BY rowid`
  ).all() as DeviceRow[];

  return rows.map(mapDevice);
}

export function getDevice(id: string): Device | null {
  const row = db.prepare(
    `${deviceQuery} WHERE id = ?`
  ).get(id) as DeviceRow | undefined;

  return row ? mapDevice(row) : null;
}

export function logActivity(
  title: string,
  description: string,
  severity = 'info'
) {
  db.prepare(`
    INSERT INTO activities
      (id, title, description, severity, timestamp)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    randomUUID(),
    title,
    description,
    severity,
    new Date().toISOString()
  );
}

export function setDeviceState(
  id: string,
  isOn: boolean,
  source: 'manual' | 'automatic' = 'manual'
): Device | null {
  return db.transaction(() => {
    const device = getDevice(id);

    if (!device) return null;

    const mode = source === 'manual'
      ? 'manual'
      : device.mode;

    if (
      device.isOn === isOn &&
      device.mode === mode
    ) {
      return device;
    }

    db.prepare(`
      UPDATE devices
      SET is_on = ?,
          mode = ?,
          last_updated = ?
      WHERE id = ?
    `).run(
      isOn ? 1 : 0,
      mode,
      new Date().toISOString(),
      id
    );

    logActivity(
      device.name,
      `${isOn ? 'Cihaz açıldı.' : 'Cihaz kapatıldı.'}
       (${source === 'manual' ? 'Manuel' : 'Otomatik'})`,
      'success'
    );

    return getDevice(id);
  })();
}

export function setDeviceMode(
  id: string,
  mode: 'manual' | 'automatic'
): Device | null {
  return db.transaction(() => {
    const device = getDevice(id);

    if (!device) return null;

    if (device.mode === mode) return device;

    db.prepare(`
      UPDATE devices
      SET mode = ?,
          last_updated = ?
      WHERE id = ?
    `).run(
      mode,
      new Date().toISOString(),
      id
    );

    logActivity(
      'Çalışma modu değiştirildi',
      `${device.name}: ${mode}`
    );

    return getDevice(id);
  })();
}

export function setAllLights(isOn: boolean) {
  return db.transaction(() => {
    db.prepare(`
      UPDATE devices
      SET is_on = ?,
          mode = 'manual',
          last_updated = ?
      WHERE type = 'light'
    `).run(
      isOn ? 1 : 0,
      new Date().toISOString()
    );

    logActivity(
      'Toplu aydınlatma kontrolü',
      isOn
        ? 'Tüm ışıklar açıldı.'
        : 'Tüm ışıklar kapatıldı.',
      'success'
    );

    return getDevices();
  })();
}
