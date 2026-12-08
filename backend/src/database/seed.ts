
import { randomUUID } from 'node:crypto';
import { db } from './database.js';
import { env } from '../config/env.js';

const rooms = [
  ['living-room', 'Salon', 'Aydınlatma ve iklim kontrolü', 'sofa'],
  ['kitchen', 'Mutfak', 'Gaz ve havalandırma kontrolü', 'cooking-pot'],
  ['bedroom', 'Yatak Odası', 'Akıllı aydınlatma', 'bed-double'],
  ['bathroom', 'Banyo', 'Aydınlatma kontrolü', 'bath'],
  ['hallway', 'Koridor', 'Geçiş alanı', 'lamp'],
  ['entrance', 'Giriş', 'Kapı ve güvenlik kontrolü', 'door-open'],
  ['garden', 'Bahçe', 'Otomatik dış aydınlatma', 'trees'],
  ['outdoor', 'Dış Alan', 'Dış ortam aydınlatması', 'sun']
];

export function seedDatabase() {
  const seed = db.transaction(() => {
    const insertRoom = db.prepare(`
      INSERT OR IGNORE INTO rooms
        (id, name, description, icon)
      VALUES (?, ?, ?, ?)
    `);

    rooms.forEach(room => insertRoom.run(...room));

    const insertDevice = db.prepare(`
      INSERT OR IGNORE INTO devices
        (id, room_id, name, type, is_on,
         online, mode, last_updated)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const now = new Date().toISOString();
    const online = env.SIMULATION_MODE ? 1 : 0;

    rooms.forEach((room, index) => {
      insertDevice.run(
        `light-${index + 1}`,
        room[0],
        `${room[1]} Işığı`,
        'light',
        0,
        online,
        'manual',
        now
      );
    });

    insertDevice.run(
      'fan-1',
      'kitchen',
      'Havalandırma',
      'fan',
      0,
      online,
      'automatic',
      now
    );

    insertDevice.run(
      'door-1',
      'entrance',
      'Giriş Kapısı',
      'door',
      0,
      online,
      'manual',
      now
    );

    insertDevice.run(
      'alarm-1',
      'entrance',
      'Güvenlik Alarmı',
      'alarm',
      0,
      online,
      'automatic',
      now
    );

    const defaultSettings = {
      homeName: 'My Smart Home',
      simulationMode: env.SIMULATION_MODE,
      securityEnabled: true,
      automationEnabled: true,
      fanOnTemperature: 28,
      fanOffTemperature: 26,
      gasThreshold: 70,
      lightThreshold: 25,
      theme: 'dark'
    };

    const insertSetting = db.prepare(`
      INSERT OR IGNORE INTO settings
        (key, value)
      VALUES (?, ?)
    `);

    Object.entries(defaultSettings).forEach(
      ([key, value]) => {
        insertSetting.run(
          key,
          JSON.stringify(value)
        );
      }
    );

    const scenes = [
      {
        id: 'home',
        name: 'Evdeyim',
        description: 'Yaşam alanlarını etkinleştir',
        icon: 'house',
        actions: [
          { deviceId: 'light-1', isOn: true },
          { deviceId: 'light-2', isOn: true }
        ]
      },
      {
        id: 'away',
        name: 'Evden Çıktım',
        description: 'Işıkları ve fanı kapat',
        icon: 'log-out',
        actions: [
          ...rooms.map((_, i) => ({
            deviceId: `light-${i + 1}`,
            isOn: false
          })),
          { deviceId: 'fan-1', isOn: false }
        ]
      },
      {
        id: 'sleep',
        name: 'Uyku Modu',
        description: 'Gece aydınlatmasına geç',
        icon: 'moon',
        actions: rooms.map((_, i) => ({
          deviceId: `light-${i + 1}`,
          isOn: i === 4
        }))
      },
      {
        id: 'all-on',
        name: 'Tüm Işıklar',
        description: 'Bütün aydınlatmaları aç',
        icon: 'lightbulb',
        actions: rooms.map((_, i) => ({
          deviceId: `light-${i + 1}`,
          isOn: true
        }))
      }
    ];

    const insertScene = db.prepare(`
      INSERT OR IGNORE INTO scenes
        (id, name, description, icon)
      VALUES (?, ?, ?, ?)
    `);

    const insertAction = db.prepare(`
      INSERT OR IGNORE INTO scene_actions
        (scene_id, device_id, is_on)
      VALUES (?, ?, ?)
    `);

    scenes.forEach(scene => {
      const result = insertScene.run(
        scene.id,
        scene.name,
        scene.description,
        scene.icon
      );

      if (result.changes > 0) {
        scene.actions.forEach(action => {
          insertAction.run(
            scene.id,
            action.deviceId,
            action.isOn ? 1 : 0
          );
        });
      }
    });

    const sensorCount = db.prepare(`
      SELECT COUNT(*) AS count
      FROM sensor_readings
    `).get() as { count: number };

    if (sensorCount.count === 0 && env.SIMULATION_MODE) {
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
        24.5,
        48,
        65,
        12,
        0,
        0,
        'simulation',
        now
      );
    }

    db.prepare(`
      INSERT INTO activities
        (id, title, description, severity, timestamp)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      randomUUID(),
      'Backend başlatıldı',
      'SmartHome sunucusu kullanıma hazır.',
      'info',
      now
    );
  });

  seed();

  console.log('[DATABASE] Initial data initialized.');
}
