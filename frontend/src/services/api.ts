
import axios from 'axios';

import type {
  Device,
  SensorData,
  SystemSettings,
  ActivityEvent,
  OperatingMode
} from '../types';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    'http://127.0.0.1:4000/api',

  timeout: 10000,

  headers: {
    'Content-Type': 'application/json'
  }
});

export const deviceAPI = {
  async getAll() {
    const response =
      await api.get<ApiResponse<Device[]>>('/devices');

    return response.data.data;
  },

  async getById(id: string) {
    const response =
      await api.get<ApiResponse<Device>>(`/devices/${id}`);

    return response.data.data;
  },

  async setState(id: string, isOn: boolean) {
    const response =
      await api.patch<ApiResponse<Device>>(
        `/devices/${id}/state`,
        { isOn }
      );

    return response.data.data;
  },

  async setMode(id: string, mode: OperatingMode) {
    const response =
      await api.patch<ApiResponse<Device>>(
        `/devices/${id}/mode`,
        { mode }
      );

    return response.data.data;
  },

  async setAllLights(isOn: boolean) {
    const response =
      await api.patch<ApiResponse<Device[]>>(
        '/devices/lights/all',
        { isOn }
      );

    return response.data.data;
  }
};

export const sensorAPI = {
  async getLatest() {
    const response =
      await api.get<ApiResponse<SensorData | null>>(
        '/sensors/latest'
      );

    return response.data.data;
  },

  async getHistory(limit = 300) {
    const response =
      await api.get<ApiResponse<SensorData[]>>(
        `/sensors/history?limit=${limit}`
      );

    return response.data.data;
  },

  async simulate(data: Partial<SensorData>) {
    const response =
      await api.post<ApiResponse<SensorData>>(
        '/sensors/simulate',
        data
      );

    return response.data.data;
  }
};

export const settingsAPI = {
  async getAll() {
    const response =
      await api.get<ApiResponse<SystemSettings>>(
        '/settings'
      );

    return response.data.data;
  }
};

export const activityAPI = {
  async getAll() {
    const response =
      await api.get<ApiResponse<ActivityEvent[]>>(
        '/activity'
      );

    return response.data.data;
  }
};

export const systemAPI = {
  async checkHealth() {
    const response = await api.get('/health');
    return response.data;
  }
};
