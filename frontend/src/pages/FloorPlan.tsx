import { useState } from 'react';
import { Map, Lightbulb, Fan, DoorOpen, Thermometer, Droplets, ShieldCheck, ZoomIn, ZoomOut, Maximize, Power, Activity, Sun, Wind, Volume2, Waves, Move, Monitor, Image, LayoutGrid } from 'lucide-react';
import { useHomeStore } from '../store/homeStore';
import { ROOMS } from '../utils/constants';
import { numberText } from '../utils/format';
import type { RoomId, SensorData } from '../types';
import '../styles/floorplan.css';

// Coordinates follow the actual model photo (768 × 1024).
const layout: {id:RoomId;x:number;y:number;w:number;h:number;ox?:number;oy?:number;ow?:number;oh?:number}[] = [
 {id:'dining-room',x:38,y:100,w:245,h:275,ox:510,oy:530,ow:260,oh:180},
 {id:'bedroom',x:296,y:96,w:278,h:290,ox:30,oy:280,ow:320,oh:240},
 {id:'bathroom',x:586,y:96,w:150,h:290,ox:470,oy:280,ow:300,oh:240},
 {id:'hallway',x:267,y:400,w:422,h:173},
 {id:'entrance',x:700,y:419,w:52,h:139},
 {id:'garden',x:84,y:595,w:218,h:252,ox:30,oy:530,ow:260,oh:180},
 {id:'kitchen',x:309,y:595,w:163,h:294,ox:470,oy:30,ow:300,oh:240},
 {id:'living-room',x:483,y:595,w:254,h:294,ox:30,oy:30,ow:320,oh:240}
];
const roomReadings: Partial<Record<RoomId,{key:keyof SensorData;label:string;unit:string;pin:string}[]>>={
 'living-room':[{key:'temperature',label:'DHT11 Sıcaklık',unit:'°C',pin:'GPIO4'},{key:'humidity',label:'DHT11 Nem',unit:'%',pin:'GPIO4'},{key:'lightLevel',label:'LDR Salon',unit:'%',pin:'GPIO34'},{key:'touch',label:'Dokunmatik',unit:'',pin:'GPIO15'},{key:'oledReady',label:'OLED ekran',unit:'',pin:'I²C'}],
 kitchen:[{key:'gasLevel',label:'MQ-2 Gaz göstergesi',unit:'%',pin:'GPIO33'},{key:'gasDetected',label:'Gaz uyarısı',unit:'',pin:'Eğitim prototipi'}],
 bedroom:[{key:'bedroomLight',label:'LDR Yatak odası',unit:'%',pin:'GPIO35'},{key:'sound',label:'Ses sensörü',unit:'',pin:'GPIO17'}],
 hallway:[{key:'motionDetected',label:'PIR Hareket',unit:'',pin:'GPIO16'}],
 entrance:[{key:'distance',label:'HC-SR04 Mesafe',unit:'cm',pin:'GPIO27 / 14'},{key:'vibration',label:'MPU6050 Sarsıntı',unit:'',pin:'I²C'}],
 garden:[{key:'gardenLight',label:'LDR Bahçe',unit:'%',pin:'GPIO32'},{key:'pressure',label:'BMP280 Basınç',unit:'hPa',pin:'I²C'},{key:'outdoorTemperature',label:'BMP280 Sıcaklık',unit:'°C',pin:'I²C'}],
};
function readingText(sensor:SensorData,key:keyof SensorData,unit:string){
 const v=sensor[key];
 if(!sensor.source||(key==='gasDetected'&&!sensor.gasReady)||(key==='motionDetected'&&!sensor.motionReady))return '—';
 if(typeof v==='boolean')return key==='oledReady'?(v?'Hazır':'Algılanmadı'):(v?'Algılandı':'Yok');
 return numberText(typeof v==='number'?v:undefined,unit,['temperature','outdoorTemperature','pressure','distance'].includes(key)?1:0);
}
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

    case 'dining-room':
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

export default function FloorPlan(){
 const {devices,sensors,settings,toggleDevice,setAllLights}=useHomeStore();
 const [selectedRoom,setSelectedRoom]=useState<RoomId>('living-room');
 const [zoom,setZoom]=useState(1);
 const [photo,setPhoto]=useState(false);
 const room=ROOMS.find(r=>r.id===selectedRoom);
 const lights=devices.filter(d=>d.type==='light');
 const roomDevices=devices.filter(d=>d.room===selectedRoom);
 const activeLights=lights.filter(d=>d.online&&d.isOn).length;
 const fan=devices.find(d=>d.id==='fan-1'),door=devices.find(d=>d.id==='door-1'),curtain=devices.find(d=>d.id==='curtain-1');
 const roomState=(id:RoomId)=>roomReadings[id]?.[0];
 return <div className="floorplan-page">
  <section className="welcome-section"><div><div className="eyebrow"><Map size={15}/> INTERACTIVE HOME MAP</div><h1>Ev Kat Planı</h1><p>1/25 ölçekli gerçek maketinizin odalarını ve sensörlerini keşfedin.</p></div><Map size={75} className="welcome-decoration" strokeWidth={1}/></section>
  <div className="floorplan-summary">
   <div className="panel floor-stat"><Lightbulb size={23} color="#facc15"/><div><small>Aktif aydınlatma</small><strong>{activeLights}/{lights.filter(d=>d.online).length}</strong></div></div>
   <div className="panel floor-stat"><Thermometer size={23} color="#fb923c"/><div><small>Sıcaklık</small><strong>{numberText(sensors.temperature,'°C',1)}</strong></div></div>
   <div className="panel floor-stat"><Droplets size={23} color="#60a5fa"/><div><small>Nem oranı</small><strong>{numberText(sensors.humidity,'%')}</strong></div></div>
   <div className="panel floor-stat"><ShieldCheck size={23} color="#34d399"/><div><small>Sensör durumu</small><strong>{!sensors.source?'Veri yok':sensors.gasDetected?'Gaz uyarısı':sensors.motionDetected?'Hareket var':'İzleniyor'}</strong></div></div>
  </div>
  <div className="floorplan-layout">
   <section className="panel floorplan-main">
    <div className="floorplan-toolbar">
     <div><h2>Akıllı Ev Modeli</h2><p className="muted">Oda düzeni gerçek makete göre düzenlendi.</p></div>
     <div className="zoom-controls">
      <button title="Çizim" aria-label="Çizim görünümü" onClick={()=>setPhoto(false)} style={{color:!photo?'#818cf8':undefined}}><LayoutGrid size={18}/></button>
      <button title="Maket fotoğrafı" aria-label="Maket fotoğrafı" onClick={()=>setPhoto(true)} style={{color:photo?'#818cf8':undefined}}><Image size={18}/></button>
      <button aria-label="Uzaklaştır" onClick={()=>setZoom(z=>Math.max(.75,z-.15))}><ZoomOut size={19}/></button><span>{Math.round(zoom*100)}%</span>
      <button aria-label="Yakınlaştır" onClick={()=>setZoom(z=>Math.min(2,z+.15))}><ZoomIn size={19}/></button><button aria-label="Görünümü sıfırla" onClick={()=>setZoom(1)}><Maximize size={18}/></button>
     </div>
    </div>
    <div className="floorplan-canvas"><div className="floorplan-zoom" style={{width:zoom*100+'%'}}>
    <svg viewBox="0 0 768 1024" className="home-svg" role="group" aria-label="Maket kat planı">
     <defs><pattern id="plan-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#64748b" strokeWidth=".5" opacity=".2"/></pattern><radialGradient id="room-light"><stop offset="0%" stopColor="#fde68a" stopOpacity=".42"/><stop offset="100%" stopColor="#facc15" stopOpacity=".03"/></radialGradient></defs>
     <rect width="768" height="1024" fill="#0e1626"/><rect width="768" height="1024" fill="url(#plan-grid)"/>
     {photo?<image href="/maket.webp" width="768" height="1024" preserveAspectRatio="none"/>:<g><rect x="26" y="82" width="726" height="829" rx="6" fill="#334155" stroke="#64748b" strokeWidth="5"/><rect x="28" y="399" width="236" height="180" fill="#302e28" stroke="#64748b" strokeWidth="3"/><rect x="28" y="582" width="272" height="322" fill="#28483b"/></g>}
     {layout.map(l=>{
      const info=ROOMS.find(r=>r.id===l.id),light=lights.find(d=>d.room===l.id),on=!!light?.online&&light.isOn;
      const selected=l.id===selectedRoom,first=roomState(l.id),cx=l.x+l.w/2,cy=l.y+l.h/2;
      return <g key={l.id} role="button" tabIndex={0} aria-label={info?.name} aria-pressed={selected} onClick={()=>setSelectedRoom(l.id)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setSelectedRoom(l.id);}}} className="interactive-room">
       <rect className="room-background" x={l.x} y={l.y} width={l.w} height={l.h} rx="5" fill={photo?'#0e162640':on?'#45402a':l.id==='garden'?'#28483b':'#263344'} stroke={selected?'#a5b4fc':photo?'#94a3b870':'#64748b'} strokeWidth={selected?5:3}/>
       {!photo&&l.ox!==undefined&&l.oy!==undefined&&l.ow!==undefined&&l.oh!==undefined&&<g transform={`translate(${l.x},${l.y}) scale(${l.w/l.ow},${l.h/l.oh}) translate(${-l.ox},${-l.oy})`} pointerEvents="none"><Furniture room={l.id}/></g>}
       {on&&<rect x={l.x+3} y={l.y+3} width={l.w-6} height={l.h-6} fill="url(#room-light)" pointerEvents="none"/>}
       {light?.online&&<circle cx={cx} cy={cy} r="10" fill={on?'#fde68a':'#64748b'} stroke={on?'#facc15':'#94a3b8'} strokeWidth="2"/>}
       {l.id==='entrance'?<text x={cx} y={cy} textAnchor="middle" fill="#f1f5f9" fontWeight="bold" fontSize="14" transform={`rotate(-90 ${cx} ${cy})`}>GİRİŞ</text>:<><rect x={l.x+7} y={l.y+l.h-48} width={l.w-14} height="42" rx="7" fill="#0b1120" opacity=".94"/><text x={cx} y={l.y+l.h-30} textAnchor="middle" fill="#f1f5f9" fontSize="16" fontWeight="600">{info?.name}</text>{first&&<text x={cx} y={l.y+l.h-13} textAnchor="middle" fill="#a5b4fc" fontSize="13">{readingText(sensors,first.key,first.unit)}</text>}</>}
      </g>;
     })}
     {!photo&&<g stroke="#7dd3fc" strokeWidth="5" opacity=".75"><path d="M390 96H510"/><path d="M38 160V235"/><path d="M737 680V780"/></g>}
     <g transform="translate(430 624)" role="button" tabIndex={0} aria-label="Mutfak fanı kontrolü" onClick={()=>fan?.online&&toggleDevice('fan-1')} onKeyDown={e=>{if(e.key==='Enter'&&fan?.online)toggleDevice('fan-1')}} className="svg-device">
      <circle r="23" fill="#0f172a" stroke={fan?.isOn?'#34d399':'#64748b'} strokeWidth="2"/>
      <g className={fan?.online&&fan.isOn?'fan-spinning':''}>{[0,90,180,270].map(a=><ellipse key={a} cx="0" cy="-10" rx="5" ry="10" fill={fan?.isOn?'#34d399':'#94a3b8'} transform={`rotate(${a})`}/>)}</g>
     </g>
     <g transform="translate(693 488)" role="button" tabIndex={0} aria-label="Ana kapıyı kontrol et" onClick={()=>door?.online&&toggleDevice('door-1')} onKeyDown={e=>{if(e.key==='Enter'&&door?.online)toggleDevice('door-1')}} className="svg-device">
      <circle r="23" fill="#0f172a" stroke={door?.isOn?'#34d399':'#64748b'} strokeWidth="2"/><path d="M-10 12V-13H10V12" fill="none" stroke="#94a3b8" strokeWidth="3"/><rect className={`entry-door ${door?.isOn?'door-open':''}`} x="-8" y="-10" width="16" height="23" rx="2" fill={door?.isOn?'#34d399':'#64748b'}/>
     </g>
     <g transform="translate(527 120)" role="button" tabIndex={0} aria-label="Perde kontrolü" onClick={()=>curtain?.online&&toggleDevice('curtain-1')} onKeyDown={e=>{if(e.key==='Enter'&&curtain?.online)toggleDevice('curtain-1')}} className="svg-device">
      <circle r="23" fill="#0f172a" stroke="#818cf8" strokeWidth="2"/><rect x="-14" y="-13" width="28" height="26" rx="3" fill="#64748b"/><path d={curtain?.isOn?'M-14 -13V13M14 -13V13':'M-8 -13V13M0 -13V13M8 -13V13'} stroke="#dbeafe" strokeWidth="4"/>
     </g>
     {[[520,815,'DHT'],[710,688,'LDR'],[360,628,'MQ2'],[460,459,'PIR'],[325,120,'SES'],[197,630,'BMP'],[256,759,'LDR'],[686,433,'US']].map(([x,y,label])=><g key={String(label)+x} pointerEvents="none" transform={`translate(${x},${y})`}><circle r="17" fill="#132b28" stroke="#34d399" strokeWidth="2"/><text y="4" fill="#a7f3d0" fontSize="9" fontWeight="700" textAnchor="middle">{label}</text></g>)}
    </svg></div></div>
    <div className="floorplan-legend"><span><i style={{background:'#facc15'}}/>Aydınlatma</span><span><i style={{background:'#34d399'}}/>Sensör / modül</span><span><i style={{background:'#818cf8'}}/>Seçili oda</span><span><i style={{background:'#7dd3fc'}}/>Pencere</span></div>
   </section>
   <aside className="floorplan-details">
    <section className="panel"><h2>Oda seçimi</h2><h2 className="room-title">{room?.name}</h2><p className="muted">{room?.description}</p>
     <div className="room-selector">{ROOMS.map(r=><button key={r.id} className={'room-chip '+(r.id===selectedRoom?'selected':'')} onClick={()=>setSelectedRoom(r.id)}>{r.name}</button>)}</div>
     <h3 className="floor-subtitle">Oda cihazları</h3>
     {roomDevices.map(d=>{const Icon=d.type==='light'?Lightbulb:d.type==='fan'?Fan:d.type==='door'?DoorOpen:d.type==='curtain'?Move:ShieldCheck;return <button key={d.id} className="control-row" aria-pressed={d.isOn} disabled={!d.online||d.pending} onClick={()=>toggleDevice(d.id)}><Icon size={19}/><span>{d.name}<small className="muted" style={{display:'block'}}>{d.virtual?(settings.simulationMode?'Sanal cihaz':'Fiziksel modül yok'):d.pending?'Komut bekleniyor':d.online?'Bağlı':'Bağlı değil'}</small></span><div className={'toggle '+(d.isOn?'on':'')}><span/></div></button>;})}
     {!roomDevices.length&&<p className="muted">Kontrol çıkışı bulunmuyor.</p>}
     <div className="floor-actions"><button onClick={()=>setAllLights(true)}><Lightbulb size={18}/>Tüm uygun ışıkları aç</button><button onClick={()=>setAllLights(false)}><Power size={18}/>Tümünü kapat</button></div>
    </section>
    <section className="panel"><h2>Odaya ait sensörler</h2><div className="floor-sensors">
     {(roomReadings[selectedRoom]||[]).map(r=>{const Icon=r.key==='temperature'||r.key==='outdoorTemperature'?Thermometer:r.key==='humidity'?Droplets:r.key==='gasLevel'||r.key==='gasDetected'?Wind:r.key==='sound'?Volume2:r.key==='distance'?Waves:r.key==='oledReady'?Monitor:r.key.toLowerCase().includes('light')?Sun:Activity;return <div className="sensor-row" key={r.key}><Icon size={18}/><span>{r.label}<small className="muted" style={{display:'block'}}>{r.pin}</small></span><strong>{readingText(sensors,r.key,r.unit)}</strong></div>;})}
     {!roomReadings[selectedRoom]?.length&&<p className="muted">Bu odada fiziksel sensör planlanmadı.</p>}
     </div><div className="floorplan-info"><Activity size={20}/>{settings.simulationMode?'Simülasyon verileri — sanal oda ışıkları gösterilebilir.':'Gerçek cihaz verileri — bağlanmayan çıkışlar kapalıdır.'}</div></section>
   </aside>
  </div>
 </div>;
}
