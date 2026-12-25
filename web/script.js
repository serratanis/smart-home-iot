const $=s=>document.querySelector(s);
const rooms=[
 {id:'dining',name:'Yemek odası',area:[5,10,31,27],icon:'♧',desc:'Yemek alanı; bu sürümde bağımsız LED yok.',sensors:[],devices:[]},
 {id:'bedroom',name:'Yatak odası',area:[38,9,37,29],icon:'▤',desc:'Perde otomasyonu ve ışık/ses takibi',sensors:['bedroomLight','sound'],devices:['curtain']},
 {id:'bath',name:'Banyo',area:[76,9,20,29],icon:'◌',desc:'Maketin banyo bölümü; sensör ve bağımsız LED henüz bağlı değil.',sensors:[],devices:[]},
 {id:'hall',name:'Koridor',area:[35,39,55,17],icon:'↔',desc:'Geçiş alanının hareket takibi',sensors:['motion'],devices:[]},
 {id:'entrance',name:'Giriş',area:[90,43,8,12],icon:'▯',desc:'Motorlu ana kapı, yaklaşma ve sarsıntı algılama',sensors:['distance','vibration'],devices:['door']},
 {id:'garden',name:'Bahçe',area:[12,57,27,26],icon:'♣',desc:'Dış ortam ve gün ışığı ölçümü',sensors:['gardenLight','outdoorTemperature','pressure'],devices:[]},
 {id:'kitchen',name:'Mutfak',area:[39,57,23,31],icon:'◉',desc:'MQ-2 prototip uyarısı ve otomatik havalandırma',sensors:['gasLevel','gasDetected'],devices:['fan']},
 {id:'living',name:'Salon',area:[63,57,33,30],icon:'⌂',desc:'İç ortam, dokunmatik ve akıllı aydınlatma',sensors:['temperature','humidity','salonLight','touch','oledReady'],devices:['light']}
];
const info={
 temperature:['Sıcaklık','DHT11','°C','🌡'],humidity:['Nem','DHT11','%','◉'],outdoorTemperature:['Dış sıcaklık','BMP280','°C','🌡'],pressure:['Basınç','BMP280','hPa','◴'],
 salonLight:['Işık düzeyi','LDR · GPIO34','%','☀'],bedroomLight:['Işık düzeyi','LDR · GPIO35','%','☀'],gardenLight:['Işık düzeyi','LDR · GPIO32','%','☀'],
 gasLevel:['Gaz göstergesi','MQ-2 · ham ADC yüzdesi','%','⚠'],gasDetected:['Gaz uyarısı','MQ-2 · deney eşiği','','⚠'],
 motion:['Hareket','PIR · GPIO16','','◈'],distance:['Yaklaşma mesafesi','HC-SR04','cm','↔'],sound:['Ses eşiği','KY-038 · dijital','','♪'],touch:['Dokunma','TTP223','','✋'],vibration:['Sarsıntı','MPU6050','','◈'],
 sdReady:['SD kart','8 GB MicroSD','','▣'],oledReady:['OLED ekran','I²C','','▣'],dhtReady:['DHT11','GPIO4','','◉'],bmpReady:['BMP280','I²C','','◉'],mpuReady:['MPU6050','I²C','','◉']
};
const deviceInfo={fan:['Havalandırma','L9110 · D5','⟳'],door:['Ana kapı','SG90 · D25','▯'],curtain:['Otomatik perde','SG90 · D26','▥'],light:['Salon LED','Tek LED · D2 (bağlanacak)','☀']};
const tabs=[['home','⌂','Ev planı'],['devices','◉','Cihazlar'],['analytics','⌁','Analiz'],['events','◴','Olaylar'],['settings','⚙','Ayarlar']];
let token=localStorage.getItem('sh.key')||'',state=null,page='home',selected='living',chartKey='temperature',busy=false,history=[],fetching=false,onlineError=false;
let theme=localStorage.getItem('sh.theme')||'light';document.documentElement.dataset.theme=theme;
function esc(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function fmt(key,value){if(value===null||value===undefined)return '—';if(typeof value==='boolean'){if(key.endsWith('Ready'))return value?'Hazır':'Algılanmadı';return value?(key==='gasDetected'?'Uyarı':'Algılandı'):'Yok';}let unit=info[key]?.[2]||'';return value.toLocaleString('tr-TR',{maximumFractionDigits:1})+(unit==='%'?'%':unit?' '+unit:'');}
async function api(path,body){let options={headers:{Authorization:'Bearer '+token}};if(body!==undefined){options.method='POST';options.headers['Content-Type']='application/json';options.body=JSON.stringify(body);}const r=await fetch('/api/'+path,options);const data=await r.json();if(!r.ok){let e=Error(data.error||'İstek başarısız.');e.status=r.status;throw e;}return data;}
function showNotice(msg){$('#notice').textContent=msg;$('#notice').hidden=!msg;}
function renderStatus(){
 if(!state)return;const sim=state.mode==='simulation',live=state.online,conn=$('#conn');conn.className='pill '+(sim?'warn':live?'':'danger');conn.textContent=onlineError?'Sunucu bağlantısı kesildi':sim?'● SİMÜLASYON':live?'● ESP32 ÇEVRİMİÇİ':'● ESP32 BEKLENİYOR';
 $('#modeToggle').textContent=sim?'Gerçek cihaza geç':'Simülasyona geç';$('#modeToggle').disabled=busy||onlineError;
 if(onlineError)showNotice('Sunucuya bağlantı yok. Görünen değerler güncel olmayabilir.');
 else if(!sim&&!live)showNotice('Gerçek cihazdan veri gelmiyor. Kontroller kapatıldı; simülasyon değerleri gösterilmiyor.');
 else if(state.sensors?.gasDetected)showNotice((sim?'Simülasyon: ':'')+'MQ-2 uyarısı! Fan otomatik çalışır. Eğitim amaçlı maket; gerçek gaz alarmı değildir.');
 else showNotice('');
}
function reading(k){let i=info[k],v=state?.sensors?.[k];return '<div class="reading"><div><span class="reading-icon">'+i[3]+'</span><div>'+i[0]+'<small>'+i[1]+'</small></div></div><strong>'+fmt(k,v)+'</strong></div>';}
function dev(id){let [name,sub,icon]=deviceInfo[id],v=state?.outputs?.[id],mode=state?.modes?.[id],pending=state?.pending?.[id],disabled=(!state||onlineError||state.mode==='real'&&(!state.online||v===null||v===undefined)||busy||pending);let label=id==='door'||id==='curtain'?(v===true?'Açık komutu':v===false?'Kapalı komutu':'—'):(v===true?'Açık':v===false?'Kapalı':'—');return '<div class="device"><div><h3>'+icon+' '+name+'</h3><p>'+sub+'</p><p>'+label+(pending?' · Komut bekleniyor':'')+'</p></div><div class="dev-actions"><button class="toggle '+(v?'on':'')+'" data-control="'+id+'" aria-label="'+name+' durumunu değiştir" role="switch" aria-checked="'+(v===true)+'" '+(disabled?'disabled':'')+'></button>'+(id!=='door'?'<select class="mode-select" data-mode="'+id+'" aria-label="'+name+' modu" '+(disabled?'disabled':'')+'><option value="auto" '+(mode==='auto'?'selected':'')+'>Otomatik</option><option value="manual" '+(mode==='manual'?'selected':'')+'>Manuel</option></select>':'')+'</div></div>';}
function metric(k){return '<div class="panel metric"><span class="metric-icon">'+info[k][3]+'</span><div><small>'+info[k][0]+'</small><strong>'+fmt(k,state?.sensors?.[k])+'</strong></div></div>';}
function roomVal(r){const k=r.sensors[0];return k?fmt(k,state?.sensors?.[k]):'';}
function scenarios(){return '<div class="panel quick"><div class="panel-head"><div><h2>Simülasyon senaryoları</h2><p>Yalnızca örnek verileri değiştirir.</p></div></div><div class="quick-grid">'+[['normal','Normal'],['gas','⚠ Gaz uyarısı'],['dark','☾ Hava karardı'],['motion','◈ Hareket'],['sound','♪ Ses'],['vibration','◈ Titreşim'],['touch','✋ Dokunma']].map(([v,n])=>'<button class="secondary" data-scenario="'+v+'">'+n+'</button>').join('')+'</div></div>';}
function roomDetail(){const r=rooms.find(r=>r.id===selected);return '<div class="panel room-card"><div class="panel-head"><div><small>Seçili bölüm</small><h2>'+r.icon+' '+r.name+'</h2><p class="sub">'+r.desc+'</p></div></div>'+(r.sensors.length?'<div class="group-title">Sensörler</div><div class="room-info">'+r.sensors.map(reading).join('')+'</div>':'<div class="empty">Bu bölüme elektronik bağlantı yapılmadı.</div>')+(r.devices.length?'<div class="group-title">Kontroller</div>'+r.devices.map(dev).join(''):'')+'</div>';}
function home(){return '<div class="summary">'+['temperature','humidity','gasLevel','gardenLight'].map(metric).join('')+'</div><div class="dashboard"><div class="panel"><div class="panel-head"><div><h2>Maketin kat planı</h2><p>Gerçek maket fotoğrafı • Bir alana dokun</p></div><span class="pill">8 bölüm</span></div><div class="floor-wrap"><div class="floor">'+rooms.map(r=>'<button class="room '+(selected===r.id?'sel':'')+'" style="left:'+r.area[0]+'%;top:'+r.area[1]+'%;width:'+r.area[2]+'%;height:'+r.area[3]+'%" data-room="'+r.id+'" aria-label="'+r.name+'" aria-pressed="'+(selected===r.id)+'"><span>'+ (r.id==='entrance'?'Giriş':r.name)+'</span>'+(roomVal(r)&&r.id!=='entrance'?'<i>'+roomVal(r)+'</i>':'')+'</button>').join('')+'</div></div><div class="legend"><span>▣ Fotoğraflı gerçek plan</span><span>● Seçili bölüm yeşil çerçeveli</span></div></div><div id="roomDetails">'+roomDetail()+(state?.mode==='simulation'?scenarios():'')+'</div></div>';}
function allDevices(){return '<div class="section-grid">'+rooms.map(r=>'<div class="panel"><h2>'+r.icon+' '+r.name+'</h2><p class="muted">'+r.desc+'</p>'+r.sensors.map(reading).join('')+r.devices.map(dev).join('')+(!r.sensors.length&&!r.devices.length?'<p class="empty">Bağlı sensör veya çıkış bulunmuyor.</p>':'')+'</div>').join('')+'<div class="panel"><h2>Merkezi donanım</h2>'+['sdReady','oledReady','dhtReady','bmpReady','mpuReady'].map(reading).join('')+'</div></div>';}
function analytics(){return '<div class="panel"><div class="panel-head"><div><h2>Sensör geçmişi</h2><p>'+ (state?.mode==='simulation'?'Simülasyon':'Gerçek ESP32')+' kayıtları • SQLite</p></div></div><div class="chart-toolbar"><select id="chartKey" aria-label="Grafik sensörü">'+Object.keys(info).filter(k=>!['gasDetected','motion','sound','touch','vibration','sdReady','oledReady','dhtReady','bmpReady','mpuReady'].includes(k)).map(k=>'<option value="'+k+'" '+(chartKey===k?'selected':'')+'>'+info[k][0]+' · '+info[k][1]+'</option>').join('')+'</select><button class="secondary" id="csv">CSV indir</button><span id="recordCount" class="muted"></span></div><div class="chart"><canvas id="plot" aria-label="Sensör zaman serisi"></canvas></div><div id="chartNote" class="muted"></div></div>';}
function events(){return '<div class="panel"><div class="panel-head"><h2>Olay günlüğü</h2><span class="pill">'+(state?.mode==='simulation'?'Simülasyon':'ESP32')+'</span></div><div class="list">'+(state?.events?.length?state.events.map(e=>'<article class="log"><time>'+new Date(e.ts).toLocaleTimeString('tr-TR')+'</time><div><b>'+esc(e.title)+'</b><p>'+esc(e.detail)+'</p></div></article>').join(''):'<div class="empty">Henüz kayıt yok.</div>')+'</div></div>';}
function settings(){return '<div class="section-grid"><div class="panel"><h2>Bağlantı</h2><div class="reading"><span>Sunucu</span><strong>'+esc(location.host)+'</strong></div><div class="reading"><span>Kaynak</span><strong>'+ (state?.mode==='simulation'?'Simülasyon':'ESP32')+'</strong></div><div class="reading"><span>Son ESP32 verisi</span><strong>'+ (state?.lastSeen?new Date(state.lastSeen).toLocaleTimeString('tr-TR'):'—')+'</strong></div><div class="reading"><span>Firmware</span><strong>'+esc(state?.firmware||'—')+'</strong></div><p class="empty">Telefon ve Mac aynı yerel ağda olmalı. iPhone Safari’de Paylaş → Ana Ekrana Ekle ile kısayol oluşturabilirsin. Sunucuyu Mac’te açık tut.</p></div><div class="panel"><h2>Görünüm ve oturum</h2><div class="quick-grid"><button class="secondary" id="theme2">☾ Tema değiştir</button><button class="secondary" id="logout2">Çıkış</button></div><div class="group-title">Donanım sınırları</div><p class="empty">MCP23017 kullanılmıyor. Tek salon LED’i GPIO2’ye bağlanacak. Diğer odalarda fiziksel aydınlatma çıkışı yok. Kapı ve perde durumu komut durumudur, bağımsız konum geri bildirimi değildir.</p></div></div>';}
function render(){
 $('#nav').innerHTML=tabs.map(([id,icon,label])=>'<button class="nav-btn '+(page===id?'active':'')+'" data-page="'+id+'"><span class="nav-icon">'+icon+'</span>'+label+'</button>').join('');
 $('#pageTitle').textContent={home:'Akıllı evim',devices:'Cihazlar ve sensörler',analytics:'Veri analizi',events:'Olay günlüğü',settings:'Sistem ayarları'}[page];
 $('#content').innerHTML=({home,devices:allDevices,analytics,events,settings}[page])();renderStatus();if(page==='analytics')loadHistory();
}
function redraw(){if(page==='analytics'){renderStatus();loadHistory();return;}if(document.activeElement?.tagName==='SELECT'){renderStatus();return;}render();}
async function loadHistory(){if(fetching)return;fetching=true;try{history=await api('history?limit=240');if(page==='analytics')drawChart();}catch{}finally{fetching=false;}}
function drawChart(){
 const canvas=$('#plot');if(!canvas)return;const box=canvas.getBoundingClientRect(),dpr=devicePixelRatio||1;canvas.width=box.width*dpr;canvas.height=box.height*dpr;const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);const w=box.width,h=box.height,points=history.map(r=>({t:r.ts,y:r[chartKey]})).filter(r=>typeof r.y==='number');
 $('#recordCount').textContent=history.length+' kayıt';$('#chartNote').textContent=points.length?'Son ölçüm: '+fmt(chartKey,points.at(-1).y):'Henüz bu sensör için kayıt yok.';
 const muted=getComputedStyle(document.documentElement).getPropertyValue('--muted'),line=getComputedStyle(document.documentElement).getPropertyValue('--line');ctx.font='11px system-ui';ctx.fillStyle=muted;
 if(!points.length){ctx.fillText('Veri bekleniyor',20,30);return;}
 const min=Math.min(...points.map(p=>p.y)),max=Math.max(...points.map(p=>p.y)),pad=Math.max((max-min)*.16,.5),bottom=min-pad,top=max+pad;
 const l=49,r=w-18,t=18,b=h-28;
 for(let i=0;i<=4;i++){let y=t+(b-t)*i/4;ctx.strokeStyle=line;ctx.beginPath();ctx.moveTo(l,y);ctx.lineTo(r,y);ctx.stroke();ctx.fillText((top-(top-bottom)*i/4).toFixed(1),4,y+4);}
 const xy=points.map((p,i)=>[points.length===1?(l+r)/2:l+(r-l)*i/(points.length-1),b-(b-t)*(p.y-bottom)/(top-bottom)]);
 ctx.strokeStyle='#4fae84';ctx.lineWidth=2.5;ctx.beginPath();xy.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
 if(xy.length===1){ctx.beginPath();ctx.arc(xy[0][0],xy[0][1],4,0,Math.PI*2);ctx.fillStyle='#4fae84';ctx.fill();}
 ctx.fillStyle=muted;ctx.fillText(new Date(points[0].t).toLocaleTimeString('tr-TR'),l,h-5);let last=new Date(points.at(-1).t).toLocaleTimeString('tr-TR');ctx.fillText(last,r-ctx.measureText(last).width,h-5);
}
function csv(){const cols=['ts','source',...Object.keys(info)];const rows=[cols.join(','),...history.map(r=>cols.map(k=>'"'+String(r[k]??'').replaceAll('"','""')+'"').join(','))];const u=URL.createObjectURL(new Blob(['\ufeff'+rows.join('\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download='smarthome-'+(state?.mode||'data')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);}
function setTheme(){theme=theme==='dark'?'light':'dark';document.documentElement.dataset.theme=theme;localStorage.setItem('sh.theme',theme);if(page==='analytics')drawChart();}
function logout(){token='';state=null;localStorage.removeItem('sh.key');$('#app').hidden=true;$('#login').hidden=false;$('#key').value='';}
async function signIn(){try{state=await api('status');localStorage.setItem('sh.key',token);$('#login').hidden=true;$('#app').hidden=false;render();}catch(e){$('#loginError').textContent=e.message;$('#login').hidden=false;$('#app').hidden=true;}}
$('#loginForm').addEventListener('submit',e=>{e.preventDefault();token=$('#key').value.trim();signIn();});
async function mutate(path,data){if(busy||onlineError)return;busy=true;try{state=await api(path,data);onlineError=false;}catch(e){alert(e.message);}finally{busy=false;render();}}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.page){page=b.dataset.page;render();window.scrollTo(0,0);}
 else if(b.dataset.room){selected=b.dataset.room;render();if(innerWidth<=700)$('#roomDetails').scrollIntoView({behavior:'smooth',block:'nearest'});}
 else if(b.dataset.control){const id=b.dataset.control;mutate('control',{id,on:!state.outputs?.[id]});}
 else if(b.dataset.scenario)mutate('simulate',{scenario:b.dataset.scenario});
 else if(b.id==='modeToggle'){const m=state.mode==='simulation'?'real':'simulation';if(m==='real'&&!confirm('Gerçek cihaz moduna geçilsin mi? Donanım hazır ve güvenli şekilde bağlı olmalıdır.'))return;mutate('mode',{mode:m});}
 else if(['theme','theme2'].includes(b.id))setTheme();else if(['logout','logout2'].includes(b.id))logout();else if(b.id==='csv')csv();
});
document.addEventListener('change',e=>{if(e.target.dataset.mode)mutate('control',{id:e.target.dataset.mode,mode:e.target.value});else if(e.target.id==='chartKey'){chartKey=e.target.value;drawChart();}});
window.addEventListener('resize',()=>{if(page==='analytics')drawChart();});
let polling=false;
setInterval(async()=>{if(!token||!state||busy||polling)return;polling=true;try{state=await api('status');onlineError=false;redraw();}catch(e){if(e.status===401)logout();else{onlineError=true;renderStatus();document.querySelectorAll('.toggle,.mode-select').forEach(x=>x.disabled=true);}}finally{polling=false;}},2000);
if(token)signIn();
