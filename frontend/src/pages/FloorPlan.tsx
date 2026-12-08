
import { useState } from 'react';

import {
  Map,
  Lightbulb,
  Fan,
  DoorOpen,
  Thermometer,
  Droplets,
  ShieldCheck,
  ZoomIn,
  ZoomOut,
  Maximize,
  Power,
  Activity,
  AlertTriangle,
  Sun,
  Wifi
} from 'lucide-react';

import { useHomeStore } from '../store/homeStore';
import { ROOMS } from '../utils/constants';
import type { RoomId } from '../types';

import '../styles/floorplan.css';

const roomLayout: {
  id: RoomId;
  x: number;
  y: number;
  width: number;
  height: number;
}[] = [
  { id: 'living-room', x: 30, y: 30, width: 320, height: 240 },
  { id: 'kitchen', x: 470, y: 30, width: 300, height: 240 },
  { id: 'bedroom', x: 30, y: 280, width: 320, height: 240 },
  { id: 'bathroom', x: 470, y: 280, width: 300, height: 240 },
  { id: 'hallway', x: 360, y: 30, width: 100, height: 490 },
  { id: 'entrance', x: 300, y: 530, width: 200, height: 90 },
  { id: 'garden', x: 30, y: 530, width: 260, height: 180 },
  { id: 'outdoor', x: 510, y: 530, width: 260, height: 180 }
];

function Furniture({ room }: { room: RoomId }) {
  switch (room) {
    case 'living-room':
      return (
        <g>
          {/* Hali */}
          <rect x="112" y="88" width="190" height="135"
            rx="12" fill="#475569" opacity=".35" />

          {/* L koltuk */}
          <rect x="48" y="55" width="220" height="52"
            rx="12" fill="#64748b" />
          <rect x="48" y="55" width="57" height="160"
            rx="12" fill="#64748b" />

          <rect x="58" y="65" width="42" height="38"
            rx="6" fill="#94a3b8" />
          <rect x="108" y="65" width="65" height="38"
            rx="6" fill="#94a3b8" />
          <rect x="181" y="65" width="75" height="38"
            rx="6" fill="#94a3b8" />
          <rect x="58" y="112" width="37" height="48"
            rx="6" fill="#94a3b8" />
          <rect x="58" y="168" width="37" height="36"
            rx="6" fill="#94a3b8" />

          {/* Orta sehpa */}
          <rect x="157" y="140" width="92" height="48"
            rx="18" fill="#9a7654" />
          <circle cx="180" cy="162" r="8" fill="#cbd5e1" />

          {/* TV unitesi */}
          <rect x="130" y="232" width="170" height="20"
            rx="4" fill="#78634e" />
          <rect x="160" y="232" width="110" height="7"
            rx="2" fill="#0b1120" />

          <Plant x={323} y={61} />
        </g>
      );

    case 'kitchen':
      return (
        <g>
          {/* Mutfak tezgahi */}
          <rect x="487" y="47" width="266" height="48"
            rx="5" fill="#64748b" />
          <rect x="705" y="95" width="48" height="145"
            rx="5" fill="#64748b" />

          {/* Ocak */}
          <rect x="585" y="54" width="65" height="34"
            rx="4" fill="#172033" />
          {[0, 1, 2, 3].map(i => (
            <circle key={i}
              cx={601 + (i % 2) * 31}
              cy={64 + Math.floor(i / 2) * 15}
              r="6" fill="#475569" />
          ))}

          {/* Evye */}
          <rect x="661" y="54" width="40" height="33"
            rx="6" fill="#94a3b8" />
          <rect x="669" y="61" width="24" height="19"
            rx="5" fill="#475569" />

          {/* Buzdolabi */}
          <rect x="488" y="109" width="54" height="67"
            rx="5" fill="#a8b3c3" />
          <path d="M488 133H542" stroke="#475569" />
          <path d="M532 140V155" stroke="#475569"
            strokeWidth="3" />

          {/* Yemek masasi ve sandalyeler */}
          <rect x="583" y="141" width="92" height="65"
            rx="11" fill="#9a7654" />

          {[594, 644].map(x => (
            <g key={x}>
              <rect x={x} y="122" width="22" height="17"
                rx="4" fill="#64748b" />
              <rect x={x} y="208" width="22" height="17"
                rx="4" fill="#64748b" />
            </g>
          ))}
        </g>
      );

    case 'bedroom':
      return (
        <g>
          {/* Yatak */}
          <rect x="100" y="304" width="156" height="180"
            rx="8" fill="#78634e" />
          <rect x="108" y="315" width="140" height="160"
            rx="9" fill="#cbd5e1" />

          {/* Yastiklar */}
          <rect x="117" y="323" width="56" height="39"
            rx="7" fill="#f1f5f9" />
          <rect x="183" y="323" width="56" height="39"
            rx="7" fill="#f1f5f9" />

          {/* Yorgan */}
          <rect x="108" y="371" width="140" height="104"
            rx="7" fill="#596b91" />
          <path d="M108 386H248" stroke="#8495b8"
            strokeWidth="3" />

          {/* Komodinler */}
          <rect x="52" y="310" width="38" height="38"
            rx="5" fill="#9a7654" />
          <rect x="266" y="310" width="38" height="38"
            rx="5" fill="#9a7654" />
          <circle cx="71" cy="329" r="10" fill="#cbd5e1" />
          <circle cx="285" cy="329" r="10" fill="#cbd5e1" />

          {/* Gardrop */}
          <rect x="290" y="374" width="44" height="117"
            rx="4" fill="#78634e" />
          <path d="M290 431H334" stroke="#a88b70" />
        </g>
      );

    case 'bathroom':
      return (
        <g>
          {/* Dusakabin */}
          <rect x="488" y="298" width="107" height="112"
            rx="6" fill="#3d687b" stroke="#94a3b8"
            strokeWidth="2" />
          <path d="M488 298L595 410"
            stroke="#9dc7d9" opacity=".4" />
          <circle cx="542" cy="353" r="9"
            fill="#94a3b8" />

          {/* Lavabo */}
          <rect x="662" y="299" width="89" height="48"
            rx="7" fill="#cbd5e1" />
          <ellipse cx="706" cy="323"
            rx="30" ry="15" fill="#94a3b8" />
          <circle cx="706" cy="323" r="4" fill="#475569" />

          {/* Tuvalet */}
          <rect x="696" y="390" width="42" height="27"
            rx="5" fill="#cbd5e1" />
          <ellipse cx="717" cy="436"
            rx="25" ry="31" fill="#cbd5e1" />
          <ellipse cx="717" cy="438"
            rx="16" ry="21" fill="#94a3b8" />

          {/* Banyo paspasi */}
          <rect x="609" y="379" width="48" height="86"
            rx="8" fill="#64748b" opacity=".6" />
        </g>
      );

    case 'garden':
      return (
        <g>
          <rect x="44" y="545" width="232" height="150"
            rx="7" fill="#28483b" opacity=".85" />

          <path d="M155 545V695" stroke="#a3a3a3"
            strokeWidth="32" strokeDasharray="23 7"
            opacity=".55" />

          <Plant x={75} y={574} />
          <Plant x={245} y={574} />
          <Plant x={75} y={666} />
          <Plant x={245} y={666} />

          <rect x="190" y="610" width="65" height="20"
            rx="4" fill="#9a7654" />
        </g>
      );

    case 'outdoor':
      return (
        <g>
          <rect x="525" y="545" width="230" height="150"
            rx="6" fill="#475569" opacity=".4" />

          {[0, 1, 2, 3, 4].map(i => (
            <path key={i}
              d={`M525 ${558 + i * 30}H755`}
              stroke="#718096" opacity=".3" />
          ))}

          {/* Dis mekan oturma alani */}
          <circle cx="640" cy="613" r="34"
            fill="#9a7654" />

          <rect x="623" y="555" width="34" height="20"
            rx="5" fill="#64748b" />
          <rect x="623" y="651" width="34" height="20"
            rx="5" fill="#64748b" />
          <rect x="582" y="596" width="20" height="34"
            rx="5" fill="#64748b" />
          <rect x="678" y="596" width="20" height="34"
            rx="5" fill="#64748b" />

          <Plant x={735} y={567} />
        </g>
      );

    default:
      return null;
  }
}

function Plant({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <circle r="17" fill="#164e3b" />
      <circle cx="-6" cy="-4" r="10" fill="#3a8062" />
      <circle cx="6" cy="-3" r="10" fill="#4c956c" />
      <circle cy="6" r="10" fill="#2d6a4f" />
      <circle r="4" fill="#86ad77" />
    </g>
  );
}

export default function FloorPlan() {
  const {
    devices,
    sensors,
    toggleDevice,
    setAllLights
  } = useHomeStore();

  const [selectedRoom, setSelectedRoom] =
    useState<RoomId>('living-room');

  const [zoom, setZoom] = useState(1);

  const fan = devices.find(d => d.id === 'fan-1');
  const door = devices.find(d => d.id === 'door-1');

  const room = ROOMS.find(r => r.id === selectedRoom);

  const roomDevices = devices.filter(
    d => d.room === selectedRoom
  );

  const lights = devices.filter(d => d.type === 'light');
  const activeLights = lights.filter(d => d.isOn).length;

  return (
    <div className="floorplan-page">
      <section className="welcome-section">
        <div>
          <div className="eyebrow">
            <Map size={15} />
            INTERACTIVE HOME MAP
          </div>

          <h1>Ev Kat Planı</h1>

          <p>
            Evinizi görsel olarak keşfedin ve
            cihazlarınızı doğrudan yönetin.
          </p>
        </div>

        <div className="welcome-decoration">
          <Map size={75} strokeWidth={1} />
        </div>
      </section>

      <div className="floorplan-summary">
        <div className="panel floor-stat">
          <Lightbulb size={23} color="#facc15" />
          <div>
            <small>Aktif aydınlatma</small>
            <strong>{activeLights}/8</strong>
          </div>
        </div>

        <div className="panel floor-stat">
          <Thermometer size={23} color="#fb923c" />
          <div>
            <small>Sıcaklık</small>
            <strong>{sensors.temperature.toFixed(1)}°C</strong>
          </div>
        </div>

        <div className="panel floor-stat">
          <Droplets size={23} color="#60a5fa" />
          <div>
            <small>Nem oranı</small>
            <strong>%{sensors.humidity}</strong>
          </div>
        </div>

        <div className="panel floor-stat">
          <ShieldCheck size={23} color="#34d399" />
          <div>
            <small>Sensör durumu</small>
            <strong>
              {sensors.gasDetected
                ? 'Gaz uyarısı'
                : sensors.motionDetected
                  ? 'Hareket var'
                  : 'Normal'}
            </strong>
          </div>
        </div>
      </div>

      <div className="floorplan-layout">
        <section className="panel floorplan-main">
          <div className="floorplan-toolbar">
            <div>
              <h2>Akıllı Ev Modeli</h2>
              <p className="muted">
                Kontrol etmek istediğiniz odayı seçin.
              </p>
            </div>

            <div className="zoom-controls">
              <button
                aria-label="Uzaklaştır"
                onClick={() =>
                  setZoom(z => Math.max(.75, z - .15))
                }
              >
                <ZoomOut size={19} />
              </button>

              <span>{Math.round(zoom * 100)}%</span>

              <button
                aria-label="Yakınlaştır"
                onClick={() =>
                  setZoom(z => Math.min(2, z + .15))
                }
              >
                <ZoomIn size={19} />
              </button>

              <button
                aria-label="Görünümü sıfırla"
                onClick={() => setZoom(1)}
              >
                <Maximize size={18} />
              </button>
            </div>
          </div>

          <div className="floorplan-canvas">
            <div
              className="floorplan-zoom"
              style={{ width: `${zoom * 100}%` }}
            >
              <svg
                viewBox="0 0 800 745"
                className="home-svg"
              >
                <defs>
                  <pattern id="plan-grid"
                    width="20" height="20"
                    patternUnits="userSpaceOnUse">
                    <path d="M20 0H0V20"
                      fill="none"
                      stroke="#64748b"
                      strokeWidth=".4"
                      opacity=".2" />
                  </pattern>

                  <radialGradient id="room-light">
                    <stop offset="0%"
                      stopColor="#fde68a"
                      stopOpacity=".35" />
                    <stop offset="100%"
                      stopColor="#facc15"
                      stopOpacity=".02" />
                  </radialGradient>

                  <filter id="lamp-glow">
                    <feGaussianBlur stdDeviation="5" />
                  </filter>
                </defs>

                <rect width="800" height="745"
                  rx="14" fill="#0e1626" />

                <rect width="800" height="745"
                  fill="url(#plan-grid)" />

                {roomLayout.map(layout => {
                  const light = lights.find(
                    d => d.room === layout.id
                  );

                  const isOn = light?.isOn ?? false;
                  const selected =
                    selectedRoom === layout.id;

                  const roomInfo = ROOMS.find(
                    r => r.id === layout.id
                  );

                  const cx = layout.x + layout.width / 2;
                  const cy = layout.y + layout.height / 2;

                  return (
                    <g
                      key={layout.id}
                      className="interactive-room"
                      role="button"
                      tabIndex={0}
                      aria-label={roomInfo?.name}
                      aria-pressed={selected}
                      onClick={() =>
                        setSelectedRoom(layout.id)
                      }
                      onKeyDown={e => {
                        if (
                          e.key === 'Enter' ||
                          e.key === ' '
                        ) {
                          e.preventDefault();
                          setSelectedRoom(layout.id);
                        }
                      }}
                    >
                      <rect
                        x={layout.x}
                        y={layout.y}
                        width={layout.width}
                        height={layout.height}
                        rx="5"
                        fill={isOn ? '#45402a' : '#263344'}
                        stroke={
                          selected ? '#818cf8' : '#64748b'
                        }
                        strokeWidth={selected ? 4 : 6}
                        className="room-background"
                      />

                      <Furniture room={layout.id} />

                      {isOn && (
                        <rect
                          x={layout.x + 4}
                          y={layout.y + 4}
                          width={layout.width - 8}
                          height={layout.height - 8}
                          fill="url(#room-light)"
                          pointerEvents="none"
                        />
                      )}

                      <circle
                        cx={cx}
                        cy={cy}
                        r="16"
                        fill={isOn ? '#fde047' : '#475569'}
                        opacity=".8"
                        filter={
                          isOn
                            ? 'url(#lamp-glow)'
                            : undefined
                        }
                      />

                      <circle
                        cx={cx}
                        cy={cy}
                        r="7"
                        fill={isOn ? '#fef3c7' : '#94a3b8'}
                        stroke={isOn ? '#facc15' : '#64748b'}
                        strokeWidth="2"
                      />

                      <rect
                        x={cx - Math.min(layout.width - 12, 120) / 2}
                        y={layout.y + layout.height - 27}
                        width={Math.min(layout.width - 12, 120)}
                        height="21"
                        rx="6"
                        fill="#0b1120"
                        opacity=".88"
                      />

                      <text
                        x={cx}
                        y={layout.y + layout.height - 12}
                        textAnchor="middle"
                        fill="#e2e8f0"
                        fontSize="11"
                        fontWeight="600"
                      >
                        {roomInfo?.name}
                      </text>
                    </g>
                  );
                })}

                {/* Pencereler */}
                <g stroke="#7dd3fc"
                  strokeWidth="5"
                  opacity=".75">
                  <path d="M115 30H260" />
                  <path d="M30 115V195" />
                  <path d="M535 30H650" />
                  <path d="M30 355V440" />
                  <path d="M770 335V410" />
                </g>

                {/* Gecis noktalarinin gosterimi */}
                <g stroke="#263344" strokeWidth="9">
                  <path d="M350 185V235" />
                  <path d="M470 185V235" />
                  <path d="M350 345V395" />
                  <path d="M470 345V395" />
                  <path d="M380 520H440" />
                </g>

                {/* Fan */}
                <g
                  transform="translate(730,115)"
                  role="button"
                  tabIndex={0}
                  aria-label="Havalandırmayı değiştir"
                  onClick={() => toggleDevice('fan-1')}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleDevice('fan-1');
                    }
                  }}
                  className="svg-device"
                >
                  <circle r="22"
                    fill="#0f172a"
                    stroke={fan?.isOn ? '#34d399' : '#64748b'}
                    strokeWidth="2" />

                  <g className={fan?.isOn ? 'fan-spinning' : ''}>
                    {[0, 90, 180, 270].map(angle => (
                      <ellipse
                        key={angle}
                        cx="0"
                        cy="-9"
                        rx="5"
                        ry="10"
                        fill={fan?.isOn ? '#34d399' : '#94a3b8'}
                        transform={`rotate(${angle})`}
                      />
                    ))}
                    <circle r="4" fill="#e2e8f0" />
                  </g>
                </g>

                {/* Servo kontrollu giris kapisi */}
                <g
                  transform="translate(370,620)"
                  className="svg-device"
                  role="button"
                  tabIndex={0}
                  aria-label="Giriş kapısını değiştir"
                  onClick={() => toggleDevice('door-1')}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleDevice('door-1');
                    }
                  }}
                >
                  <path d="M0 0A60 60 0 0 0 60 -60"
                    fill="none"
                    stroke="#94a3b8"
                    strokeDasharray="4 4" />

                  <rect
                    x="0"
                    y="-7"
                    width="60"
                    height="9"
                    rx="2"
                    fill={door?.isOn ? '#34d399' : '#b68b60'}
                    className={
                      door?.isOn
                        ? 'entry-door door-open'
                        : 'entry-door'
                    }
                  />
                </g>

                {/* Sicaklik ve nem sensoru */}
                <g transform="translate(310,113)">
                  <circle r="12" fill="#1e3a5f"
                    stroke="#60a5fa" />
                  <text y="4" textAnchor="middle"
                    fontSize="9" fill="#93c5fd">
                    TH
                  </text>
                </g>

                {/* Gaz sensoru */}
                <g
                  transform="translate(568,110)"
                  className={
                    sensors.gasDetected
                      ? 'sensor-alert'
                      : ''
                  }
                >
                  <circle
                    r="13"
                    fill={
                      sensors.gasDetected
                        ? '#991b1b'
                        : '#164e3b'
                    }
                    stroke={
                      sensors.gasDetected
                        ? '#f87171'
                        : '#34d399'
                    }
                  />
                  <text y="3" textAnchor="middle"
                    fontSize="8" fill="#ffffff">
                    GAS
                  </text>
                </g>

                {/* Hareket sensoru */}
                <g
                  transform="translate(410,100)"
                  className={
                    sensors.motionDetected
                      ? 'sensor-alert'
                      : ''
                  }
                >
                  <circle r="13" fill="#312e81"
                    stroke="#818cf8" />
                  <text y="3" textAnchor="middle"
                    fontSize="8" fill="#ffffff">
                    PIR
                  </text>
                </g>

                {/* LDR sensoru */}
                <g transform="translate(260,590)">
                  <circle r="13" fill="#713f12"
                    stroke="#facc15" />
                  <text y="3" textAnchor="middle"
                    fontSize="8" fill="#ffffff">
                    LDR
                  </text>
                </g>
              </svg>
            </div>
          </div>

          <div className="floorplan-legend">
            <span>
              <i style={{ background: '#facc15' }} />
              Işık açık
            </span>

            <span>
              <i style={{ background: '#64748b' }} />
              Işık kapalı
            </span>

            <span>
              <i style={{ background: '#818cf8' }} />
              Seçili oda
            </span>

            <span>
              <i style={{ background: '#34d399' }} />
              Aktif cihaz
            </span>

            <span>
              <i style={{ background: '#f87171' }} />
              Uyarı
            </span>
          </div>
        </section>

        <aside className="floorplan-details">
          <section className="panel">
            <div className="eyebrow">
              ODA YÖNETİMİ
            </div>

            <h2 className="room-title">
              {room?.name}
            </h2>

            <p className="muted">
              {room?.description}
            </p>

            <div className="room-selector">
              {ROOMS.map(item => (
                <button
                  key={item.id}
                  className={
                    selectedRoom === item.id
                      ? 'room-chip selected'
                      : 'room-chip'
                  }
                  onClick={() => setSelectedRoom(item.id)}
                >
                  {item.name}
                </button>
              ))}
            </div>

            <h3 className="floor-subtitle">
              Oda cihazları
            </h3>

            {roomDevices.map(device => {
              const Icon =
                device.type === 'light'
                  ? Lightbulb
                  : device.type === 'fan'
                    ? Fan
                    : device.type === 'door'
                      ? DoorOpen
                      : AlertTriangle;

              return (
                <button
                  className="control-row"
                  key={device.id}
                  onClick={() => toggleDevice(device.id)}
                  aria-pressed={device.isOn}
                >
                  <Icon
                    size={20}
                    color={device.isOn ? '#facc15' : undefined}
                  />

                  <span>{device.name}</span>

                  <div
                    className={
                      `toggle ${device.isOn ? 'on' : ''}`
                    }
                  >
                    <span />
                  </div>
                </button>
              );
            })}
          </section>

          <section className="panel">
            <h2>Toplu Kontrol</h2>

            <div className="floor-actions">
              <button onClick={() => setAllLights(true)}>
                <Sun size={18} />
                Tüm ışıkları aç
              </button>

              <button onClick={() => setAllLights(false)}>
                <Power size={18} />
                Tüm ışıkları kapat
              </button>
            </div>
          </section>

          <section className="panel">
            <h2>Sensör Bilgileri</h2>

            <div className="floor-sensors">
              <div className="sensor-row">
                <Thermometer size={19} />
                <span>Sıcaklık</span>
                <strong>{sensors.temperature.toFixed(1)}°C</strong>
              </div>

              <div className="sensor-row">
                <Sun size={19} />
                <span>Işık</span>
                <strong>%{sensors.lightLevel}</strong>
              </div>

              <div className="sensor-row">
                <Activity size={19} />
                <span>Hareket</span>
                <strong>
                  {sensors.motionDetected ? 'Var' : 'Yok'}
                </strong>
              </div>

              <div className="sensor-row">
                <AlertTriangle size={19} />
                <span>Gaz</span>
                <strong
                  className={
                    sensors.gasDetected ? 'danger' : 'positive'
                  }
                >
                  {sensors.gasDetected ? 'Uyarı' : 'Normal'}
                </strong>
              </div>
            </div>
          </section>

          <div className="floorplan-info">
            <Wifi size={18} />
            <span>
              Kat planı merkezi sistem durumuyla
              eş zamanlı çalışmaktadır.
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}
