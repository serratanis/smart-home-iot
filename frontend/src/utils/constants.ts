
import type {
  Room,
  Device,
  SystemSettings,
  SensorData,
  Scene
} from '../types';

export const ROOMS: Room[] = [
  {
    id: 'living-room',
    name: 'Salon',
    description: 'Aydınlatma ve iklim kontrolü',
    icon: 'sofa'
  },
  {
    id: 'kitchen',
    name: 'Mutfak',
    description: 'Gaz algılama ve havalandırma',
    icon: 'cooking-pot'
  },
  {
    id: 'bedroom',
    name: 'Yatak Odası',
    description: 'Akıllı aydınlatma',
    icon: 'bed-double'
  },
  {
    id: 'bathroom',
    name: 'Banyo',
    description: 'Hareket kontrollü aydınlatma',
    icon: 'bath'
  },
  {
    id: 'hallway',
    name: 'Koridor',
    description: 'Koridor aydınlatması',
    icon: 'lamp'
  },
  {
    id: 'entrance',
    name: 'Giriş',
    description: 'Otomatik kapı kontrolü',
    icon: 'door-open'
  },
  {
    id: 'garden',
    name: 'Bahçe',
    description: 'Otomatik gece aydınlatması',
    icon: 'trees'
  },
  {
    id: 'outdoor',
    name: 'Dış Alan',
    description: 'Dış ortam aydınlatması',
    icon: 'sun'
  }
];

export const INITIAL_DEVICES: Device[] = [
  ...ROOMS.map((room, index): Device => ({
    id: `light-${index + 1}`,
    name: `${room.name} Işığı`,
    room: room.id,
    type: 'light',
    isOn: false,
    online: true,
    mode: 'manual',
    lastUpdated: new Date().toISOString()
  })),
  {
    id: 'fan-1',
    name: 'Havalandırma',
    room: 'kitchen',
    type: 'fan',
    isOn: false,
    online: true,
    mode: 'automatic',
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'door-1',
    name: 'Giriş Kapısı',
    room: 'entrance',
    type: 'door',
    isOn: false,
    online: true,
    mode: 'manual',
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'alarm-1',
    name: 'Güvenlik Alarmı',
    room: 'entrance',
    type: 'alarm',
    isOn: false,
    online: true,
    mode: 'automatic',
    lastUpdated: new Date().toISOString()
  }
];

export const INITIAL_SENSORS: SensorData = {
  temperature: 24.5,
  humidity: 48,
  lightLevel: 65,
  gasLevel: 12,
  motionDetected: false,
  gasDetected: false,
  timestamp: new Date().toISOString()
};

export const INITIAL_SETTINGS: SystemSettings = {
  homeName: 'My Smart Home',
  simulationMode: true,
  securityEnabled: true,
  automationEnabled: true,
  fanOnTemperature: 28,
  fanOffTemperature: 26,
  gasThreshold: 70,
  lightThreshold: 25,
  theme: 'dark'
};

export const SCENES: Scene[] = [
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
    description: 'Aydınlatmaları ve fanı kapat',
    icon: 'log-out',
    actions: [
      ...ROOMS.map((_, i) => ({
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
    actions: ROOMS.map((_, i) => ({
      deviceId: `light-${i + 1}`,
      isOn: i === 4
    }))
  },
  {
    id: 'all-on',
    name: 'Tüm Işıklar',
    description: 'Bütün aydınlatmaları aç',
    icon: 'lightbulb',
    actions: ROOMS.map((_, i) => ({
      deviceId: `light-${i + 1}`,
      isOn: true
    }))
  }
];
