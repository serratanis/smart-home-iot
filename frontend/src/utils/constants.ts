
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
    description: 'DHT11, LDR, OLED ve dokunmatik ışık kontrolü',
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
    description: 'LDR, ses sensörü ve motorlu perde',
    icon: 'bed-double'
  },
  {
    id: 'bathroom',
    name: 'Banyo',
    description: 'Bu sürümde fiziksel sensör bağlanmadı',
    icon: 'bath'
  },
  {
    id: 'hallway',
    name: 'Koridor',
    description: 'PIR hareket takibi',
    icon: 'lamp'
  },
  {
    id: 'entrance',
    name: 'Giriş',
    description: 'SG90 kapı, HC-SR04 mesafe ve MPU6050 sarsıntı',
    icon: 'door-open'
  },
  {
    id: 'garden',
    name: 'Bahçe',
    description: 'LDR ve BMP280 dış ortam ölçümü',
    icon: 'trees'
  },
  {
    id: 'dining-room',
    name: 'Yemek Odası',
    description: 'Bu sürümde fiziksel aydınlatma bağlı değil',
    icon: 'utensils'
  }
];

export const INITIAL_DEVICES: Device[] = [
  ...ROOMS.map((room, index): Device => ({
    id: `light-${index + 1}`,
    name: `${room.name} Işığı`,
    room: room.id,
    type: 'light',
    isOn: false,
    online: false,
    virtual: index !== 0,
    mode: index === 6 ? 'automatic' : 'manual',
    lastUpdated: new Date().toISOString()
  })),
  {
    id: 'fan-1',
    name: 'Havalandırma',
    room: 'kitchen',
    type: 'fan',
    isOn: false,
    online: false,
    mode: 'automatic',
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'door-1',
    name: 'Giriş Kapısı',
    room: 'entrance',
    type: 'door',
    isOn: false,
    online: false,
    mode: 'manual',
    lastUpdated: new Date().toISOString()
  },
  {
    id: 'curtain-1', name: 'Otomatik Perde', room: 'bedroom', type: 'curtain',
    isOn: false, online: false, mode: 'automatic', lastUpdated: new Date().toISOString()
  },
  {
    id: 'alarm-1',
    name: 'Güvenlik Alarmı',
    room: 'entrance',
    type: 'alarm',
    virtual: true,
    isOn: false,
    online: false,
    mode: 'automatic',
    lastUpdated: new Date().toISOString()
  }
];

export const INITIAL_SENSORS: SensorData = {
  temperature: NaN,
  humidity: NaN,
  lightLevel: NaN,
  gasLevel: NaN,
  source: null,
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
