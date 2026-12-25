import { uid } from '../utils/format';

import { create } from 'zustand';

import type {
  Device,
  SensorData,
  SystemSettings,
  ActivityEvent,
  EventSeverity,
  AutomationRule,
  Scene,
  ConnectionStatus,
  OperatingMode
} from '../types';

import {
  INITIAL_DEVICES,
  INITIAL_SENSORS,
  INITIAL_SETTINGS,
  SCENES
} from '../utils/constants';

interface HomeStore {
  devices: Device[];
  sensors: SensorData;
  settings: SystemSettings;
  activities: ActivityEvent[];
  sensorHistory: SensorData[];
  automations: AutomationRule[];
  scenes: Scene[];
  connection: ConnectionStatus;

  toggleDevice: (id: string) => void;
  setDeviceState: (id: string, isOn: boolean) => void;
  setAllLights: (isOn: boolean) => void;
  updateSensors: (data: Partial<SensorData>) => void;
  updateSettings: (settings: Partial<SystemSettings>) => void;
  activateScene: (id: string) => void;
  toggleAutomation: (id: string) => void;
  addAutomation: (rule: AutomationRule) => void;
  removeAutomation: (id: string) => void;
  setDeviceMode: (id: string, mode: OperatingMode) => void;
  addScene: (scene: Scene) => void;
  removeScene: (id: string) => void;
  addActivity: (
    title: string,
    description: string,
    severity?: EventSeverity
  ) => void;
  clearActivities: () => void;
}

export const useHomeStore = create<HomeStore>((set, get) => ({
  devices: INITIAL_DEVICES,
  sensors: INITIAL_SENSORS,
  settings: INITIAL_SETTINGS,
  activities: [],
  sensorHistory: [INITIAL_SENSORS],
  automations: [],
  scenes: SCENES,

  connection: {
    connected: false,
    ipAddress: null,
    latency: null,
    firmwareVersion: '0.1.0',
    lastSeen: null
  },

  setDeviceMode: (id, mode) => {
    const device = get().devices.find(d => d.id === id);

    if (!device || device.mode === mode) return;

    set(state => ({
      devices: state.devices.map(d =>
        d.id === id
          ? {
              ...d,
              mode,
              lastUpdated: new Date().toISOString()
            }
          : d
      )
    }));

    get().addActivity(
      'Cihaz çalışma modu değiştirildi',
      `${device.name}: ${
        mode === 'automatic' ? 'Otomatik' : 'Manuel'
      }`,
      'info'
    );
  },

  toggleDevice: (id) => {
    const device = get().devices.find(d => d.id === id);

    if (!device) return;

    get().setDeviceState(id, !device.isOn);
  },

  setDeviceState: (id, isOn) => {
    const device = get().devices.find(d => d.id === id);

    if (!device || device.isOn === isOn) return;

    set(state => ({
      devices: state.devices.map(d =>
        d.id === id
          ? {
              ...d,
              isOn,
              lastUpdated: new Date().toISOString()
            }
          : d
      )
    }));

    get().addActivity(
      device.name,
      isOn ? 'Cihaz etkinleştirildi.' : 'Cihaz kapatıldı.',
      'success'
    );
  },

  setAllLights: (isOn) => {
    set(state => ({
      devices: state.devices.map(d =>
        d.type === 'light'
          ? {
              ...d,
              isOn,
              lastUpdated: new Date().toISOString()
            }
          : d
      )
    }));

    get().addActivity(
      'Toplu aydınlatma kontrolü',
      isOn ? 'Tüm ışıklar açıldı.' : 'Tüm ışıklar kapatıldı.',
      'success'
    );
  },

  updateSensors: (data) => {
    const updatedSensors = {
      ...get().sensors,
      ...data,
      timestamp: new Date().toISOString()
    };

    set(state => ({
      sensors: updatedSensors,
      sensorHistory: [
        ...state.sensorHistory,
        updatedSensors
      ].slice(-300)
    }));
  },

  updateSettings: (newSettings) => {
    set(state => ({
      settings: {
        ...state.settings,
        ...newSettings
      }
    }));
  },
addScene: (scene) => {
  set(state => ({
    scenes: [...state.scenes, scene]
  }));
},

removeScene: (id) => {
  set(state => ({
    scenes: state.scenes.filter(scene => scene.id !== id)
  }));
},
  activateScene: (id) => {
    const scene = get().scenes.find(s => s.id === id);

    if (!scene) return;

    scene.actions.forEach(action => {
      get().setDeviceState(
        action.deviceId,
        action.isOn
      );
    });

    get().addActivity(
      'Senaryo etkinleştirildi',
      scene.name,
      'success'
    );
  },

  toggleAutomation: (id) => {
    set(state => ({
      automations: state.automations.map(rule =>
        rule.id === id
          ? { ...rule, enabled: !rule.enabled }
          : rule
      )
    }));
  },

  addAutomation: (rule) => {
    set(state => ({
      automations: [...state.automations, rule]
    }));
  },

  removeAutomation: (id) => {
    set(state => ({
      automations: state.automations.filter(
        rule => rule.id !== id
      )
    }));
  },

  addActivity: (
    title,
    description,
    severity = 'info'
  ) => {
    const event: ActivityEvent = {
      id: uid(),
      title,
      description,
      severity,
      timestamp: new Date().toISOString()
    };

    set(state => ({
      activities: [event, ...state.activities].slice(0, 200)
    }));
  },

  clearActivities: () => set({ activities: [] })
}));
