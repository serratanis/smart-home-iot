
import { useEffect, useState } from 'react';

import {
  Cpu,
  Lightbulb,
  Fan,
  DoorOpen,
  ShieldAlert, Move,
  Search,
  LayoutGrid,
  List,
  Power,
  PowerOff,
  Zap,
  Settings2,
  X,
  Clock,
  Sun,
  Activity
} from 'lucide-react';

import { useHomeStore } from '../store/homeStore';
import { ROOMS } from '../utils/constants';

import type {
  Device,
  DeviceType,
  OperatingMode
} from '../types';

import '../styles/devices.css';

const deviceIcons = {
  light: Lightbulb,
  fan: Fan,
  door: DoorOpen,
  curtain: Move,
  alarm: ShieldAlert
};

const deviceLabels = {
  light: 'Aydınlatma',
  fan: 'Havalandırma',
  door: 'Kapı',
  curtain: 'Perde',
  alarm: 'Yazılım alarmı'
};

function formatDate(value: string) {
  return new Date(value).toLocaleString('tr-TR');
}

export default function Devices() {
  const {
    devices, settings,
    toggleDevice,
    setDeviceMode,
    setAllLights
  } = useHomeStore();

  const [search, setSearch] = useState('');
  const [roomFilter, setRoomFilter] = useState('all');

  const [typeFilter, setTypeFilter] =
    useState<DeviceType | 'all'>('all');

  const [statusFilter, setStatusFilter] =
    useState('all');

  const [view, setView] =
    useState<'grid' | 'table'>('grid');

  const [selectedDeviceId, setSelectedDeviceId] =
    useState<string | null>(null);

  const selectedDevice = devices.find(
    d => d.id === selectedDeviceId
  );

  const activeCount = devices.filter(
    d => d.isOn
  ).length;

  const filteredDevices = devices.filter(device => {
    const matchesSearch = device.name
      .toLocaleLowerCase('tr-TR')
      .includes(search.toLocaleLowerCase('tr-TR'));

    const matchesRoom =
      roomFilter === 'all' ||
      device.room === roomFilter;

    const matchesType =
      typeFilter === 'all' ||
      device.type === typeFilter;

    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' && device.isOn) ||
      (statusFilter === 'inactive' && !device.isOn);

    return (
      matchesSearch &&
      matchesRoom &&
      matchesType &&
      matchesStatus
    );
  });

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedDeviceId(null);
      }
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener(
        'keydown',
        handleEscape
      );
    };
  }, []);

  function getRoomName(device: Device) {
    return ROOMS.find(
      room => room.id === device.room
    )?.name ?? device.room;
  }

  function resetFilters() {
    setSearch('');
    setRoomFilter('all');
    setTypeFilter('all');
    setStatusFilter('all');
  }

  return (
    <div className="devices-page">

      <section className="welcome-section">
        <div>
          <div className="eyebrow">
            <Cpu size={15} />
            DEVICE MANAGEMENT CENTER
          </div>

          <h1>Cihaz Yönetimi</h1>

          <p>
            Tüm akıllı ev cihazlarınızı
            tek bir merkezden izleyin ve yönetin.
          </p>
        </div>

        <div className="welcome-decoration">
          <Cpu size={80} strokeWidth={1} />
        </div>
      </section>

      <div className="devices-summary">

        {[
          {
            name: 'Toplam Cihaz',
            value: devices.length,
            icon: Cpu,
            color: 'purple'
          },
          {
            name: 'Aktif Cihaz',
            value: activeCount,
            icon: Power,
            color: 'green'
          },
          {
            name: 'Pasif Cihaz',
            value: devices.length - activeCount,
            icon: PowerOff,
            color: 'neutral'
          },
          {
            name: 'Otomatik Mod',
            value: devices.filter(
              d => d.mode === 'automatic'
            ).length,
            icon: Zap,
            color: 'orange'
          }
        ].map(metric => (
          <div
            className="panel device-summary-card"
            key={metric.name}
          >
            <div className={`metric-icon ${metric.color}`}>
              <metric.icon size={22} />
            </div>

            <div>
              <small>{metric.name}</small>
              <h2>{metric.value}</h2>
            </div>
          </div>
        ))}
      </div>

      <section className="panel device-filter-panel">

        <div className="section-heading">
          <div>
            <h2>Tüm Cihazlar</h2>

            <p className="muted">
              {filteredDevices.length} cihaz gösteriliyor
            </p>
          </div>

          <div className="view-switch">

            <button
              className={view === 'grid' ? 'selected' : ''}
              onClick={() => setView('grid')}
              aria-label="Kart görünümü"
              aria-pressed={view === 'grid'}
            >
              <LayoutGrid size={19} />
            </button>

            <button
              className={view === 'table' ? 'selected' : ''}
              onClick={() => setView('table')}
              aria-label="Tablo görünümü"
              aria-pressed={view === 'table'}
            >
              <List size={20} />
            </button>

          </div>
        </div>

        <div className="device-filters">

          <div className="device-search">
            <Search size={19} />

            <input
              type="search"
              placeholder="Cihaz adına göre ara..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <select
            aria-label="Oda filtresi"
            value={roomFilter}
            onChange={e => setRoomFilter(e.target.value)}
          >
            <option value="all">Tüm Odalar</option>

            {ROOMS.map(room => (
              <option key={room.id} value={room.id}>
                {room.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Cihaz türü filtresi"
            value={typeFilter}
            onChange={e =>
              setTypeFilter(
                e.target.value as DeviceType | 'all'
              )
            }
          >
            <option value="all">Tüm Türler</option>
            <option value="light">Aydınlatma</option>
            <option value="fan">Havalandırma</option>
            <option value="door">Kapı</option>
            <option value="alarm">Alarm</option><option value="curtain">Perde</option>
          </select>

          <select
            aria-label="Cihaz durumu filtresi"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="all">Tüm Durumlar</option>
            <option value="active">Aktif</option>
            <option value="inactive">Pasif</option>
          </select>

          <button
            className="secondary-button"
            onClick={resetFilters}
          >
            Temizle
          </button>

        </div>

        <div className="bulk-actions">
          <button
            onClick={() => setAllLights(true)}
          >
            <Sun size={17} />
            Tüm ışıkları aç
          </button>

          <button
            onClick={() => setAllLights(false)}
          >
            <Power size={17} />
            Tüm ışıkları kapat
          </button>
        </div>
      </section>

      {filteredDevices.length === 0 ? (
        <section className="panel devices-empty">
          <Search size={42} strokeWidth={1} />
          <h2>Cihaz bulunamadı</h2>

          <p>
            Arama kriterlerinizi değiştirmeyi deneyin.
          </p>

          <button
            className="secondary-button"
            onClick={resetFilters}
          >
            Filtreleri temizle
          </button>
        </section>

      ) : view === 'grid' ? (

        <div className="managed-device-grid">

          {filteredDevices.map(device => {
            const Icon = deviceIcons[device.type];

            return (
              <article
                className={`panel managed-device ${
                  device.isOn ? 'managed-device-active' : ''
                }`}
                key={device.id}
              >
                <div className="managed-device-top">

                  <div className={`managed-icon ${
                    device.isOn ? 'active' : ''
                  }`}>
                    <Icon size={25} />
                  </div>

                  <button
                    className={`toggle ${
                      device.isOn ? 'on' : ''
                    }`}
                    role="switch"
                    disabled={!device.online || device.pending}
                    aria-checked={device.isOn}
                    aria-label={`${device.name} kontrolü`}
                    onClick={() =>
                      toggleDevice(device.id)
                    }
                  >
                    <span />
                  </button>

                </div>

                <h3>{device.name}</h3>
                <p className="muted">
                  {getRoomName(device)}
                </p>

                <div className="managed-device-badges">

                  <span className={`device-status ${
                    device.isOn ? 'active' : ''
                  }`}>
                    <i />
                    {!device.online ? 'Bağlı değil' : device.isOn ? 'Aktif' : 'Pasif'}
                  </span>

                  <span className="device-type">
                    {deviceLabels[device.type]}
                  </span>

                </div>

                <div className="managed-device-footer">

                  <span className="device-mode">
                    {device.mode === 'automatic'
                      ? <Zap size={15} />
                      : <Settings2 size={15} />}

                    {device.mode === 'automatic'
                      ? 'Otomatik'
                      : 'Manuel'}
                  </span>

                  <button
                    className="device-detail-button"
                    onClick={() =>
                      setSelectedDeviceId(device.id)
                    }
                  >
                    Detaylar
                  </button>

                </div>
              </article>
            );
          })}
        </div>

      ) : (

        <section className="panel device-table-wrapper">
          <table className="device-table">

            <thead>
              <tr>
                <th>Cihaz</th>
                <th>Oda</th>
                <th>Tür</th>
                <th>Durum</th>
                <th>Çalışma Modu</th>
                <th>Kontrol</th>
                <th>Detay</th>
              </tr>
            </thead>

            <tbody>
              {filteredDevices.map(device => {
                const Icon = deviceIcons[device.type];

                return (
                  <tr key={device.id}>
                    <td>
                      <div className="table-device-name">
                        <Icon size={20} />
                        <strong>{device.name}</strong>
                      </div>
                    </td>

                    <td>{getRoomName(device)}</td>
                    <td>{deviceLabels[device.type]}</td>

                    <td>
                      <span className={`device-status ${
                        device.isOn ? 'active' : ''
                      }`}>
                        <i />
                        {!device.online ? 'Bağlı değil' : device.isOn ? 'Aktif' : 'Pasif'}
                      </span>
                    </td>

                    <td>
                      {device.mode === 'automatic'
                        ? 'Otomatik'
                        : 'Manuel'}
                    </td>

                    <td>
                      <button
                        className={`toggle ${
                          device.isOn ? 'on' : ''
                        }`}
                        role="switch"
                        disabled={!device.online || device.pending}
                    aria-checked={device.isOn}
                        aria-label={`${device.name} kontrolü`}
                        onClick={() =>
                          toggleDevice(device.id)
                        }
                      >
                        <span />
                      </button>
                    </td>

                    <td>
                      <button
                        className="device-detail-button"
                        onClick={() =>
                          setSelectedDeviceId(device.id)
                        }
                      >
                        <Settings2 size={17} />
                      </button>
                    </td>

                  </tr>
                );
              })}
            </tbody>

          </table>
        </section>
      )}

      {selectedDevice && (

        <div
          className="device-modal-backdrop"
          onClick={() => setSelectedDeviceId(null)}
        >

          <section
            className="device-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Cihaz detayları"
            onClick={e => e.stopPropagation()}
          >

            <div className="device-modal-header">

              <div>
                <div className="eyebrow">
                  DEVICE INFORMATION
                </div>

                <h2>{selectedDevice.name}</h2>
              </div>

              <button
                className="icon-button"
                aria-label="Kapat"
                onClick={() => setSelectedDeviceId(null)}
              >
                <X size={23} />
              </button>

            </div>

            <div className="device-modal-information">

              <div>
                <small>Cihaz Kimliği</small>
                <strong>{selectedDevice.id}</strong>
              </div>

              <div>
                <small>Konum</small>
                <strong>{getRoomName(selectedDevice)}</strong>
              </div>

              <div>
                <small>Cihaz Türü</small>

                <strong>
                  {deviceLabels[selectedDevice.type]}
                </strong>
              </div>

              <div>
                <small>Çalışma Durumu</small>

                <strong>
                  {!selectedDevice.online ? 'Bağlı değil' : selectedDevice.isOn ? 'Aktif' : 'Pasif'}
                </strong>
              </div>

            </div>

            <h3>Çalışma Modu</h3>

            <div className="device-mode-options">

              {(['manual', 'automatic'] as OperatingMode[])
                .map(mode => (
                  <button
                    key={mode}
                    className={
                      selectedDevice.mode === mode
                        ? 'selected'
                        : ''
                    }
                    disabled={!selectedDevice.online || selectedDevice.pending || (selectedDevice.type==="door" && mode==="automatic")}
                    onClick={() =>
                      setDeviceMode(selectedDevice.id, mode)
                    }
                  >
                    {mode === 'manual'
                      ? <Settings2 size={22} />
                      : <Zap size={22} />}

                    <strong>
                      {mode === 'manual'
                        ? 'Manuel'
                        : 'Otomatik'}
                    </strong>

                    <small>
                      {mode === 'manual'
                        ? 'Kullanıcı kontrolü'
                        : 'Otomasyon kontrolü'}
                    </small>

                  </button>
                ))}

            </div>

            <div className="device-last-update">
              <Clock size={18} />

              <div>
                <small>Son güncelleme</small>

                <strong>
                  {formatDate(selectedDevice.lastUpdated)}
                </strong>
              </div>
            </div>

            <div className="device-simulation-notice">
              <Activity size={17} />

              <span>
                {settings.simulationMode ? "Simülasyon ortamı" : selectedDevice.virtual ? "Fiziksel çıkış bağlı değil; yazılım göstergesi / sanal cihaz." : selectedDevice.online ? "ESP32 tarafından bildirilen komut durumu." : "ESP32 çevrimdışı veya çıkış firmware içinde kapalı."}
              </span>
            </div>

            <button
              className={`device-primary-action ${
                selectedDevice.isOn ? 'turn-off' : ''
              }`}
              disabled={!selectedDevice.online || selectedDevice.pending}
              onClick={() =>
                toggleDevice(selectedDevice.id)
              }
            >
              <Power size={19} />

              {selectedDevice.isOn
                ? 'Cihazı Kapat'
                : 'Cihazı Aç'}
            </button>

          </section>
        </div>
      )}

    </div>
  );
}
