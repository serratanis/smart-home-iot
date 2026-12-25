import { uid } from '../utils/format';

import { useState } from 'react';

import {
  Zap, Plus, Trash2, ArrowRight, Activity
} from 'lucide-react';

import { useHomeStore } from '../store/homeStore';
import { evaluateAutomations } from '../services/automation';

import type { AutomationRule } from '../types';

import '../styles/modules.css';

const sensorLabels = {
  temperature: 'Sıcaklık (°C)',
  humidity: 'Nem (%)',
  lightLevel: 'Işık Seviyesi (%)',
  gasLevel: 'Sanal Gaz Seviyesi (%)',
  motionDetected: 'Hareket (0 veya 1)',
  gardenLight: 'Bahçe LDR (%)', bedroomLight: 'Yatak odası LDR (%)', outdoorTemperature: 'Dış sıcaklık (°C)', pressure: 'Basınç (hPa)', distance: 'Mesafe (cm)', sound: 'Ses (0/1)', touch: 'Dokunma (0/1)', vibration: 'Sarsıntı (0/1)'
};

const operatorLabels = {
  greater: 'Büyüktür',
  less: 'Küçüktür',
  equal: 'Eşittir'
};

export default function Automation() {
  const {
    devices, automations, settings,
    addAutomation, removeAutomation,
    toggleAutomation, setDeviceMode,
    updateSettings, addActivity
  } = useHomeStore();

  const availableDevices = devices.filter(
    d => ['light','fan','curtain'].includes(d.type) && (settings.simulationMode || !d.virtual)
  );

  const [name, setName] = useState('');
  const [sensor, setSensor] =
    useState<AutomationRule['sensor']>('temperature');

  const [operator, setOperator] =
    useState<AutomationRule['operator']>('greater');

  const [threshold, setThreshold] = useState(28);
  const [deviceId, setDeviceId] = useState('light-1');

  const [action, setAction] =
    useState<AutomationRule['action']>('on');

  function createRule(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim() || !Number.isFinite(threshold) || !availableDevices.some(d=>d.id===deviceId)) return;

    if (
      sensor === 'motionDetected' &&
      ![0, 1].includes(threshold)
    ) return;

    const rule: AutomationRule = {
      id: uid(),
      name: name.trim(),
      description: 'Kullanıcı tanımlı otomasyon',
      enabled: true,
      sensor,
      operator,
      threshold,
      deviceId,
      action
    };

    addAutomation(rule);
    setDeviceMode(deviceId, 'automatic');

    addActivity(
      'Yeni otomasyon',
      `${name} kuralı oluşturuldu.`,
      'success'
    );

    evaluateAutomations();
    setName('');
  }

  return (
    <div className="module-page">
      <section className="welcome-section">
        <div>
          <div className="eyebrow">
            <Zap size={15} /> SMART AUTOMATION ENGINE
          </div>
          <h1>Akıllı Otomasyon</h1>
          <p>Kendi koşullarınızı ve otomatik ev kurallarınızı oluşturun.</p>
        </div>
        <Zap size={80} className="welcome-decoration" />
      </section>

      <section className="panel">
        <div className="section-heading">
          <div>
            <h2>Otomasyon Motoru</h2>
            <p className="muted">
              {automations.filter(r => r.enabled).length} aktif kullanıcı kuralı
            </p>
          </div>

          <button
            className={`toggle ${settings.automationEnabled ? 'on' : ''}`}
            role="switch"
            aria-label="Otomasyon motoru"
            aria-checked={settings.automationEnabled}
            onClick={() => {
              updateSettings({
                automationEnabled: !settings.automationEnabled
              });
              evaluateAutomations();
            }}
          >
            <span />
          </button>
        </div>
      </section>

      <div className="module-columns equal">
        <section className="panel">
          <h2>Yeni Kural Oluştur</h2>

          <form onSubmit={createRule} className="module-form">

            <label>Kural Adı</label>
            <input
              required
              value={name}
              placeholder="Örn. Koridor hareket kontrolü"
              onChange={e => setName(e.target.value)}
            />

            <div className="rule-label">
              <Activity size={18} /> EĞER
            </div>

            <label>Sensör</label>
            <select
              value={sensor}
              onChange={e => {
                const next = e.target.value as AutomationRule['sensor'];
                setSensor(next);
                if (next === 'motionDetected') {
                  setThreshold(1);
                  setOperator('equal');
                }
              }}
            >
              {Object.entries(sensorLabels).map(([id, label]) => (
                <option value={id} key={id}>{label}</option>
              ))}
            </select>

            <label>Koşul</label>
            <select
              value={operator}
              onChange={e =>
                setOperator(e.target.value as AutomationRule['operator'])
              }
            >
              {Object.entries(operatorLabels).map(([id, label]) => (
                <option value={id} key={id}>{label}</option>
              ))}
            </select>

            <label>Eşik Değeri</label>
            <input
              required
              type="number"
              step="any"
              value={threshold}
              onChange={e => setThreshold(Number(e.target.value))}
            />

            <div className="rule-label">
              <ArrowRight size={18} /> O ZAMAN
            </div>

            <label>Kontrol Edilecek Cihaz</label>
            <select
              value={deviceId}
              onChange={e => setDeviceId(e.target.value)}
            >
              {availableDevices.map(device => (
                <option key={device.id} value={device.id}>
                  {device.name}
                </option>
              ))}
            </select>

            <label>Gerçekleştirilecek İşlem</label>
            <select
              value={action}
              onChange={e =>
                setAction(e.target.value as AutomationRule['action'])
              }
            >
              <option value="on">Cihazı Aç</option>
              <option value="off">Cihazı Kapat</option>
            </select>

            <button className="module-button" type="submit">
              <Plus size={19} />
              Otomasyon Oluştur
            </button>
          </form>
        </section>

        <section className="panel">
          <h2>Otomasyon Kurallarım</h2>
          <p className="muted">{automations.length} özel kural</p>

          {automations.length === 0 && (
            <div className="module-empty">
              <Zap size={45} />
              <p>Henüz otomasyon oluşturmadınız.</p>
            </div>
          )}

          {automations.map(rule => (
            <div className="automation-card" key={rule.id}>

              <div className="section-heading">
                <strong>{rule.name}</strong>

                <button
                  className={`toggle ${rule.enabled ? 'on' : ''}`}
                  aria-label={`${rule.name} durumunu değiştir`}
                  onClick={() => {
                    toggleAutomation(rule.id);
                    evaluateAutomations();
                  }}
                >
                  <span />
                </button>
              </div>

              <div className="rule-condition">
                EĞER {sensorLabels[rule.sensor]}{' '}
                {operatorLabels[rule.operator]}{' '}
                {rule.threshold}
              </div>

              <ArrowRight size={20} color="#818cf8" />

              <div className="rule-condition">
                {devices.find(d => d.id === rule.deviceId)?.name}
                {' — '}
                {rule.action === 'on' ? 'Aç' : 'Kapat'}
              </div>

              <div className="section-heading">
                <small className="muted">
                  {rule.enabled ? 'Etkin' : 'Devre dışı'}
                </small>

                <button
                  className="icon-button danger"
                  aria-label="Kuralı sil"
                  onClick={() => removeAutomation(rule.id)}
                >
                  <Trash2 size={19} />
                </button>
              </div>
            </div>
          ))}
        </section>
      </div>

      <section className="panel">
        <h2>Yerleşik Otomasyonlar</h2>

        {[
          'Salon aydınlatması — LDR kontrolü',
          'Havalandırma — Gaz uyarısı, sıcaklık ve histerezis',
          'Otomatik perde — Yatak odası LDR'
        ].map(label => (
          <div className="sensor-row module-control" key={label}>
            <Zap size={19} />
            <span>{label}</span>
          </div>
        ))}

        <p className="muted">
          Kullanıcı kuralları otomatik moddaki uygun aydınlatma, fan ve perde çıkışlarını
          yönetir. Aynı cihaz için ilk eşleşen etkin kural uygulanır.
          Koşul sona erdiğinde ters işlem için ayrı kural gerekir.
        </p>
      </section>
    </div>
  );
}
