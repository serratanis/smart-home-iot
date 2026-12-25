import { numberText } from '../utils/format';

import {
  Thermometer, Droplets, Fan, Zap,
  Activity, Settings2
} from 'lucide-react';

import {
  AreaChart, Area, XAxis, YAxis,
  Tooltip, ResponsiveContainer,
  CartesianGrid
} from 'recharts';

import { useHomeStore } from '../store/homeStore';
import { evaluateAutomations } from '../services/automation';

import '../styles/modules.css';

export default function Climate() {
  const {
    devices, sensors, settings, sensorHistory,
    setDeviceMode, setDeviceState,
    updateSettings, updateSensors
  } = useHomeStore();

  const fan = devices.find(d => d.id === 'fan-1');

  const data = sensorHistory.map(s => ({
    time: new Date(s.timestamp).toLocaleTimeString('tr-TR'),
    temperature: s.temperature,
    humidity: s.humidity
  }));

  function simulate(temperature: number) {
    if (!settings.simulationMode) return;

    updateSensors({ temperature });
    evaluateAutomations();
  }

  return (
    <div className="module-page">
      <section className="welcome-section">
        <div>
          <div className="eyebrow">
            <Thermometer size={15} />
            INTELLIGENT CLIMATE CONTROL
          </div>
          <h1>İklim Kontrolü</h1>
          <p>Konforlu bir yaşam için ortam koşullarını yönetin.</p>
        </div>
        <Thermometer className="welcome-decoration" size={80} />
      </section>

      <div className="module-metrics">
        <div className="panel module-stat">
          <div className="metric-icon orange">
            <Thermometer />
          </div>
          <small>Ortam Sıcaklığı</small>
          <h2>{numberText(sensors.temperature,"°C",1)}</h2>
        </div>

        <div className="panel module-stat">
          <div className="metric-icon blue">
            <Droplets />
          </div>
          <small>Bağıl Nem</small>
          <h2>{numberText(sensors.humidity,"%")}</h2>
        </div>

        <div className="panel module-stat">
          <div className="metric-icon green">
            <Fan />
          </div>
          <small>Havalandırma</small>
          <h2>{!fan?.online?'Bağlı değil':fan.isOn?'Aktif':'Kapalı'}</h2>
        </div>

        <div className="panel module-stat">
          <div className="metric-icon purple">
            <Zap />
          </div>
          <small>Çalışma Modu</small>
          <h2>{fan?.mode === 'automatic' ? 'Otomatik' : 'Manuel'}</h2>
        </div>
      </div>

      <div className="module-columns equal">
        <section className="panel"><h2>Bahçe sıcaklığı (BMP280)</h2><p className="muted">{numberText(sensors.outdoorTemperature,"°C",1)}</p></section>
        <section className="panel"><h2>Atmosfer basıncı (BMP280)</h2><p className="muted">{numberText(sensors.pressure," hPa",1)}</p></section>
      </div>
      <div className="module-columns">
        <section className="panel">
          <h2>Canlı Ortam Analizi</h2>
          <p className="muted">{settings.simulationMode ? "Simüle edilmiş sıcaklık ve nem" : "DHT11 gerçek ölçümleri"}</p>

          <div className="module-chart">
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={data}>
                <CartesianGrid stroke="#293246" strokeDasharray="3 3" />
                <XAxis dataKey="time" stroke="#8491a7" />
                <YAxis stroke="#8491a7" />
                <Tooltip
                  contentStyle={{
                    background: '#172033',
                    border: '1px solid #344158',
                    borderRadius: 10
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="temperature"
                  name="Sıcaklık"
                  stroke="#fb923c"
                  fill="#fb923c20"
                  unit="°C"
                />
                <Area
                  type="monotone"
                  dataKey="humidity"
                  name="Nem"
                  stroke="#60a5fa"
                  fill="#60a5fa20"
                  unit="%"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel">
          <h2>Akıllı Havalandırma</h2>

          <div className="fan-visual">
            <Fan
              size={100}
              strokeWidth={1.5}
              className={fan?.isOn ? 'spinning-fan' : ''}
            />
            <strong>{!fan?.online?'Fan bağlı değil':fan.isOn?'Fan çalışıyor':'Fan beklemede'}</strong>
          </div>

          <button
            className="module-button"
            disabled={!fan?.online || fan.pending}
            onClick={() => {
              setDeviceMode('fan-1', 'manual');
              setDeviceState('fan-1', !fan?.isOn);
            }}
          >
            <Fan size={18} />
            {fan?.isOn ? 'Fanı Kapat' : 'Fanı Aç'}
          </button>

          <button
            className="module-button secondary"
            disabled={!fan?.online || fan.pending}
            onClick={() => {
              setDeviceMode(
                'fan-1',
                fan?.mode === 'automatic' ? 'manual' : 'automatic'
              );
              evaluateAutomations();
            }}
          >
            <Zap size={18} />
            {fan?.mode === 'automatic'
              ? 'Manuel Moda Geç'
              : 'Otomatik Moda Geç'}
          </button>
        </section>
      </div>

      <div className="module-columns equal">
        <section className="panel">
          <h2>Otomasyon Eşikleri</h2>

          <div className="module-field">
            <label>Fan açılma sıcaklığı: {settings.fanOnTemperature}°C</label>
            <input
              type="range"
              min={settings.fanOffTemperature + 1}
              max={35}
              value={settings.fanOnTemperature}
              onChange={e => {
                updateSettings({
                  fanOnTemperature: Number(e.target.value)
                });
                evaluateAutomations();
              }}
            />
          </div>

          <div className="module-field">
            <label>Fan kapanma sıcaklığı: {settings.fanOffTemperature}°C</label>
            <input
              type="range"
              min={18}
              max={settings.fanOnTemperature - 1}
              value={settings.fanOffTemperature}
              onChange={e => {
                updateSettings({
                  fanOffTemperature: Number(e.target.value)
                });
                evaluateAutomations();
              }}
            />
          </div>

          <div className="module-notice">
            <Settings2 size={20} />
            Histerezis kontrolü sayesinde fan sürekli açılıp kapanmaz.
          </div>
        </section>

        <section className="panel">
          <h2>Ortam Simülasyonu</h2>

          <div className="module-action-grid">
            {[18, 24, 32].map(value => (
              <button
                className="module-action-card"
                key={value}
                disabled={!settings.simulationMode}
                onClick={() => simulate(value)}
              >
                <Thermometer size={28} />
                <strong>{value}°C</strong>
                <small>
                  {value === 18 ? 'Soğuk' : value === 24 ? 'Normal' : 'Sıcak'}
                </small>
              </button>
            ))}
          </div>

          <div className="module-field">
            <label>Sanal sıcaklık: {numberText(sensors.temperature,"°C",1)}</label>
            <input
              type="range"
              min={18}
              max={35}
              step={0.5}
              value={Number.isFinite(sensors.temperature)?sensors.temperature:24}
              disabled={!settings.simulationMode}
              onChange={e => simulate(Number(e.target.value))}
            />
          </div>

          <div className="module-notice">
            <Activity size={18} />
            Fiziksel sensör olmadan fan otomasyonunu test edin.
          </div>
        </section>
      </div>
    </div>
  );
}
