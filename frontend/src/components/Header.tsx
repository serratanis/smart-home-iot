
import { useEffect, useState } from 'react';
import { Bell, WifiOff, Clock } from 'lucide-react';
import { useHomeStore } from '../store/homeStore';

export default function Header() {
  const [time, setTime] = useState(new Date());
  const connected = useHomeStore(s => s.connection.connected);
  const simulationMode = useHomeStore(s => s.settings.simulationMode);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <header className="header">
      <div>
        <span className="header-label">
          SMART HOME / CONTROL CENTER
        </span>

        <div className="header-date">
          {time.toLocaleDateString('tr-TR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          })}
        </div>
      </div>

      <div className="header-actions">
        <div className="header-time">
          <Clock size={16} />
          {time.toLocaleTimeString('tr-TR')}
        </div>

        <div className="status-pill">
          <span className="status-dot" />
          {simulationMode
            ? 'Simülasyon'
            : connected
              ? 'Bağlı'
              : 'Bağlantı yok'}
        </div>

        {!connected && <WifiOff size={19} />}

        <button
          className="icon-button"
          aria-label="Bildirimler"
          disabled
          title="Bildirim merkezi geliştirilecek"
        >
          <Bell size={21} />
        </button>

        <div className="avatar">SH</div>
      </div>
    </header>
  );
}
