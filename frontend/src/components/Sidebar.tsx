import { useHomeStore } from '../store/homeStore';

import { NavLink } from 'react-router-dom';
import {
  House,
  LayoutDashboard,
  Map,
  Cpu,
  Lightbulb,
  Thermometer,
  ShieldCheck,
  Zap,
  Layers,
  ChartNoAxesCombined,
  History,
  Settings,
  Radio
} from 'lucide-react';

const navigation = [
  { name: 'Genel Bakış', path: '/', icon: LayoutDashboard },
  { name: 'Kat Planı', path: '/floor-plan', icon: Map },
  { name: 'Cihazlar', path: '/devices', icon: Cpu },
  { name: 'Aydınlatma', path: '/lighting', icon: Lightbulb },
  { name: 'İklim Kontrolü', path: '/climate', icon: Thermometer },
  { name: 'Güvenlik', path: '/security', icon: ShieldCheck },
  { name: 'Otomasyon', path: '/automation', icon: Zap },
  { name: 'Senaryolar', path: '/scenes', icon: Layers },
  { name: 'Analizler', path: '/analytics', icon: ChartNoAxesCombined },
  { name: 'Olay Geçmişi', path: '/activity', icon: History },
  { name: 'Ayarlar', path: '/settings', icon: Settings }
];

export default function Sidebar() {
 const simulation=useHomeStore(s=>s.settings.simulationMode);
 const connected=useHomeStore(s=>s.connection.connected);
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <House size={25} />
        </div>

        <div>
          <h2>SmartHome</h2>
          <span>INTELLIGENT LIVING</span>
        </div>
      </div>

      <div className="nav-label">YÖNETİM PANELİ</div>

      <nav className="navigation">
        {navigation.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `nav-item ${isActive ? 'active' : ''}`
            }
          >
            <item.icon size={19} />
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="connection-card">
          <Radio size={20} />
          <div>
            <strong>{simulation?"Simülasyon Modu":connected?"ESP32 Bağlı":"ESP32 Bekleniyor"}</strong>
            <small>ESP32 geliştirme ortamı</small>
          </div>
        </div>

        <p>SmartHome IoT · v2.1.0</p>
      </div>
    </aside>
  );
}
