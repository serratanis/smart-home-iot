import { numberText } from '../utils/format';

import {
  ShieldCheck, ShieldOff, Siren,
  DoorOpen, Wind, ScanLine,
  AlertTriangle, Activity
} from 'lucide-react';

import { useHomeStore } from '../store/homeStore';

import {
  simulateGasAlert,
  simulateMotion,
  resetSimulationAlerts
} from '../services/simulation';

import { evaluateAutomations } from '../services/automation';

import '../styles/modules.css';

export default function Security() {
  const {
    sensors, devices, settings, activities,
    updateSettings, setDeviceMode,
    toggleDevice, addActivity
  } = useHomeStore();

  const alarm = devices.find(d => d.id === 'alarm-1');
  const door = devices.find(d => d.id === 'door-1');

  const gasDanger =
    sensors.gasDetected ||
    (settings.simulationMode && sensors.gasLevel >= settings.gasThreshold);

  const securityEvents = activities.filter(
    event =>
      event.severity === 'warning' ||
      event.severity === 'critical'
  );

  function toggleSecurity() {
    const enabled = !settings.securityEnabled;

    updateSettings({ securityEnabled: enabled });

    addActivity(
      'Güvenlik sistemi',
      enabled ? 'Sistem etkinleştirildi.' : 'Sistem devre dışı bırakıldı.',
      'info'
    );

    evaluateAutomations();
  }

  function testAlert(type: 'gas' | 'motion' | 'reset') {
    if (!settings.simulationMode) return;

    setDeviceMode('alarm-1', 'automatic');

    if (type === 'gas') simulateGasAlert();
    if (type === 'motion') simulateMotion();
    if (type === 'reset') resetSimulationAlerts();

    evaluateAutomations();
  }

  return (
    <div className="module-page">
      <section className="welcome-section">
        <div>
          <div className="eyebrow">
            <ShieldCheck size={15} />
            HOME SECURITY CENTER
          </div>
          <h1>Güvenlik Merkezi</h1>
          <p>Evinizin güvenlik durumunu anlık olarak takip edin.</p>
        </div>
        <ShieldCheck className="welcome-decoration" size={80} />
      </section>

      <section className={`panel security-banner ${
        alarm?.isOn ? 'security-danger' : ''
      }`}>
        {alarm?.isOn
          ? <Siren size={65} />
          : settings.securityEnabled
            ? <ShieldCheck size={65} />
            : <ShieldOff size={65} />}

        <div>
          <h2>
            {alarm?.isOn
              ? 'Alarm Aktif!'
              : settings.securityEnabled
                ? 'Güvenlik Sistemi Aktif'
                : 'Güvenlik Sistemi Kapalı'}
          </h2>

          <p>{settings.simulationMode?"Simülasyon ortamı güvenlik durumu":sensors.source?"ESP32 sensörleri · yazılım uyarısı":"ESP32 verisi bekleniyor"}</p>
        </div>

        <button className="module-button" onClick={toggleSecurity}>
          {settings.securityEnabled ? 'Devre Dışı Bırak' : 'Etkinleştir'}
        </button>
      </section>

      <div className="module-metrics">
        {[
          {
            name: 'Gaz Sensörü',
            value: !sensors.gasReady ? 'Veri yok' : gasDanger ? 'UYARI' : 'Normal',
            icon: Wind,
            alert: gasDanger
          },
          {
            name: 'Hareket Sensörü',
            value: !sensors.motionReady?'Veri yok':sensors.motionDetected?'Algılandı':'Hareket yok',
            icon: ScanLine,
            alert: sensors.motionDetected
          },
          {
            name: 'Giriş Kapısı',
            value: !door?.online?'Bağlı değil':door.isOn?'Aç komutu':'Kapat komutu',
            icon: DoorOpen,
            alert: door?.isOn
          },
          {
            name: 'Yazılım Alarmı',
            value: alarm?.isOn ? 'Aktif' : 'Beklemede',
            icon: Siren,
            alert: alarm?.isOn
          }
        ].map(item => (
          <div className="panel module-stat" key={item.name}>
            <div className={`metric-icon ${item.alert ? 'red' : 'green'}`}>
              <item.icon />
            </div>
            <small>{item.name}</small>
            <h2>{item.value}</h2>
          </div>
        ))}
      </div>

      <section className="panel"><h2>Giriş ve ortam algılama</h2>
        <div className="sensor-row"><ScanLine size={20}/><span>HC-SR04 mesafe</span><strong>{numberText(sensors.distance,' cm',1)}</strong></div>
        <div className="sensor-row"><Activity size={20}/><span>MPU6050 sarsıntı</span><strong>{sensors.vibration==null?'—':sensors.vibration?'Algılandı':'Yok'}</strong></div>
        <div className="sensor-row"><Activity size={20}/><span>Ses algılama</span><strong>{sensors.sound==null?'—':sensors.sound?'Algılandı':'Yok'}</strong></div>
        <div className="sensor-row"><Activity size={20}/><span>Dokunmatik</span><strong>{sensors.touch==null?'—':sensors.touch?'Algılandı':'Yok'}</strong></div>
      </section>
      <div className="module-columns equal">
        <section className="panel">
          <h2>Güvenlik Kontrolleri</h2>

          <button
            className="control-row module-control"
            disabled={!door?.online || door.pending}
            onClick={() => toggleDevice('door-1')}
          >
            <DoorOpen />
            <span>Giriş Kapısı</span>
            <div className={`toggle ${door?.isOn ? 'on' : ''}`}>
              <span />
            </div>
          </button>

          <button
            className="control-row"
            disabled={!settings.simulationMode}
            onClick={() => {
              setDeviceMode('alarm-1', 'manual');
              toggleDevice('alarm-1');
            }}
          >
            <Siren />
            <span>Sanal Alarm Testi</span>
            <div className={`toggle ${alarm?.isOn ? 'on' : ''}`}>
              <span />
            </div>
          </button>

          <button
            className="module-button secondary"
            disabled={!settings.simulationMode}
            onClick={() => {
              setDeviceMode('alarm-1', 'automatic');
              evaluateAutomations();
            }}
          >
            Otomatik Alarm Moduna Dön
          </button>

          <div className="module-field">
            <label>Sanal gaz uyarı eşiği: %{settings.gasThreshold}</label>
            <input
              type="range"
              min={20}
              max={90}
              disabled={!settings.simulationMode}
              value={settings.gasThreshold}
              onChange={e => {
                updateSettings({
                  gasThreshold: Number(e.target.value)
                });
                evaluateAutomations();
              }}
            />
          </div>
        </section>

        <section className="panel">
          <h2>Güvenlik Simülasyonu</h2>
          <p className="muted">Alarm davranışlarını güvenli ortamda test edin.</p>

          <div className="module-action-grid">
            <button
              className="module-action-card warning-action"
              disabled={!settings.simulationMode}
              onClick={() => testAlert('gas')}
            >
              <Wind size={30} />
              <strong>Gaz Uyarısı</strong>
            </button>

            <button
              className="module-action-card warning-action"
              disabled={!settings.simulationMode}
              onClick={() => testAlert('motion')}
            >
              <ScanLine size={30} />
              <strong>Hareket</strong>
            </button>

            <button
              className="module-action-card"
              disabled={!settings.simulationMode}
              onClick={() => testAlert('reset')}
            >
              <ShieldCheck size={30} />
              <strong>Sıfırla</strong>
            </button>
          </div>

          <div className="module-notice">
            <AlertTriangle size={20} />
            Bu sistem eğitim amaçlıdır. Gerçek gaz alarmı veya
            sertifikalı güvenlik sistemi yerine kullanılmaz.
          </div>
        </section>
      </div>

      <section className="panel">
        <h2>Güvenlik Olayları</h2>

        {securityEvents.length === 0 && (
          <p className="muted">Henüz güvenlik uyarısı bulunmuyor.</p>
        )}

        {securityEvents.slice(0, 10).map(event => (
          <div className="activity-row" key={event.id}>
            <Activity color="#f87171" size={20} />
            <div>
              <strong>{event.title}</strong>
              <p>{event.description}</p>
            </div>
            <small>
              {new Date(event.timestamp).toLocaleTimeString('tr-TR')}
            </small>
          </div>
        ))}
      </section>
    </div>
  );
}
