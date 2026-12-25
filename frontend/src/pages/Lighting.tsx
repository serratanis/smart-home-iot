import { useState } from 'react';
import { Activity, BedDouble, House, Lightbulb, Moon, Power, Settings2, Sun, Trees, Zap } from 'lucide-react';
import { useHomeStore } from '../store/homeStore';
import { numberText } from '../utils/format';
import '../styles/lighting.css';

export default function Lighting() {
  const { devices, sensors, settings, connection, automations, setDeviceState, setDeviceMode, updateSensors, updateSettings } = useHomeStore();
  const [draftThreshold, setDraftThreshold] = useState<number | null>(null);
  const simulation = settings.simulationMode;
  const live = simulation ? sensors.source === 'simulation' : connection.connected && sensors.source === 'esp32';
  const led = devices.find(d => d.id === 'light-1');
  const ready = live && !!led?.online;
  const auto = led?.mode === 'automatic';
  const pending = !!led?.pending;
  const threshold = Math.max(5, Math.min(90, settings.lightThreshold));
  const offThreshold = threshold + 5;
  const selectedThreshold = draftThreshold ?? threshold;
  const salon = live ? sensors.lightLevel : undefined;
  const bedroom = live ? sensors.bedroomLight : undefined;
  const garden = live ? sensors.gardenLight : undefined;
  const valid = typeof salon === 'number' && Number.isFinite(salon);
  const customRules = automations.some(r => r.enabled && r.deviceId === 'light-1');
  const sensorCards = [
    { name: 'Salon LDR', icon: House, pin: 'GPIO34', value: salon, note: 'Salon LED otomasyonunun girişi', color: 'salon' },
    { name: 'Yatak Odası LDR', icon: BedDouble, pin: 'GPIO35', value: bedroom, note: 'Perde otomasyonunun girişi', color: 'bedroom' },
    { name: 'Bahçe LDR', icon: Trees, pin: 'GPIO32', value: garden, note: simulation ? 'Sanal bahçe aydınlatması' : 'Dış ortam ışık ölçümü', color: 'garden' },
  ];
  const status = !live ? 'Bağlantı bekleniyor' : !ready ? 'Fiziksel çıkış etkin değil' : pending ? 'Komut bekleniyor' : led?.isOn ? 'Açık' : 'Kapalı';
  const decision = !ready ? 'LED durum bilgisi bekleniyor.' : pending ? 'ESP32 komutu onayladığında durum güncellenecek.' : !settings.automationEnabled ? 'Genel otomasyon motoru kapalı.' : !auto ? 'Manuel mod: LDR ışığı değiştirmez.' : customRules ? 'Özel kurallar eşik otomasyonunu geçersiz kılabilir.' : !valid ? 'Salon LDR ölçümü bekleniyor.' : salon! < threshold ? `Salon karanlık: LED açılmalı.` : salon! >= offThreshold ? 'Salon aydınlık: LED kapanmalı.' : 'Eşik aralığında: LED önceki durumunu korur.';
  const availableLights = devices.filter(d => d.type === 'light' && (simulation || !d.virtual));

  function scene(kind: 'day' | 'night' | 'all' | 'off') {
    availableLights.filter(d => d.online && !d.pending).forEach(d => {
      const on = kind === 'all' || (kind === 'day' && ['living-room','kitchen'].includes(d.room)) || (kind === 'night' && ['hallway','garden','entrance'].includes(d.room));
      // The /control endpoint already switches explicit on/off commands to manual mode.
      setDeviceState(d.id, on);
    });
  }

  return (
    <div className="lighting-page">
      <section className="welcome-section">
        <div>
          <div className="eyebrow"><Lightbulb size={15}/> AYDINLATMA</div>
          <h1>Akıllı Aydınlatma</h1>
          <p>Üç bağımsız ışık sensörü ve salon LED kontrolü.</p>
        </div>
        <div className="welcome-decoration"><Lightbulb size={80} strokeWidth={1}/></div>
      </section>

      <section className="panel ldr-panel">
        <div className="section-heading ldr-section-heading">
          <div><h2>Canlı ışık ölçümleri</h2><p className="muted">LDR · 0–100 normalize ADC değeri (lüks değil)</p></div>
          <span className={`ldr-source ${live ? 'is-live' : ''}`}><span/>{live ? simulation ? 'Simülasyon' : 'ESP32 bağlı' : 'Veri bekleniyor'}</span>
        </div>
        <div className="ldr-grid">
          {sensorCards.map(card => {
            const value = typeof card.value === 'number' && Number.isFinite(card.value) ? card.value : undefined;
            return <article className={`ldr-card ${card.color}`} key={card.pin}>
              <div className="ldr-card-head"><div className="ldr-room-icon"><card.icon size={23}/></div><span className="ldr-pin">{card.pin}</span></div>
              <h3>{card.name}</h3>
              <div className="ldr-number">{numberText(value,'%')}</div>
              <div className="environment-track" role="meter" aria-label={card.name} aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}>
                <div className="environment-fill" style={{width:`${value ?? 0}%`}}/>
              </div>
              <div className="environment-labels"><span>Karanlık</span><span>Aydınlık</span></div>
              <p>{card.note}</p>
            </article>;
          })}
        </div>
        <div className="ldr-updated"><Activity size={14}/> {live ? `Son ölçüm: ${new Date(sensors.timestamp).toLocaleTimeString('tr-TR')}` : 'Yeni veri alındığında değerler otomatik güncellenir.'}</div>
      </section>

      <section className="panel salon-automation">
        <div className="section-heading ldr-section-heading">
          <div><h2>Salon LED · Otomatik aydınlatma</h2><p className="muted">{simulation ? 'Sanal LED' : 'ESP32 GPIO2 · Fiziksel LED'}</p></div>
          <Zap color="#facc15" size={22}/>
        </div>
        <div className="salon-auto-grid">
          <div className={`salon-output ${ready && led?.isOn ? 'led-on' : ''}`}>
            <div className="salon-output-lamp"><Lightbulb size={40}/></div>
            <div><span className="muted">{simulation ? 'Sanal çıkış durumu' : 'ESP32 çıkış durumu'}</span><h3>{status}</h3><p>{ready ? auto ? 'Otomatik mod' : 'Manuel mod' : 'LED etkinleştirilmeden kontrol edilemez'}</p></div>
            <div className="salon-mode-buttons">
              <button className={auto ? 'selected' : ''} disabled={!ready || pending} aria-pressed={auto} onClick={()=>setDeviceMode('light-1','automatic')}><Zap size={16}/> Otomatik</button>
              <button className={!auto ? 'selected' : ''} disabled={!ready || pending} aria-pressed={!auto} onClick={()=>setDeviceMode('light-1','manual')}><Settings2 size={16}/> Manuel</button>
            </div>
            <button className="secondary-button salon-manual" disabled={!ready || pending} onClick={()=>setDeviceState('light-1', !led?.isOn)}><Power size={16}/> LED'i {led?.isOn ? 'kapat' : 'aç'} (manuel)</button>
          </div>
          <div className="salon-rule">
            <div className="salon-rule-top"><span><Sun size={18}/> Salon LDR</span><strong>{numberText(salon,'%')}</strong></div>
            <div className="environment-track"><div className="environment-fill" style={{width:`${valid ? salon ?? 0 : 0}%`}}/><div className="threshold-marker" style={{left:`${threshold}%`}}/><div className="threshold-marker threshold-off" style={{left:`${offThreshold}%`}}/></div>
            <div className="salon-rule-zones"><div><strong>&lt; %{threshold}</strong><span>LED açılır</span></div><div><strong>%{threshold}–{offThreshold-1}</strong><span>Durum korunur</span></div><div><strong>≥ %{offThreshold}</strong><span>LED kapanır</span></div></div>
            <div className="lighting-threshold"><label htmlFor="salon-threshold">Açılma eşiği <strong>%{selectedThreshold}</strong></label><input id="salon-threshold" type="range" min="5" max="90" step="1" value={selectedThreshold} onChange={e=>setDraftThreshold(Number(e.target.value))}/><button className="secondary-button" disabled={draftThreshold === null || selectedThreshold === threshold} onClick={()=>{updateSettings({lightThreshold:selectedThreshold});setDraftThreshold(null);}}>Eşiği kaydet</button></div>
            <div className="salon-decision" role="status"><Zap size={17}/><span>{decision}</span></div>
            {!settings.automationEnabled && <button className="secondary-button" onClick={()=>updateSettings({automationEnabled:true})}>Otomasyon motorunu etkinleştir</button>}
          </div>
        </div>
        <p className="salon-hint muted">Test: Salon LDR'yi kapat, LED'in açılmasını bekle; sonra telefon feneriyle aydınlat. Otomatik modda eşik değişiminden sonra birkaç saniye bekle. Dokunmatik veya manuel kontrol seçilirse otomatik moda yeniden dön.</p>
      </section>

      {simulation && <>
        <section className="panel"><div className="section-heading"><div><h2>Aydınlatma senaryoları</h2><p className="muted">Sanal cihazları kontrol et.</p></div></div><div className="lighting-scenes">
          {([{id:'day',name:'Gündüz Modu',icon:Sun},{id:'night',name:'Gece Modu',icon:Moon},{id:'all',name:'Tüm Işıklar',icon:Lightbulb},{id:'off',name:'Tümünü Kapat',icon:Power}] as const).map(s=><button key={s.id} className={`lighting-scene ${s.id}`} onClick={()=>scene(s.id)}><s.icon size={28}/><strong>{s.name}</strong></button>)}
        </div></section>
        <div className="lighting-layout"><section className="panel"><div className="section-heading"><h2>Sanal oda aydınlatmaları</h2></div><div className="lighting-room-grid">
          {availableLights.map(d=><article key={d.id} className={`lighting-room-card ${d.isOn?'illuminated':''}`}><div className="lighting-room-top"><div className="lighting-lamp"><Lightbulb size={28}/></div><button className={`toggle ${d.isOn?'on':''}`} role="switch" aria-label={d.name} aria-checked={d.isOn} disabled={!d.online || d.pending} onClick={()=>setDeviceState(d.id,!d.isOn)}><span/></button></div><h3>{d.name}</h3><div className="lighting-room-status"><span>{d.isOn?'Açık':'Kapalı'}</span></div><div className="lighting-room-footer"><span>{d.mode==='automatic'?'Otomatik':'Manuel'}</span>{['light-1','light-7'].includes(d.id)&&<button className="secondary-button" onClick={()=>setDeviceMode(d.id,d.mode==='automatic'?'manual':'automatic')}>Mod değiştir</button>}</div></article>)}
        </div></section><section className="panel"><div className="section-heading"><h2>Ortam Simülasyonu</h2><Activity size={20}/></div><div className="environment-actions"><button onClick={()=>updateSensors({lightLevel:90})}><Sun size={27}/><strong>Gündüz</strong><small>%90 ışık</small></button><button onClick={()=>updateSensors({lightLevel:5})}><Moon size={27}/><strong>Gece</strong><small>%5 ışık</small></button></div><div className="lighting-threshold"><label htmlFor="simulate-light">Sanal salon LDR <strong>{numberText(salon,'%')}</strong></label><input id="simulate-light" type="range" min="0" max="100" value={valid ? salon ?? 0 : 0} onChange={e=>updateSensors({lightLevel:Number(e.target.value)})}/></div></section></div>
      </>}
    </div>
  );
}
