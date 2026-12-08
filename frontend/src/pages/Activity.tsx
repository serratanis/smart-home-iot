
import { useState } from 'react';

import {
  History, Download, Search, Trash2,
  Info, CheckCircle, AlertTriangle, Siren
} from 'lucide-react';

import { useHomeStore } from '../store/homeStore';

import '../styles/modules.css';

const severityLabels = {
  info: 'Bilgi',
  success: 'Başarılı',
  warning: 'Uyarı',
  critical: 'Kritik'
};

const severityIcons = {
  info: Info,
  success: CheckCircle,
  warning: AlertTriangle,
  critical: Siren
};

export default function Activity() {
  const { activities, clearActivities } = useHomeStore();

  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState('all');

  const filtered = activities.filter(event =>
    (severity === 'all' || event.severity === severity) &&
    `${event.title} ${event.description}`
      .toLocaleLowerCase('tr-TR')
      .includes(search.toLocaleLowerCase('tr-TR'))
  );

  function exportCSV() {
    function escapeCell(value: string) {
      const safe = /^[=+\-@\t\r]/.test(value)
        ? `'${value}`
        : value;

      return `"${safe.replace(/"/g, '""')}"`;
    }

    const rows = [
      ['Tarih', 'Seviye', 'Başlık', 'Açıklama'],
      ...filtered.map(event => [
        event.timestamp,
        severityLabels[event.severity],
        event.title,
        event.description
      ])
    ];

    const csv = rows
      .map(row => row.map(escapeCell).join(';'))
      .join('\n');

    const blob = new Blob(
      ['\uFEFF', csv],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = 'smarthome-events.csv';
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <div className="module-page">
      <section className="welcome-section">
        <div>
          <div className="eyebrow">
            <History size={15} /> SYSTEM ACTIVITY LOG
          </div>
          <h1>Olay Geçmişi</h1>
          <p>Sistemde gerçekleşen tüm işlemleri takip edin.</p>
        </div>
        <History size={80} className="welcome-decoration" />
      </section>

      <div className="module-metrics">
        {Object.entries(severityLabels).map(([id, label]) => (
          <div className="panel module-stat" key={id}>
            <small>{label}</small>
            <h2>{activities.filter(e => e.severity === id).length}</h2>
            <span className={`event-label ${id}`}>{label}</span>
          </div>
        ))}
      </div>

      <section className="panel">
        <div className="section-heading">
          <h2>Sistem Kayıtları</h2>

          <button
            className="secondary-button"
            onClick={exportCSV}
            disabled={!filtered.length}
          >
            <Download size={17} />
            CSV İndir
          </button>
        </div>

        <div className="module-toolbar">
          <div className="device-search">
            <Search size={19} />
            <input
              placeholder="Olaylarda ara..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <select
            className="module-select"
            value={severity}
            onChange={e => setSeverity(e.target.value)}
          >
            <option value="all">Tüm Olaylar</option>
            {Object.entries(severityLabels).map(([id, label]) => (
              <option key={id} value={id}>{label}</option>
            ))}
          </select>

          <button
            className="secondary-button"
            onClick={() => {
              if (window.confirm('Tüm olay kayıtları silinsin mi?')) {
                clearActivities();
              }
            }}
          >
            <Trash2 size={16} />
            Kayıtları Temizle
          </button>
        </div>

        <p className="muted">{filtered.length} kayıt gösteriliyor.</p>

        {filtered.length === 0 && (
          <div className="module-empty">
            <History size={40} />
            <p>Gösterilecek olay bulunamadı.</p>
          </div>
        )}

        {filtered.map(event => {
          const Icon = severityIcons[event.severity];

          return (
            <div className="event-row" key={event.id}>
              <div className={`event-icon ${event.severity}`}>
                <Icon size={21} />
              </div>

              <div className="event-description">
                <strong>{event.title}</strong>
                <p>{event.description}</p>
              </div>

              <span className={`event-label ${event.severity}`}>
                {severityLabels[event.severity]}
              </span>

              <small>
                {new Date(event.timestamp).toLocaleString('tr-TR')}
              </small>
            </div>
          );
        })}
      </section>
    </div>
  );
}
