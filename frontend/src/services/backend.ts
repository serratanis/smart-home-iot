
import { useHomeStore } from '../store/homeStore';

import {
  deviceAPI,
  sensorAPI,
  settingsAPI,
  activityAPI
} from './api';

import {
  socket,
  connectSocket,
  disconnectSocket
} from './websocket';

import type {
  Device,
  SensorData
} from '../types';

let started = false;
let generation = 0;

let requestQueue: Promise<void> = Promise.resolve();

function enqueue(task: () => Promise<void>) {
  const currentGeneration = generation;

  requestQueue = requestQueue
    .then(async () => {
      if (
        !started ||
        currentGeneration !== generation
      ) return;

      await task();
    })
    .catch(error => {
      console.error('[BACKEND ERROR]', error);

      useHomeStore.getState().addActivity(
        'Backend bağlantı hatası',
        'İşlem sunucuya gönderilemedi.',
        'warning'
      );
    });
}

function replaceDevice(device: Device) {
  useHomeStore.setState(state => ({
    devices: state.devices.map(item =>
      item.id === device.id ? device : item
    )
  }));
}

function receiveDevices(devices: Device[]) {
  useHomeStore.setState({ devices });
}

function receiveSensor(sensor: SensorData | null) {
  if (!sensor) return;

  useHomeStore.setState(state => {
    const exists = state.sensorHistory.some(
      item => item.timestamp === sensor.timestamp
    );

    const history = exists
      ? state.sensorHistory
      : [...state.sensorHistory, sensor]
          .sort((a, b) =>
            a.timestamp.localeCompare(b.timestamp)
          )
          .slice(-300);

    const isNewer =
      !state.sensors.timestamp ||
      sensor.timestamp >= state.sensors.timestamp;

    return {
      sensors: isNewer ? sensor : state.sensors,
      sensorHistory: history
    };
  });
}

let refreshing = false;

async function refreshActivities() {
  if (refreshing || !started) return;

  refreshing = true;

  try {
    const activities = await activityAPI.getAll();

    if (started) {
      useHomeStore.setState({ activities });
    }
  } catch (error) {
    console.error('[ACTIVITY ERROR]', error);
  } finally {
    refreshing = false;
  }
}

async function loadInitialData() {
  const currentGeneration = generation;

  try {
    const [
      devices,
      sensors,
      sensorHistory,
      settings,
      activities
    ] = await Promise.all([
      deviceAPI.getAll(),
      sensorAPI.getLatest(),
      sensorAPI.getHistory(),
      settingsAPI.getAll(),
      activityAPI.getAll()
    ]);

    if (
      !started ||
      currentGeneration !== generation
    ) return;

    useHomeStore.setState(state => ({
      devices,
      sensors: sensors ?? state.sensors,
      sensorHistory,
      settings,
      activities
    }));

    console.log('[BACKEND] Initial data loaded.');
  } catch (error) {
    console.error('[BACKEND INIT ERROR]', error);
  }
}

function onConnect() {
  console.log('[SOCKET] Backend connected.');

  void loadInitialData();
}

function onDisconnect() {
  console.warn('[SOCKET] Backend disconnected.');
}

function onConnectError(error: Error) {
  console.error('[SOCKET ERROR]', error.message);
}

function onSensorUpdate(sensor: SensorData | null) {
  receiveSensor(sensor);

  void refreshActivities();
}

export function startBackend() {
  if (started) return;

  started = true;
  generation++;

  // Mevcut store fonksiyonlarini backend'e bagla.
  useHomeStore.setState({

    toggleDevice: id => {
      enqueue(async () => {
        const current = await deviceAPI.getById(id);

        const device = await deviceAPI.setState(
          id,
          !current.isOn
        );

        replaceDevice(device);

        await refreshActivities();
      });
    },

    setDeviceState: (id, isOn) => {
      enqueue(async () => {
        const device = await deviceAPI.setState(
          id,
          isOn
        );

        replaceDevice(device);

        await refreshActivities();
      });
    },

    setDeviceMode: (id, mode) => {
      enqueue(async () => {
        const device = await deviceAPI.setMode(
          id,
          mode
        );

        replaceDevice(device);
      });
    },

    setAllLights: isOn => {
      enqueue(async () => {
        const devices =
          await deviceAPI.setAllLights(isOn);

        receiveDevices(devices);

        await refreshActivities();
      });
    },

    updateSensors: data => {
      enqueue(async () => {
        const payload = {
          temperature: data.temperature,
          humidity: data.humidity,
          lightLevel: data.lightLevel,
          gasLevel: data.gasLevel,
          motionDetected: data.motionDetected,
          gasDetected: data.gasDetected
        };

        const sensor =
          await sensorAPI.simulate(payload);

        receiveSensor(sensor);

        receiveDevices(await deviceAPI.getAll());

        await refreshActivities();
      });
    },

    activateScene: id => {
      enqueue(async () => {
        const scene = useHomeStore
          .getState()
          .scenes.find(item => item.id === id);

        if (!scene) return;

        for (const action of scene.actions) {
          const device = await deviceAPI.setState(
            action.deviceId,
            action.isOn
          );

          replaceDevice(device);
        }

        await refreshActivities();
      });
    }
  });

  socket.on('connect', onConnect);
  socket.on('disconnect', onDisconnect);
  socket.on('connect_error', onConnectError);

  socket.on('devices:update', receiveDevices);
  socket.on('sensors:update', onSensorUpdate);

  connectSocket();

  void loadInitialData();
}

export function stopBackend() {
  if (!started) return;

  started = false;
  generation++;

  socket.off('connect', onConnect);
  socket.off('disconnect', onDisconnect);
  socket.off('connect_error', onConnectError);

  socket.off('devices:update', receiveDevices);
  socket.off('sensors:update', onSensorUpdate);

  disconnectSocket();
}
