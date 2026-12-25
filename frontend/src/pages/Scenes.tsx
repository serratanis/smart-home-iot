import { uid } from '../utils/format';

import { useState } from 'react';

import {
  Layers, House, Moon, Sun, LogOut,
  Play, Plus, Trash2, Sparkles
} from 'lucide-react';

import { useHomeStore } from '../store/homeStore';

import '../styles/modules.css';

export default function Scenes() {
  const {
    devices, scenes, activateScene, settings,
    addScene, removeScene,
    setDeviceMode, addActivity
  } = useHomeStore();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const icons = {
    home: House,
    away: LogOut,
    sleep: Moon,
    'all-on': Sun
  };

  function saveScene(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim()) return;

    addScene({
      id: uid(),
      name: name.trim(),
      description: description.trim() || 'Kişisel ev senaryosu',
      icon: 'layers',
      actions: devices
        .filter(d => ['light','fan','curtain'].includes(d.type) && d.online)
        .map(device => ({
          deviceId: device.id,
          isOn: device.isOn
        }))
    });

    addActivity(
      'Yeni senaryo',
      `${name} senaryosu kaydedildi.`,
      'success'
    );

    setName('');
    setDescription('');
  }

  return (
    <div className="module-page">
      <section className="welcome-section">
        <div>
          <div className="eyebrow">
            <Layers size={15} /> PERSONALIZED LIVING
          </div>
          <h1>Akıllı Ev Senaryoları</h1>
          <p>Tek dokunuşla evinizi yaşam tarzınıza uyarlayın.</p>
        </div>
        <Layers size={80} className="welcome-decoration" />
      </section>

      <div className="scene-gallery">
        {scenes.map(scene => {
          const Icon = icons[scene.id as keyof typeof icons] || Sparkles;

          return (
            <article className="panel custom-scene" key={scene.id}>
              <div className="scene-art">
                <Icon size={65} strokeWidth={1.2} />
              </div>

              <h2>{scene.name}</h2>
              <p className="muted">{scene.description}</p>

              <div className="scene-device-list">
                {scene.actions.map(action => (
                  <div key={action.deviceId}>
                    <span>
                      {devices.find(d => d.id === action.deviceId)?.name}{!settings.simulationMode&&!devices.find(d=>d.id===action.deviceId)?.online?" (bağlı değil)":""}
                    </span>
                    <strong className={action.isOn ? 'positive' : 'muted'}>
                      {action.isOn ? 'Açık' : 'Kapalı'}
                    </strong>
                  </div>
                ))}
              </div>

              <button
                className="module-button"
                onClick={() => {
                  scene.actions.filter(action=>devices.find(d=>d.id===action.deviceId)?.online).forEach(action =>
                    setDeviceMode(action.deviceId, 'manual')
                  );
                  activateScene(scene.id);
                }}
              >
                <Play size={18} /> Senaryoyu Etkinleştir
              </button>

              {!(scene.id in icons) && (
                <button
                  className="module-button secondary"
                  onClick={() => removeScene(scene.id)}
                >
                  <Trash2 size={17} /> Senaryoyu Sil
                </button>
              )}
            </article>
          );
        })}
      </div>

      <section className="panel">
        <h2>Kendi Senaryonu Oluştur</h2>
        <p className="muted">
          Aydınlatma, perde ve fan durumlarını kişisel bir senaryo olarak kaydet.
        </p>

        <form className="module-form" onSubmit={saveScene}>
          <label>Senaryo Adı</label>
          <input
            required
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Örn. Film Gecesi"
          />

          <label>Açıklama</label>
          <input
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Senaryonun kullanım amacı"
          />

          <button className="module-button" type="submit">
            <Plus size={18} />
            Mevcut Cihaz Durumlarını Kaydet
          </button>
        </form>
      </section>
    </div>
  );
}
