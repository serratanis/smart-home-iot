
import {
  Settings as SettingsIcon,
  House, Moon, Sun, Cpu,
  Wifi, ShieldCheck, Zap
} from 'lucide-react';

import { useHomeStore } from '../store/homeStore';

import '../styles/modules.css';

export default function Settings() {
  const {
    settings, connection,
    updateSettings, addActivity
  } = useHomeStore();

  function changeTheme(theme: 'light' | 'dark') {
    updateSettings({ theme });

    addActivity(
      'Tema değiştirildi',
      theme === 'dark' ? 'Koyu tema seçildi.' : 'Açık tema seçildi.',
      'info'
    );
  }

  return (
    <div className="module-page">
      <section className="welcome-section">
        <div>
          <div className="eyebrow">
            <SettingsIcon size={15} /> SYSTEM CONFIGURATION
          </div>
          <h1>Sistem Ayarları</h1>
          <p>Akıllı ev platformunuzu kişiselleştirin.</p>
        </div>
        <SettingsIcon size={80} className="welcome-decoration" />
      </section>

      <div className="module-columns equal">
        <section className="panel">
          <div className="section-heading">
            <h2>Genel Ayarlar</h2>
            <House color="#818cf8" />
          </div>

          <div className="module-form">
            <label>Ev Adı</label>
            <input
              value={settings.homeName}
              maxLength={40}
              onChange={e => updateSettings({
                homeName: e.target.value
              })}
            />
          </div>

          <h3>Görünüm</h3>

          <div className="module-action-grid two">
            <button
              className={`module-action-card ${
                settings.theme === 'dark' ? 'selected' : ''
              }`}
              onClick={() => changeTheme('dark')}
            >
              <Moon size={30} />
              <strong>Koyu Tema</strong>
            </button>

            <button
              className={`module-action-card ${
                settings.theme === 'light' ? 'selected' : ''
              }`}
              onClick={() => changeTheme('light')}
            >
              <Sun size={30} />
              <strong>Açık Tema</strong>
            </button>
          </div>
        </section>

        <section className="panel">
          <h2>Sistem Modülleri</h2>

          {([
            {
              key: 'automationEnabled',
              name: 'Otomasyon Motoru',
              icon: Zap
            },
            {
              key: 'securityEnabled',
              name: 'Güvenlik Modu',
              icon: ShieldCheck
            }
          ] as const).map(item => (
            <button
              className="control-row module-control"
              key={item.key}
              onClick={() => updateSettings({
                [item.key]: !settings[item.key]
              })}
            >
              <item.icon size={22} />
              <span>{item.name}</span>
              <div className={`toggle ${settings[item.key] ? 'on' : ''}`}>
                <span />
              </div>
            </button>
          ))}

          <button className="module-button" onClick={()=>{
            if(settings.simulationMode&&!confirm("Gerçek ESP32 moduna geçilsin mi?"))return;
            updateSettings({simulationMode:!settings.simulationMode});
          }}>{settings.simulationMode?"Gerçek ESP32 moduna geç":"Simülasyon moduna geç"}</button>
          <div className="module-notice">
            {settings.simulationMode ? "Simülasyon aktif. Fiziksel cihazdan veri alınmıyor." : "Gerçek ESP32 modu. Cihaz çevrimdışıysa komut gönderilmez."}
          </div>
        </section>

        <section className="panel">
          <div className="section-heading">
            <h2>ESP32 Bağlantısı</h2>
            <Wifi color="#818cf8" />
          </div>

          {[
            ['Bağlantı durumu', connection.connected ? 'Bağlı' : 'Bağlı değil'],
            ['IP adresi', connection.ipAddress || 'Henüz atanmadı'],
            ['Firmware sürümü', connection.firmwareVersion],
            ['Çalışma ortamı', settings.simulationMode?'Simülasyon':'Gerçek ESP32']
          ].map(([name, value]) => (
            <div className="setting-info-row" key={name}>
              <span>{name}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </section>

        <section className="panel">
          <div className="section-heading">
            <h2>Uygulama Bilgileri</h2>
            <Cpu color="#818cf8" />
          </div>

          {[
            ['Proje', 'SmartHome IoT'],
            ['Sürüm', '2.1.0'],
            ['Frontend', 'React + TypeScript'],
            ['Durum yönetimi', 'Zustand'],
            ['Mikrodenetleyici', 'ESP32'],
            ['Platform', 'Web']
          ].map(([name, value]) => (
            <div className="setting-info-row" key={name}>
              <span>{name}</span>
              <strong>{value}</strong>
            </div>
          ))}
          <div className="module-notice">iPhone: aynı yerel ağda Terminal’deki Telefon/ESP32 adresini Safari’de aç. Paylaş → Ana Ekrana Ekle.</div>
          <button className="module-button secondary" onClick={()=>{localStorage.removeItem('smarthome-access');location.reload();}}>Oturumu kapat</button>
        </section>
      </div>
    </div>
  );
}
