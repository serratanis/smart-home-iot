import { numberText } from '../utils/format';

import {
  Thermometer,
  Droplets,
  Lightbulb,
  ShieldCheck,
  Fan,
  DoorOpen,
  Move,
  Activity,
  Zap,
  Sun,
  Wind,
  Power,
  AlertTriangle
} from 'lucide-react';

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer
} from 'recharts';

import { useHomeStore } from '../store/homeStore';

export default function Dashboard() {
  const {
    devices,
    sensors,
    settings,
    sensorHistory,
    activities,
    toggleDevice,
    setAllLights,
    activateScene
  } = useHomeStore();

  const lights = devices.filter(d => d.type === 'light');
  const activeLights = lights.filter(d => d.isOn).length;

  const chartData = sensorHistory.map(sensor => ({
    time: new Date(sensor.timestamp)
      .toLocaleTimeString('tr-TR', {
        hour: '2-digit',
        minute: '2-digit'
      }),
    temperature: sensor.temperature,
    humidity: sensor.humidity
  }));

  const metrics = [
    {
      name: 'Sıcaklık',
      value: `${numberText(sensors.temperature,"°C",1)}`,
      description: 'Ortam sıcaklığı',
      icon: Thermometer,
      color: 'orange'
    },
    {
      name: 'Nem Oranı',
      value: `${numberText(sensors.humidity,"%")}`,
      description: 'Ortam nem seviyesi',
      icon: Droplets,
      color: 'blue'
    },
    {
      name: 'Aydınlatma',
      value: `${activeLights}/${lights.filter(d=>d.online).length}`,
      description: 'Aktif aydınlatmalar',
      icon: Lightbulb,
      color: 'yellow'
    },
    {
      name: 'Güvenlik',
      value: settings.securityEnabled ? 'Aktif' : 'Kapalı',
      description: 'Güvenlik sistemi modu',
      icon: ShieldCheck,
      color: 'green'
    }
  ];

  return (
    <div className="dashboard">
      <section className="welcome-section">
        <div>
          <div className="eyebrow">
            <Zap size={15} /> INTELLIGENT HOME SYSTEM
          </div>

          <h1>Genel Bakış</h1>

          <p>
            Evinizin tüm sistemlerini tek bir merkezden
            izleyin ve yönetin.
          </p>
        </div>

        <div className="welcome-decoration">
          <Activity size={85} strokeWidth={1} />
        </div>
      </section>

      <div className="metrics-grid">
        {metrics.map(metric => (
          <div className="panel metric-card" key={metric.name}>
            <div className={`metric-icon ${metric.color}`}>
              <metric.icon size={23} />
            </div>

            <span className="metric-label">{metric.name}</span>
            <h2>{metric.value}</h2>
            <small>{metric.description}</small>
          </div>
        ))}
      </div>

      <div className="section-heading">
        <h2>Hızlı Senaryolar</h2>
      </div>

      <div className="scenes-grid">
        {[
          { id: 'home', name: 'Evdeyim', icon: Sun },
          { id: 'away', name: 'Evden Çıktım', icon: DoorOpen },
          { id: 'sleep', name: 'Uyku Modu', icon: ShieldCheck },
          { id: 'all-on', name: 'Tüm Işıklar', icon: Lightbulb }
        ].map(scene => (
          <button
            className="scene-button"
            key={scene.id}
            onClick={() => activateScene(scene.id)}
          >
            <scene.icon size={22} />
            {scene.name}
          </button>
        ))}
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="section-heading">
            <h2>Akıllı Aydınlatma</h2>

            <button
              className="secondary-button"
              onClick={() => setAllLights(false)}
            >
              <Power size={14} />
              Tümünü kapat
            </button>
          </div>

          <div className="device-grid">
            {lights.map(light => (
              <button
                key={light.id}
                className={`device-card ${light.isOn ? 'device-on' : ''}`}
                disabled={!light.online || light.pending}
                onClick={() => toggleDevice(light.id)}
                aria-pressed={light.isOn}
              >
                <div className="device-top">
                  <Lightbulb size={23} />

                  <div className={`toggle ${light.isOn ? 'on' : ''}`}>
                    <span />
                  </div>
                </div>

                <strong>{light.name}</strong>

                <small>
                  {light.virtual ? (settings.simulationMode ? 'Sanal · ' : 'Bağlı değil') : ''}{light.online ? (light.isOn ? 'Açık' : 'Kapalı') : light.virtual ? '' : 'Bağlı değil'}
                </small>
              </button>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="section-heading">
            <h2>Sensör Durumu</h2>
          </div>

          <div className="sensor-list">
            <div className="sensor-row">
              <Sun size={21} />
              <span>Işık seviyesi</span>
              <strong>{numberText(sensors.lightLevel,"%")}</strong>
            </div>

            <div className="sensor-row">
              <Wind size={21} />
              <span>Gaz sensörü</span>
              <strong className={sensors.gasDetected ? 'danger' : 'positive'}>
                {!sensors.gasReady ? 'Veri yok' : sensors.gasDetected ? 'UYARI' : 'Normal'}
              </strong>
            </div>

            <div className="sensor-row">
              <Activity size={21} />
              <span>Hareket sensörü</span>
              <strong>
                {!sensors.motionReady ? 'Veri yok' : sensors.motionDetected ? 'Algılandı' : 'Hareket yok'}
              </strong>
            </div>
            <div className="sensor-row"><Sun size={21}/><span>Bahçe LDR</span><strong>{numberText(sensors.gardenLight,'%')}</strong></div>
            <div className="sensor-row"><Sun size={21}/><span>Yatak odası LDR</span><strong>{numberText(sensors.bedroomLight,'%')}</strong></div>
            <div className="sensor-row"><Thermometer size={21}/><span>Dış sıcaklık</span><strong>{numberText(sensors.outdoorTemperature,'°C',1)}</strong></div>
            <div className="sensor-row"><Wind size={21}/><span>Atmosfer basıncı</span><strong>{numberText(sensors.pressure,' hPa',1)}</strong></div>
            <div className="sensor-row"><Activity size={21}/><span>Giriş mesafesi</span><strong>{numberText(sensors.distance,' cm',1)}</strong></div>
            <div className="sensor-row"><Activity size={21}/><span>Ses / sarsıntı</span><strong>{sensors.sound==null||sensors.vibration==null?'—':sensors.sound||sensors.vibration?'Algılandı':'Yok'}</strong></div>
          </div>

          <div className="section-heading">
            <h2>Cihaz Kontrolü</h2>
          </div>

          {devices.filter(d => d.type !== 'light').map(device => {
            const Icon = device.type === 'fan'
              ? Fan
              : device.type === 'door'
                ? DoorOpen
                : device.type === 'curtain' ? Move : AlertTriangle;

            return (
              <button
                key={device.id}
                className="control-row"
                disabled={!device.online || device.pending}
                onClick={() => toggleDevice(device.id)}
                aria-pressed={device.isOn}
              >
                <Icon size={21} />
                <span>{device.name}{!device.online && <small className="muted" style={{display:"block"}}>{device.virtual?"Sanal / yazılım alarmı":"Bağlı değil"}</small>}</span>

                <div className={`toggle ${device.isOn ? 'on' : ''}`}>
                  <span />
                </div>
              </button>
            );
          })}
        </section>
      </div>

      <section className="panel">
        <div className="section-heading">
          <div>
            <h2>Sıcaklık Geçmişi</h2>
            <p className="muted">
              {settings.simulationMode ? "Canlı simülasyon verileri" : "ESP32 ölçüm geçmişi"}
            </p>
          </div>

          <span className="positive">{sensors.source?"● CANLI":"Veri bekleniyor"}</span>
        </div>

        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="temperature" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity={0.45} />
                <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid
              stroke="#293246"
              strokeDasharray="3 3"
              vertical={false}
            />

            <XAxis dataKey="time" stroke="#8491a7" />
            <YAxis stroke="#8491a7" domain={["auto", "auto"]} />

            <Tooltip
              contentStyle={{
                background: '#172033',
                border: '1px solid #344158',
                borderRadius: '12px'
              }}
            />

            <Area
              type="monotone"
              dataKey="temperature"
              name="Sıcaklık"
              unit="°C"
              stroke="#818cf8"
              strokeWidth={3}
              fill="url(#temperature)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </section>

      <section className="panel">
        <div className="section-heading">
          <h2>Son Aktiviteler</h2>
        </div>

        {activities.length === 0 && (
          <p className="muted">Henüz aktivite kaydı bulunmuyor.</p>
        )}

        {activities.slice(0, 5).map(event => (
          <div className="activity-row" key={event.id}>
            <div className="activity-dot" />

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
