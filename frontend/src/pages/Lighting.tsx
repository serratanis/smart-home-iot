
import { useState } from 'react';

import {
  Lightbulb,
  Sun,
  Moon,
  Power,
  Zap,
  Settings2,
  House,
  Trees,
  Activity,
  SlidersHorizontal,
  Sparkles,
  Info
} from 'lucide-react';

import { useHomeStore } from '../store/homeStore';
import { ROOMS } from '../utils/constants';

import type { Device } from '../types';

import {
  evaluateAutomations
} from '../services/automation';

import '../styles/lighting.css';

export default function Lighting() {
  const {
    devices,
    sensors,
    settings,
    setDeviceState,
    setDeviceMode,
    updateSensors,
    updateSettings,
    addActivity
  } = useHomeStore();

  const [filter, setFilter] =
    useState<'all' | 'indoor' | 'outdoor'>('all');

  const lights = devices.filter(
    device => device.type === 'light'
  );

  const activeLights = lights.filter(
    device => device.isOn
  );

  const outdoorLights = lights.filter(
    device =>
      device.room === 'garden' ||
      device.room === 'outdoor'
  );

  const indoorLights = lights.filter(
    device =>
      device.room !== 'garden' &&
      device.room !== 'outdoor'
  );

  const gardenLight = devices.find(
    device => device.id === 'light-7'
  );

  const visibleLights =
    filter === 'indoor'
      ? indoorLights
      : filter === 'outdoor'
        ? outdoorLights
        : lights;

  const isDark =
    sensors.lightLevel < settings.lightThreshold;

  const percentage = lights.length
    ? Math.round(activeLights.length / lights.length * 100)
    : 0;

  function controlLights(
    selectedLights: Device[],
    isOn: boolean
  ) {
    selectedLights.forEach(device => {
      setDeviceMode(device.id, 'manual');
      setDeviceState(device.id, isOn);
    });
  }

  function manualToggle(device: Device) {
    setDeviceMode(device.id, 'manual');
    setDeviceState(device.id, !device.isOn);
  }

  function simulateEnvironment(
    environment: 'day' | 'night'
  ) {
    if (!settings.simulationMode) return;

    updateSensors({
      lightLevel: environment === 'day' ? 90 : 5
    });

    addActivity(
      'Ortam simülasyonu',
      environment === 'day'
        ? 'Gündüz ortamı oluşturuldu.'
        : 'Gece ortamı oluşturuldu.',
      'info'
    );

    evaluateAutomations();
  }

  function activateLightingScene(
    scene: 'day' | 'night' | 'all' | 'off'
  ) {
    lights.forEach(device => {
      let isOn = false;

      if (scene === 'all') {
        isOn = true;
      }

      if (scene === 'day') {
        isOn =
          device.room === 'living-room' ||
          device.room === 'kitchen';
      }

      if (scene === 'night') {
        isOn =
          device.room === 'hallway' ||
          device.room === 'garden' ||
          device.room === 'entrance';
      }

      setDeviceMode(device.id, 'manual');
      setDeviceState(device.id, isOn);
    });

    const labels = {
      day: 'Gündüz Modu',
      night: 'Gece Modu',
      all: 'Tüm Işıklar',
      off: 'Tümünü Kapat'
    };

    addActivity(
      'Aydınlatma senaryosu',
      `${labels[scene]} etkinleştirildi.`,
      'success'
    );
  }

  return (
    <div className="lighting-page">

      <section className="welcome-section">
        <div>
          <div className="eyebrow">
            <Lightbulb size={15} />
            INTELLIGENT LIGHTING SYSTEM
          </div>

          <h1>Aydınlatma Yönetimi</h1>

          <p>
            Evinizin aydınlatmasını kişiselleştirin,
            otomatikleştirin ve kontrol edin.
          </p>
        </div>

        <div className="welcome-decoration">
          <Lightbulb size={80} strokeWidth={1} />
        </div>
      </section>

      <div className="lighting-summary">

        <div className="panel lighting-stat">
          <div className="metric-icon yellow">
            <Lightbulb size={23} />
          </div>

          <small>Aktif Aydınlatma</small>
          <h2>{activeLights.length}/{lights.length}</h2>

          <div className="lighting-progress">
            <div style={{ width: `${percentage}%` }} />
          </div>

          <span>%{percentage} kullanım</span>
        </div>

        <div className="panel lighting-stat">
          <div className="metric-icon purple">
            <House size={23} />
          </div>

          <small>İç Mekân</small>

          <h2>
            {indoorLights.filter(d => d.isOn).length}
            /{indoorLights.length}
          </h2>

          <span>İç mekân aydınlatmaları</span>
        </div>

        <div className="panel lighting-stat">
          <div className="metric-icon green">
            <Trees size={23} />
          </div>

          <small>Dış Mekân</small>

          <h2>
            {outdoorLights.filter(d => d.isOn).length}
            /{outdoorLights.length}
          </h2>

          <span>Bahçe ve dış alan</span>
        </div>

        <div className="panel lighting-stat">
          <div className="metric-icon blue">
            {isDark ? <Moon size={23} /> : <Sun size={23} />}
          </div>

          <small>Ortam Işık Seviyesi</small>
          <h2>%{sensors.lightLevel}</h2>

          <span>
            {isDark ? 'Karanlık ortam' : 'Aydınlık ortam'}
          </span>
        </div>

      </div>

      <section className="panel">
        <div className="section-heading">
          <div>
            <h2>Aydınlatma Senaryoları</h2>
            <p className="muted">
              Tek dokunuşla evinizin atmosferini değiştirin.
            </p>
          </div>

          <Sparkles size={23} color="#818cf8" />
        </div>

        <div className="lighting-scenes">

          {([
            {
              id: 'day',
              name: 'Gündüz Modu',
              description: 'Yaşam alanlarını aydınlat',
              icon: Sun,
              color: 'day'
            },
            {
              id: 'night',
              name: 'Gece Modu',
              description: 'Gece geçiş alanlarını aydınlat',
              icon: Moon,
              color: 'night'
            },
            {
              id: 'all',
              name: 'Tüm Işıklar',
              description: 'Bütün ışıkları etkinleştir',
              icon: Lightbulb,
              color: 'all'
            },
            {
              id: 'off',
              name: 'Tümünü Kapat',
              description: 'Aydınlatmaları devre dışı bırak',
              icon: Power,
              color: 'off'
            }
          ] as const).map(scene => (
            <button
              key={scene.id}
              className={`lighting-scene ${scene.color}`}
              onClick={() =>
                activateLightingScene(scene.id)
              }
            >
              <scene.icon size={28} />
              <strong>{scene.name}</strong>
              <small>{scene.description}</small>
            </button>
          ))}

        </div>
      </section>

      <div className="lighting-layout">

        <section className="panel">

          <div className="section-heading">
            <div>
              <h2>Oda Aydınlatmaları</h2>

              <p className="muted">
                {visibleLights.length} aydınlatma bölgesi
              </p>
            </div>

            <SlidersHorizontal
              size={20}
              color="#818cf8"
            />
          </div>

          <div className="lighting-filters">

            {([
              { id: 'all', name: 'Tümü' },
              { id: 'indoor', name: 'İç Mekân' },
              { id: 'outdoor', name: 'Dış Mekân' }
            ] as const).map(item => (
              <button
                key={item.id}
                className={
                  filter === item.id ? 'selected' : ''
                }
                onClick={() => setFilter(item.id)}
              >
                {item.name}
              </button>
            ))}

          </div>

          <div className="lighting-bulk-actions">
            <button
              className="secondary-button"
              onClick={() =>
                controlLights(visibleLights, true)
              }
            >
              <Sun size={15} />
              Gösterilenleri aç
            </button>

            <button
              className="secondary-button"
              onClick={() =>
                controlLights(visibleLights, false)
              }
            >
              <Power size={15} />
              Gösterilenleri kapat
            </button>
          </div>

          <div className="lighting-room-grid">

            {visibleLights.map(device => (
              <article
                key={device.id}
                className={`lighting-room-card ${
                  device.isOn ? 'illuminated' : ''
                }`}
              >

                <div className="lighting-room-top">
                  <div className="lighting-lamp">
                    <Lightbulb size={29} />
                  </div>

                  <button
                    className={`toggle ${
                      device.isOn ? 'on' : ''
                    }`}
                    role="switch"
                    aria-checked={device.isOn}
                    aria-label={device.name}
                    onClick={() => manualToggle(device)}
                  >
                    <span />
                  </button>
                </div>

                <h3>
                  {ROOMS.find(
                    room => room.id === device.room
                  )?.name}
                </h3>

                <div className="lighting-room-status">
                  <span>
                    {device.isOn ? '● Açık' : '○ Kapalı'}
                  </span>

                  <small>{device.id.toUpperCase()}</small>
                </div>

                <div className="lighting-room-footer">

                  {device.mode === 'automatic'
                    ? <Zap size={15} />
                    : <Settings2 size={15} />}

                  <span>
                    {device.mode === 'automatic'
                      ? 'Otomatik Mod'
                      : 'Manuel Mod'}
                  </span>

                  {device.room === 'garden' && (
                    <button
                      className="secondary-button"
                      onClick={() => {
                        setDeviceMode(
                          device.id,
                          device.mode === 'manual'
                            ? 'automatic'
                            : 'manual'
                        );

                        evaluateAutomations();
                      }}
                    >
                      Mod değiştir
                    </button>
                  )}

                </div>

              </article>
            ))}

          </div>
        </section>

        <aside className="lighting-sidebar">

          <section className="panel">
            <div className="section-heading">
              <h2>Akıllı Bahçe Işığı</h2>
              <Zap size={21} color="#facc15" />
            </div>

            <p className="muted">
              LDR sensörüyle ortam ışığına göre
              otomatik aydınlatma.
            </p>

            <div className="lighting-auto-row">
              <div>
                <strong>Otomatik Mod</strong>
                <small>Bahçe ışığı kontrolü</small>
              </div>

              <button
                className={`toggle ${
                  gardenLight?.mode === 'automatic'
                    ? 'on'
                    : ''
                }`}
                role="switch"
                aria-label="Bahçe otomasyonu"
                aria-checked={
                  gardenLight?.mode === 'automatic'
                }
                onClick={() => {
                  setDeviceMode(
                    'light-7',
                    gardenLight?.mode === 'automatic'
                      ? 'manual'
                      : 'automatic'
                  );

                  evaluateAutomations();
                }}
              >
                <span />
              </button>
            </div>

            <div className="lighting-gauge">
              <div className="lighting-gauge-value">
                {isDark
                  ? <Moon size={35} />
                  : <Sun size={35} />}

                <strong>{sensors.lightLevel}%</strong>

                <span>
                  {isDark ? 'Karanlık' : 'Aydınlık'}
                </span>
              </div>

              <div className="environment-track">
                <div
                  className="environment-fill"
                  style={{
                    width: `${sensors.lightLevel}%`
                  }}
                />

                <div
                  className="threshold-marker"
                  style={{
                    left: `${settings.lightThreshold}%`
                  }}
                />
              </div>

              <div className="environment-labels">
                <span>Karanlık</span>
                <span>Aydınlık</span>
              </div>
            </div>

            <div className="lighting-threshold">

              <label htmlFor="light-threshold">
                Karanlık algılama eşiği

                <strong>
                  %{settings.lightThreshold}
                </strong>
              </label>

              <input
                id="light-threshold"
                type="range"
                min="5"
                max="90"
                step="1"
                value={settings.lightThreshold}
                onChange={event => {
                  updateSettings({
                    lightThreshold:
                      Number(event.target.value)
                  });

                  evaluateAutomations();
                }}
              />

              <p className="muted">
                Işık seviyesi bu değerin altına düşerse
                bahçe ışığı otomatik açılır.
              </p>
            </div>

            <div className="lighting-rule-info">
              <Info size={19} />

              <span>
                Açılma: %{settings.lightThreshold} altı.
                Kapanma: %
                {Math.min(100, settings.lightThreshold + 5)}
                ve üzeri.
              </span>
            </div>

            <div className="lighting-auto-row">
              <div>
                <strong>Bahçe Işığı</strong>

                <small>
                  {gardenLight?.isOn ? 'Açık' : 'Kapalı'}
                </small>
              </div>

              <Lightbulb
                size={24}
                color={
                  gardenLight?.isOn
                    ? '#facc15'
                    : '#64748b'
                }
              />
            </div>

            {!settings.automationEnabled && (
              <p className="danger">
                Genel otomasyon sistemi kapalı.
              </p>
            )}

          </section>

          <section className="panel">
            <div className="section-heading">
              <h2>Ortam Simülasyonu</h2>
              <Activity size={20} color="#818cf8" />
            </div>

            <p className="muted">
              Fiziksel sensör olmadan otomatik
              aydınlatmayı test edin.
            </p>

            <div className="environment-actions">

              <button
                disabled={!settings.simulationMode}
                onClick={() =>
                  simulateEnvironment('day')
                }
              >
                <Sun size={27} />
                <strong>Gündüz</strong>
                <small>%90 ışık</small>
              </button>

              <button
                disabled={!settings.simulationMode}
                onClick={() =>
                  simulateEnvironment('night')
                }
              >
                <Moon size={27} />
                <strong>Gece</strong>
                <small>%5 ışık</small>
              </button>

            </div>

            <div className="lighting-threshold">
              <label htmlFor="simulate-light">
                Sanal LDR değeri

                <strong>
                  %{sensors.lightLevel}
                </strong>
              </label>

              <input
                id="simulate-light"
                type="range"
                min="0"
                max="100"
                disabled={!settings.simulationMode}
                value={sensors.lightLevel}
                onChange={event => {
                  updateSensors({
                    lightLevel:
                      Number(event.target.value)
                  });

                  evaluateAutomations();
                }}
              />
            </div>

          </section>

        </aside>
      </div>
    </div>
  );
}
