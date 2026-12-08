
export type DeviceType =
  | 'light'
  | 'fan'
  | 'door'
  | 'alarm';

export type RoomId =
  | 'living-room'
  | 'kitchen'
  | 'bedroom'
  | 'bathroom'
  | 'hallway'
  | 'entrance'
  | 'garden'
  | 'outdoor';

export type OperatingMode = 'manual' | 'automatic';

export interface Device {
  id: string;
  name: string;
  room: RoomId;
  type: DeviceType;
  isOn: boolean;
  online: boolean;
  mode: OperatingMode;
  lastUpdated: string;
}

export interface SensorData {
  temperature: number;
  humidity: number;
  lightLevel: number;
  gasLevel: number;
  motionDetected: boolean;
  gasDetected: boolean;
  timestamp: string;
}

export interface Room {
  id: RoomId;
  name: string;
  description: string;
  icon: string;
}

export type EventSeverity =
  | 'info'
  | 'success'
  | 'warning'
  | 'critical';

export interface ActivityEvent {
  id: string;
  title: string;
  description: string;
  severity: EventSeverity;
  timestamp: string;
}

export interface AutomationRule {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  sensor: 'temperature' | 'humidity' | 'lightLevel' | 'gasLevel' | 'motionDetected';
  operator: 'greater' | 'less' | 'equal';
  threshold: number;
  deviceId: string;
  action: 'on' | 'off';
}

export interface Scene {
  id: string;
  name: string;
  description: string;
  icon: string;
  actions: {
    deviceId: string;
    isOn: boolean;
  }[];
}

export interface SystemSettings {
  homeName: string;
  simulationMode: boolean;
  securityEnabled: boolean;
  automationEnabled: boolean;
  fanOnTemperature: number;
  fanOffTemperature: number;
  gasThreshold: number;
  lightThreshold: number;
  theme: 'dark' | 'light';
}

export interface ConnectionStatus {
  connected: boolean;
  ipAddress: string | null;
  latency: number | null;
  firmwareVersion: string;
  lastSeen: string | null;
}
