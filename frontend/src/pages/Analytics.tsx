
import { useState } from 'react';

import {
  ChartNoAxesCombined, Thermometer,
  Droplets, Sun, Wind
} from 'lucide-react';

import {
  AreaChart, Area, XAxis, YAxis,
  ResponsiveContainer, Tooltip, CartesianGrid
} from 'recharts';

import { useHomeStore } from '../store/homeStore';

import '../styles/modules.css';

const metrics = [
  { key: 'temperature', name: 'Sıcaklık', unit: '°C', color: '#fb923c', icon: Thermometer },
  { key: 'humidity', name: 'Nem', unit: '%', color: '#60a5fa', icon: Droplets },
  { key: 'lightLevel', name: 'Işık', unit: '%', color: '#facc15', icon: Sun },
  { key: 'gasLevel', name: 'Sanal Gaz', unit: '%', color: '#34d399', icon: Wind }
] as const;

export default function Analytics() {
  const { sensorHistory, sensors } = useHomeStore();

  const [limit, setLimit] = useState(100);

  const history = sensorHistory.slice(-limit);

  const chartData = history.map(s => ({
    ...s,
    time: new Date(s.timestamp).toLocaleTimeString('tr-TR')
  }));

  return (
    <div className="module-page">
      <section className="welcome-section">
        <div>
          <div className="eyebrow">
            <ChartNoAxesCombined size={15} /> DATA ANALYTICS CENTER
          </div>
          <h1>Analizler ve İstatistikler</h1>
          <p>Akıllı evinizin sensör verilerini analiz edin.</p>
        </div>
        <ChartNoAxesCombined size={80} className="welcome-decoration" />
      </section>

      <div className="module-metrics">
        {metrics.map(metric => (
          <div className="panel module-stat" key={metric.key}>
            <metric.icon size={27} color={metric.color} />
            <small>{metric.name}</small>
            <h2>
              {sensors[metric.key].toFixed(1)}{metric.unit}
            </h2>
            <small>Son sensör ölçümü</small>
          </div>
        ))}
      </div>

      <section className="panel">
        <div className="section-heading">
          <div>
            <h2>Veri Analizi</h2>
            <p className="muted">{history.length} sensör kaydı</p>
          </div>

          <select
            className="module-select"
            value={limit}
            onChange={e => setLimit(Number(e.target.value))}
          >
            <option value={20}>Son 20 kayıt</option>
            <option value={50}>Son 50 kayıt</option>
            <option value={100}>Son 100 kayıt</option>
            <option value={300}>Tüm kayıtlar</option>
          </select>
        </div>
      </section>

      <div className="analysis-grid">
        {metrics.map(metric => {
          const values = history.map(s => s[metric.key]);

          const min = values.length ? Math.min(...values) : 0;
          const max = values.length ? Math.max(...values) : 0;

          const average = values.length
            ? values.reduce((sum, value) => sum + value, 0) / values.length
            : 0;

          return (
            <section className="panel" key={metric.key}>
              <div className="section-heading">
                <h2>{metric.name} Geçmişi</h2>
                <metric.icon color={metric.color} />
              </div>

              <div className="analysis-stats">
                <div>
                  <small>Minimum</small>
                  <strong>{min.toFixed(1)}</strong>
                </div>
                <div>
                  <small>Ortalama</small>
                  <strong>{average.toFixed(1)}</strong>
                </div>
                <div>
                  <small>Maksimum</small>
                  <strong>{max.toFixed(1)}</strong>
                </div>
              </div>

              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={chartData}>
                  <CartesianGrid stroke="#293246" strokeDasharray="3 3" />
                  <XAxis dataKey="time" stroke="#8491a7" fontSize={10} />
                  <YAxis stroke="#8491a7" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      background: '#172033',
                      border: '1px solid #344158',
                      borderRadius: 10
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey={metric.key}
                    name={metric.name}
                    unit={metric.unit}
                    stroke={metric.color}
                    fill={`${metric.color}25`}
                    strokeWidth={2}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </section>
          );
        })}
      </div>

      <div className="module-notice">
        Veriler mevcut oturuma ait simülasyon kayıtlarıdır.
        Uzun dönemli raporlama veri tabanı entegrasyonuyla eklenecektir.
      </div>
    </div>
  );
}
