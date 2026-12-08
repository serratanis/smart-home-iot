
import { useHomeStore } from '../store/homeStore';

let simulationTimer: ReturnType<typeof setInterval> | null = null;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function startSimulation() {
  if (simulationTimer !== null) return;

  useHomeStore.getState().addActivity(
    'Simülasyon başlatıldı',
    'Sanal sensör sistemi aktif.',
    'info'
  );

  simulationTimer = setInterval(() => {
    const state = useHomeStore.getState();

    if (!state.settings.simulationMode) return;

    const current = state.sensors;

    state.updateSensors({
      temperature: Number(
        clamp(
          current.temperature + (Math.random() - 0.5) * 0.6,
          18,
          35
        ).toFixed(1)
      ),

      humidity: Math.round(
        clamp(
          current.humidity + (Math.random() - 0.5) * 3,
          25,
          80
        )
      ),

      lightLevel: Math.round(
        clamp(
          current.lightLevel + (Math.random() - 0.5) * 8,
          0,
          100
        )
      )
    });

  }, 3000);
}

export function stopSimulation() {
  if (simulationTimer !== null) {
    clearInterval(simulationTimer);
    simulationTimer = null;
  }
}

export function simulateGasAlert() {
  const state = useHomeStore.getState();

  state.updateSensors({
    gasLevel: 90,
    gasDetected: true
  });

  state.addActivity(
    'Gaz uyarısı',
    'Simülasyon: yüksek gaz seviyesi algılandı.',
    'critical'
  );
}

export function simulateMotion() {
  const state = useHomeStore.getState();

  state.updateSensors({
    motionDetected: true
  });

  state.addActivity(
    'Hareket algılandı',
    'Simülasyon: hareket sensörü tetiklendi.',
    'warning'
  );
}

export function resetSimulationAlerts() {
  useHomeStore.getState().updateSensors({
    gasLevel: 12,
    gasDetected: false,
    motionDetected: false
  });
}
