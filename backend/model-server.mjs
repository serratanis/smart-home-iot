import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dataDir = process.env.SMARTHOME_DATA_DIR || path.join(root, 'backend', 'data');
fs.mkdirSync(dataDir, { recursive: true });
const keyPath = path.join(dataDir, 'model-key.txt');
if (!fs.existsSync(keyPath)) fs.writeFileSync(keyPath, randomBytes(6).toString('hex'), {mode: 0o600});
const key = process.env.SMARTHOME_KEY || fs.readFileSync(keyPath,'utf8').trim();
const db = new DatabaseSync(path.join(dataDir,'model-v2.sqlite'));
db.exec(`
 PRAGMA journal_mode=WAL;
 CREATE TABLE IF NOT EXISTS readings(id INTEGER PRIMARY KEY, ts TEXT NOT NULL, source TEXT NOT NULL, payload TEXT NOT NULL);
 CREATE INDEX IF NOT EXISTS readings_source ON readings(source,id);
 CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY, ts TEXT NOT NULL, source TEXT NOT NULL, title TEXT NOT NULL, detail TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS model_config(key TEXT PRIMARY KEY, value TEXT NOT NULL);
`);
const save = db.prepare('INSERT INTO readings(ts,source,payload) VALUES(?,?,?)');
const eventStmt = db.prepare('INSERT INTO events(ts,source,title,detail) VALUES(?,?,?,?)');
const idList = ['fan','door','curtain','light'];
const extraIds=['light-2','light-3','light-4','light-5','light-6','light-7','light-8','alarm-1'];
const defaultsConfig={homeName:'My Smart Home',securityEnabled:true,automationEnabled:true,fanOnTemperature:28,fanOffTemperature:26,gasThreshold:70,lightThreshold:25,theme:'dark'};
const lookup=k=>{try{return JSON.parse(db.prepare('SELECT value FROM model_config WHERE key=?').get(k)?.value||'null');}catch{return null;}};
const persist=(k,v)=>db.prepare('INSERT INTO model_config(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value').run(k,JSON.stringify(v));
let config={...defaultsConfig,...(lookup('settings')||{})},rules=lookup('rules')||[],scenes=lookup('scenes')||[];
const defaultModes = () => ({fan:'auto',door:'manual',curtain:'auto',light:'auto',...Object.fromEntries(extraIds.map(id=>[id,id==='light-7'||id==='alarm-1'?'auto':'manual']))});
const defaultOutputs = () => ({fan:false,door:false,curtain:false,light:false,...Object.fromEntries(extraIds.map(id=>[id,false]))});
let mode = 'simulation', outputs=defaultOutputs(), modes=defaultModes(), requested={}, real=null, lastSeen=0, lastLog=0, session=Math.floor(Math.random()*1000000000);
let sim = {temperature:24.5,humidity:48,outdoorTemperature:19.2,pressure:1013.2,salonLight:62,bedroomLight:49,gardenLight:72,gasLevel:12,gasDetected:false,motion:false,distance:35,sound:false,touch:false,vibration:false,sdReady:true,oledReady:true,dhtReady:true,bmpReady:true,mpuReady:true};
const stamp = () => new Date().toISOString();
function event(title,detail,source=mode){eventStmt.run(stamp(),source,title,detail);}
function record(s,source){save.run(stamp(),source,JSON.stringify(s));}
function online(){return mode==='real' && Date.now()-lastSeen<12000;}
function defaults(){outputs=defaultOutputs();modes=defaultModes();requested={};lastSeen=0;real=null;lastLog=0;session++;}
const frontendToId={ 'light-1':'light','fan-1':'fan','door-1':'door','curtain-1':'curtain',...Object.fromEntries(extraIds.map(x=>[x,x])) };
function ruleTargets(s,m,allowed){
 const out={};if(!config.automationEnabled||!s)return out;
 for(const r of rules){
  const id=frontendToId[r.deviceId],field=r.sensor==='lightLevel'?'salonLight':r.sensor==='motionDetected'?'motion':r.sensor;
  if(!r.enabled||!allowed.includes(id)||m?.[id]!=='auto'||Object.hasOwn(out,id))continue;
  const v=s[field];if(v==null)continue;const n=Number(v);
  if((r.operator==='greater'&&n>r.threshold)||(r.operator==='less'&&n<r.threshold)||(r.operator==='equal'&&n===r.threshold))out[id]=r.action==='on';
 }
 return out;
}
function autoSimulation(){
 if(config.automationEnabled){
  if(modes.fan==='auto'){if(sim.temperature>=config.fanOnTemperature)outputs.fan=true;else if(sim.temperature<=config.fanOffTemperature)outputs.fan=false;}
  if(modes.curtain==='auto'){if(sim.bedroomLight>45)outputs.curtain=true;else if(sim.bedroomLight<30)outputs.curtain=false;}
  if(modes.light==='auto'){if(sim.salonLight<config.lightThreshold)outputs.light=true;else if(sim.salonLight>=config.lightThreshold+5)outputs.light=false;}
  if(modes['light-7']==='auto'){if(sim.gardenLight<config.lightThreshold)outputs['light-7']=true;else if(sim.gardenLight>=config.lightThreshold+5)outputs['light-7']=false;}
  Object.assign(outputs,ruleTargets(sim,modes,['light','curtain','fan',...extraIds.filter(id=>id.startsWith('light'))]));
 }
 if(sim.gasDetected||sim.gasLevel>=config.gasThreshold)outputs.fan=true;
 if(modes['alarm-1']==='auto')outputs['alarm-1']=config.securityEnabled&&(sim.gasDetected||sim.gasLevel>=config.gasThreshold||sim.motion||sim.vibration);
}
autoSimulation();record(sim,'simulation');event('Sistem başlatıldı','Maket simülasyonu hazır.','simulation');
const timer=setInterval(()=>{
 if(mode!=='simulation') return;
 sim.temperature=+(Math.max(18,Math.min(30,sim.temperature+(Math.random()-.5)*.24))).toFixed(1);
 sim.humidity=Math.max(35,Math.min(75,sim.humidity+Math.round((Math.random()-.5)*2)));
 autoSimulation();record(sim,'simulation');
},5000);
timer.unref();
function status(){
 const live=online();
 return {mode,online:live,source:mode==='simulation'?'simulation':live?'esp32':null,
  lastSeen:lastSeen?new Date(lastSeen).toISOString():null,
  sensors:mode==='simulation'?sim:live?real?.sensors??null:null,
  outputs:mode==='simulation'?outputs:live?real?.outputs??null:null,
  modes:mode==='simulation'?modes:live?real?.modes??defaultModes():defaultModes(),
  pending:mode==='real'&&live?requested:{},
  firmware:live?real?.firmware??null:null,
  config,rules,scenes,
  events:db.prepare('SELECT id,ts,source,title,detail FROM events WHERE source=? ORDER BY id DESC LIMIT 30').all(mode==='simulation'?'simulation':'esp32')
 };
}
function send(res,code,data){res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data));}
function fail(res,code,message){send(res,code,{error:message});}
function auth(req){
 const provided=(req.headers.authorization||'').replace(/^Bearer /,'');
 const a=Buffer.from(provided),b=Buffer.from(key);
 return a.length===b.length && timingSafeEqual(a,b);
}
async function body(req){
 let s='';for await(const part of req){s+=part;if(s.length>25000)throw Error('İstek çok büyük.');}
 return JSON.parse(s||'{}');
}
const allowedNum={temperature:[-40,85],humidity:[0,100],outdoorTemperature:[-40,85],pressure:[250,1200],salonLight:[0,100],bedroomLight:[0,100],gardenLight:[0,100],gasLevel:[0,100],distance:[0,450]};
const allowedBool=['gasDetected','motion','sound','touch','vibration','sdReady','oledReady','dhtReady','bmpReady','mpuReady'];
function sanitizeSensors(s){
 const clean={}; for(const [k,[min,max]] of Object.entries(allowedNum)){const v=s?.[k];clean[k]=typeof v==='number'&&Number.isFinite(v)&&v>=min&&v<=max?v:null;}
 for(const k of allowedBool) clean[k]=typeof s?.[k]==='boolean'?s[k]:null;
 return clean;
}
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.png':'image/png','.json':'application/json','.webmanifest':'application/manifest+json'};
const server=http.createServer(async(req,res)=>{
 try {
  const url=new URL(req.url,'http://localhost'),p=url.pathname;
  if(p.startsWith('/api/')){
   if(!auth(req))return fail(res,401,'Erişim kodu gerekli.');
   if(req.method==='GET'&&p==='/api/status')return send(res,200,status());
   if(req.method==='GET'&&p==='/api/history'){
    const limit=Math.max(1,Math.min(1000,Number(url.searchParams.get('limit'))||120));
    const source=mode==='simulation'?'simulation':'esp32';
    const rows=db.prepare('SELECT ts,source,payload FROM readings WHERE source=? ORDER BY id DESC LIMIT ?').all(source,limit).reverse().map(r=>({ts:r.ts,source:r.source,...JSON.parse(r.payload)}));
    return send(res,200,rows);
   }
   if(req.method==='POST'&&p==='/api/mode'){
    const b=await body(req);if(!['simulation','real'].includes(b.mode))return fail(res,400,'Geçersiz mod.');
    if(mode!==b.mode){mode=b.mode;defaults();if(mode==='simulation')autoSimulation();event('Mod değiştirildi',mode==='real'?'Gerçek ESP32 bekleniyor.':'Simülasyon etkin.',mode==='real'?'esp32':'simulation');}
    return send(res,200,status());
   }
   if(req.method==='POST'&&p==='/api/control'){
    const b=await body(req);
    if(![...idList,...(mode==='simulation'?extraIds:[])].includes(b.id)||(!['auto','manual'].includes(b.mode)&&typeof b.on!=='boolean'))return fail(res,400,'Geçersiz kontrol.');
    if(b.id==='door'&&b.mode==='auto')return fail(res,400,'Kapı yalnızca manuel kontrol edilir.');
    if(mode==='real'&&!online())return fail(res,409,'ESP32 çevrimdışı. Komut gönderilmedi.');
    if(mode==='real'&&real?.outputs[b.id]==null)return fail(res,409,'Bu çıkış firmware içinde henüz etkinleştirilmedi.');
    if(b.id==='fan'&&b.on===false&&(mode==='simulation'?(sim.gasDetected||sim.gasLevel>=config.gasThreshold):real?.sensors.gasDetected))return fail(res,409,'Gaz uyarısı varken fan kapatılamaz.');
    if(mode==='simulation'){
     if(typeof b.on==='boolean'){outputs[b.id]=b.on;modes[b.id]='manual';}else modes[b.id]=b.mode;autoSimulation();
    }else{
     requested[b.id]={mode:typeof b.on==='boolean'?'manual':b.mode,...(typeof b.on==='boolean'?{on:b.on}:{}),issued:Date.now()};
    }
    event('Kontrol komutu',b.id+' / '+(typeof b.on==='boolean'?(b.on?'aç':'kapat'):b.mode),mode==='real'?'esp32':'simulation');
    return send(res,200,status());
   }
   if(req.method==='POST'&&p==='/api/config'){
    const b=await body(req),validated={};
    for(const [k,v] of Object.entries(b)){
     if(k==='homeName'&&typeof v==='string')validated[k]=v.slice(0,40);
     if(['securityEnabled','automationEnabled'].includes(k)&&typeof v==='boolean')validated[k]=v;
     if(k==='theme'&&['light','dark'].includes(v))validated[k]=v;
     if(['gasThreshold','lightThreshold'].includes(k)&&typeof v==='number'&&v>=5&&v<=95)validated[k]=v;
     if(['fanOnTemperature','fanOffTemperature'].includes(k)&&typeof v==='number'&&v>=18&&v<=35)validated[k]=v;
    }
    const next={...config,...validated};if(next.fanOffTemperature>=next.fanOnTemperature)return fail(res,400,'Fan kapanma eşiği daha düşük olmalı.');
    config=next;persist('settings',config);if(mode==='simulation')autoSimulation();return send(res,200,status());
   }
   if(req.method==='POST'&&p==='/api/rules'){
    const b=await body(req);
    if(b.action==='remove')rules=rules.filter(r=>r.id!==b.id);
    else if(b.action==='toggle')rules=rules.map(r=>r.id===b.id?{...r,enabled:!r.enabled}:r);
    else if(b.action==='add'){
     const r=b.rule;if(!r||typeof r.id!=='string'||typeof r.name!=='string'||!['temperature','humidity','lightLevel','gardenLight','bedroomLight','outdoorTemperature','pressure','gasLevel','motionDetected','distance','sound','touch','vibration'].includes(r.sensor)||!['greater','less','equal'].includes(r.operator)||!Number.isFinite(r.threshold)||!['on','off'].includes(r.action)||!frontendToId[r.deviceId]||['door-1','alarm-1'].includes(r.deviceId))return fail(res,400,'Geçersiz otomasyon.');
     rules=[...rules.filter(x=>x.id!==r.id),{...r,name:r.name.slice(0,80),enabled:true}].slice(-100);
    }else return fail(res,400,'Geçersiz işlem.');
    persist('rules',rules);if(mode==='simulation')autoSimulation();return send(res,200,status());
   }
   if(req.method==='POST'&&p==='/api/scenes'){
    const b=await body(req);
    if(b.action==='remove')scenes=scenes.filter(r=>r.id!==b.id);
    else if(b.action==='add'){
     const r=b.scene;if(!r||typeof r.id!=='string'||typeof r.name!=='string'||!Array.isArray(r.actions)||r.actions.some(x=>!frontendToId[x.deviceId]||typeof x.isOn!=='boolean'))return fail(res,400,'Geçersiz senaryo.');
     scenes=[...scenes.filter(x=>x.id!==r.id),{...r,name:r.name.slice(0,80),actions:r.actions.slice(0,12)}].slice(-100);
    }else return fail(res,400,'Geçersiz işlem.');
    persist('scenes',scenes);return send(res,200,status());
   }
   if(req.method==='POST'&&p==='/api/activity'){
    const b=await body(req);if(typeof b.title!=='string'||typeof b.description!=='string')return fail(res,400,'Geçersiz olay.');
    event(b.title.slice(0,80),b.description.slice(0,240),mode==='simulation'?'simulation':'esp32');return send(res,200,status());
   }
   if(req.method==='POST'&&p==='/api/activity/clear'){
    db.prepare('DELETE FROM events WHERE source=?').run(mode==='simulation'?'simulation':'esp32');return send(res,200,status());
   }
   if(req.method==='POST'&&p==='/api/simulate'){
    if(mode!=='simulation')return fail(res,409,'Gerçek modda simülasyon kullanılamaz.');
    const b=await body(req), scenarios={
      normal:{gasDetected:false,gasLevel:12,motion:false,sound:false,touch:false,vibration:false,salonLight:62,bedroomLight:49,gardenLight:72,distance:35},
      gas:{gasDetected:true,gasLevel:85}, dark:{salonLight:8,bedroomLight:12,gardenLight:10},
      motion:{motion:true,distance:12},sound:{sound:true},vibration:{vibration:true},touch:{touch:true}
    };
    if(b.values&&typeof b.values==='object'){
     const clean=sanitizeSensors(b.values);
     for(const k of Object.keys(b.values))if(clean[k]!=null)sim[k]=clean[k];
    }else if(Object.hasOwn(scenarios,b.scenario))Object.assign(sim,scenarios[b.scenario]);
    else return fail(res,400,'Geçersiz senaryo.');if(b.scenario==='touch'){outputs.light=!outputs.light;modes.light='manual';}
    autoSimulation();record(sim,'simulation');event('Simülasyon',b.scenario||'Sanal sensör değerleri güncellendi');return send(res,200,status());
   }
   if(req.method==='POST'&&p==='/api/telemetry'){
    if(mode!=='real')return fail(res,409,'Gerçek cihaz modu kapalı.');
    const b=await body(req);if(!b.sensors||!b.outputs||!b.modes||typeof b.firmware!=='string')return fail(res,400,'Telemetri eksik.');
    const wasOnline=online(), prev=real;
    const sensors=sanitizeSensors(b.sensors),o={},m={};
    for(const id of idList){o[id]=typeof b.outputs[id]==='boolean'?b.outputs[id]:null;m[id]=b.modes[id]==='auto'?'auto':'manual';}
    if(!wasOnline){requested={};event('ESP32 bağlandı','Donanım telemetrisi alındı.','esp32');}
    if(sensors.gasDetected===true&&prev?.sensors.gasDetected!==true)event('Gaz uyarısı','MQ-2 eşik değeri aşıldı (eğitim prototipi).','esp32');
    if(sensors.vibration===true&&prev?.sensors.vibration!==true)event('Titreşim','MPU6050 hareket algıladı.','esp32');
    if(sensors.motion===true&&prev?.sensors.motion!==true)event('Hareket','PIR hareket algıladı.','esp32');
    real={sensors,outputs:o,modes:m,firmware:b.firmware.slice(0,40)};lastSeen=Date.now();
    if(Date.now()-lastLog>=4500){record(sensors,'esp32');lastLog=Date.now();}
    for(const [id,c] of Object.entries(requested)){
      if(Date.now()-c.issued>10000||(m[id]===c.mode&&(!Object.hasOwn(c,'on')||o[id]===c.on)))delete requested[id];
    }
    return send(res,200,{commands:requested,session,autoTargets:ruleTargets(sensors,m,['fan','curtain','light'].filter(id=>o[id]!=null)),config:{automationEnabled:config.automationEnabled,fanOnTemperature:config.fanOnTemperature,fanOffTemperature:config.fanOffTemperature,lightThreshold:config.lightThreshold,gasThreshold:config.gasThreshold}});
   }
   return fail(res,404,'API bulunamadı.');
  }
  if(req.method!=='GET'&&req.method!=='HEAD')return fail(res,405,'Yöntem desteklenmiyor.');
  const dist=path.join(root,'frontend','dist'),ext=path.extname(p),reactIndex=path.join(dist,'index.html');
  if(fs.existsSync(reactIndex)&&!p.startsWith('/simple')){
    let file=path.resolve(dist,'.'+p);
    if(!file.startsWith(dist+path.sep)&&file!==dist)return fail(res,403,'Geçersiz yol.');
    if(!ext)file=reactIndex;
    if(!fs.existsSync(file)||!fs.statSync(file).isFile())return fail(res,404,'Dosya bulunamadı.');
    const type={...mime,'.svg':'image/svg+xml','.woff2':'font/woff2','.ico':'image/x-icon','.jpg':'image/jpeg','.jpeg':'image/jpeg','.map':'application/json'}[path.extname(file)]||'application/octet-stream';
    res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});if(req.method==='HEAD')return res.end();return fs.createReadStream(file).pipe(res);
  }
  return fail(res,503,'React arayüzü henüz derlenmedi. Proje klasöründe bash baslat.command çalıştır.');
 }catch(e){fail(res,e instanceof SyntaxError?400:500,e instanceof SyntaxError?'Geçersiz JSON.':'İstek işlenemedi.');console.error(e.message);}
});
const port=Number(process.env.PORT||4000);
server.listen(port,process.env.HOST||'0.0.0.0',()=>{
 console.log('\nSmartHome IoT • Maket kontrol merkezi');
 console.log('Mac: http://localhost:'+port);
 try { for(const items of Object.values(os.networkInterfaces()))for(const n of items||[])if(n.family==='IPv4'&&!n.internal)console.log('Telefon/ESP32: http://'+n.address+':'+port); } catch { console.log('Yerel IP adresi otomatik okunamadı.'); }
 console.log('Erişim kodu / ESP32 API_KEY:',key);
 console.log('Simülasyon açık. Gerçek modda fiziksel veriler beklenir. Kapatmak: Ctrl+C\n');
});
