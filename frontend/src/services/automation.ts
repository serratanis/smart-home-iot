
import { useHomeStore } from '../store/homeStore';

let automationTimer: ReturnType<typeof setInterval> | null = null;

export function evaluateAutomations() {
  const state = useHomeStore.getState();
  const { settings, sensors, devices } = state;

  if (!settings.simulationMode) return;

  function control(
    id: string,
    isOn: boolean,
    reason: string
  ) {
    const device = useHomeStore
      .getState()
      .devices.find(d => d.id === id);

    if (!device || device.isOn === isOn) return;

    state.setDeviceState(id, isOn);

    state.addActivity(
      'Otomatik kontrol',
      `${device.name}: ${reason}`,
      'info'
    );
  }

  // Simüle edilmiş güvenlik sistemi
  const gasDanger =
    sensors.gasDetected ||
    sensors.gasLevel >= settings.gasThreshold;

  const motionDanger =
    settings.securityEnabled &&
    sensors.motionDetected;

  const alarm = devices.find(d => d.id === 'alarm-1');

  if (alarm?.mode === 'automatic') {
    control(
      'alarm-1',
      gasDanger || motionDanger,
      gasDanger || motionDanger
        ? 'Güvenlik uyarısı algılandı.'
        : 'Uyarı sona erdi.'
    );
  }

  if (!settings.automationEnabled) return;

  // Bahçe aydınlatması
  const garden = devices.find(d => d.id === 'light-7');

  if (garden?.mode === 'automatic') {
    if (sensors.lightLevel < settings.lightThreshold) {
      control('light-7', true, 'Ortam karanlık.');
    } else if (
      sensors.lightLevel >= settings.lightThreshold + 5
    ) {
      control('light-7', false, 'Ortam aydınlık.');
    }
  }

  // Otomatik sıcaklık kontrolü
  const fan = devices.find(d => d.id === 'fan-1');

  if (fan?.mode === 'automatic') {
    if (sensors.temperature >= settings.fanOnTemperature) {
      control('fan-1', true, 'Sıcaklık yükseldi.');
    } else if (
      sensors.temperature <= settings.fanOffTemperature
    ) {
      control('fan-1', false, 'Sıcaklık normale döndü.');
    }
  }

  // Kullanıcı tanımlı otomasyon kuralları
  const handledDevices = new Set<string>();

  for (const rule of state.automations) {
    if (!rule.enabled) continue;

    const device = devices.find(d => d.id === rule.deviceId);

    if (!device || device.mode !== 'automatic') continue;

    // Yerleşik güvenlik ve kontrol kurallarını koru
    if (['alarm-1', 'door-1', 'fan-1', 'light-7']
      .includes(device.id)) continue;

    if (handledDevices.has(device.id)) continue;

    const value = Number(sensors[rule.sensor]);

    const matches =
      rule.operator === 'greater'
        ? value > rule.threshold
        : rule.operator === 'less'
          ? value < rule.threshold
          : value === rule.threshold;

    if (matches) {
      handledDevices.add(device.id);

      control(
        rule.deviceId,
        rule.action === 'on',
        rule.name
      );
    }
  }
}

export function startAutomation() {
  if (automationTimer !== null) return;

  evaluateAutomations();

  automationTimer = setInterval(
    evaluateAutomations,
    1000
  );
}

export function stopAutomation() {
  if (automationTimer !== null) {
    clearInterval(automationTimer);
    automationTimer = null;
  }
}
