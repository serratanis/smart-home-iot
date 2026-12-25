import { useHomeStore } from '../store/homeStore';
import { INITIAL_DEVICES, INITIAL_SETTINGS, SCENES } from '../utils/constants';
import type { ActivityEvent, AutomationRule, Device, OperatingMode, Scene, SensorData, SystemSettings } from '../types';

type Raw = Record<string, number | boolean | string | null | undefined>;
interface Status {
 mode: 'simulation'|'real'; online: boolean; source: 'simulation'|'esp32'|null; lastSeen:string|null;
 sensors:Raw|null; outputs:Record<string,boolean|null>|null; modes:Record<string,'auto'|'manual'>;
 pending:Record<string,unknown>; firmware:string|null; config:Partial<SystemSettings>;
 rules:AutomationRule[]; scenes:Scene[]; events:{id:number;ts:string;source:string;title:string;detail:string}[];
}
const idMap: Record<string,string> = { 'light-1':'light','fan-1':'fan','door-1':'door','curtain-1':'curtain' };
const rawId=(id:string)=>idMap[id]||id;
const keyStore='smarthome-access';
export const getAccessKey=()=>localStorage.getItem(keyStore)||'';
export const setAccessKey=(key:string)=>localStorage.setItem(keyStore,key);
export async function request<T>(route:string,body?:unknown):Promise<T>{
 const response=await fetch('/api/'+route,{method:body===undefined?'GET':'POST',headers:{Authorization:'Bearer '+getAccessKey(),'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
 const data=await response.json();
 if(!response.ok)throw new Error(data.error||'Sunucu hatası');
 return data as T;
}
const n=(v:unknown)=>typeof v==='number'&&Number.isFinite(v)?v:NaN;
const b=(v:unknown)=>typeof v==='boolean'?v:null;
function mapSensors(s:Raw|null,source:Status['source'],timestamp:string):SensorData{
 return {temperature:n(s?.temperature),humidity:n(s?.humidity),lightLevel:n(s?.salonLight),gasLevel:n(s?.gasLevel),motionDetected:s?.motion===true,gasDetected:s?.gasDetected===true,gasReady:typeof s?.gasDetected==='boolean',motionReady:typeof s?.motion==='boolean',gardenLight:n(s?.gardenLight),bedroomLight:n(s?.bedroomLight),outdoorTemperature:n(s?.outdoorTemperature),pressure:n(s?.pressure),distance:n(s?.distance),sound:b(s?.sound),touch:b(s?.touch),vibration:b(s?.vibration),sdReady:b(s?.sdReady),oledReady:b(s?.oledReady),dhtReady:b(s?.dhtReady),bmpReady:b(s?.bmpReady),mpuReady:b(s?.mpuReady),source,timestamp};
}
function mapEvent(e:Status['events'][number]):ActivityEvent{
 return {id:String(e.id),title:e.title,description:e.detail,severity:/Gaz uyarısı|Titreşim|Hareket|hata/i.test(e.title)?'warning':'info',timestamp:e.ts};
}
function mapDevices(s:Status):Device[]{
 const sim=s.mode==='simulation';
 return INITIAL_DEVICES.map(d=>{
  const id=rawId(d.id),v=s.outputs?.[id],virtual=!!d.virtual;
  const softwareAlarm=d.id==='alarm-1'&&!sim;
  const isOn=softwareAlarm?s.config.securityEnabled!==false&&!!(s.sensors?.gasDetected||s.sensors?.motion||s.sensors?.vibration):v===true;
  return {...d,isOn,virtual,online:sim||(!virtual&&s.online&&typeof v==='boolean'),pending:!!s.pending?.[id],mode:s.modes[id]==='auto'?'automatic':'manual',lastUpdated:s.lastSeen||new Date().toISOString()};
 });
}
let run=false, timer:ReturnType<typeof setInterval>|null=null,queue:Promise<void>=Promise.resolve();
let refreshBusy=false,generation=0;
function apply(s:Status){
 useHomeStore.setState(state=>({devices:mapDevices(s),sensors:mapSensors(s.sensors,s.source,s.lastSeen||new Date().toISOString()),settings:{...INITIAL_SETTINGS,...state.settings,...s.config,simulationMode:s.mode==='simulation'},connection:{connected:s.online,ipAddress:location.hostname,latency:null,firmwareVersion:s.firmware||'Bekleniyor',lastSeen:s.lastSeen},activities:s.events.map(mapEvent),automations:s.rules||[],scenes:[...SCENES,...(s.scenes||[]).filter(x=>!SCENES.some(y=>y.id===x.id))]}));
}
async function refresh(){
 if(!run||refreshBusy)return;refreshBusy=true;const active=generation;
 try{
  const s=await request<Status>('status');
  if(!run||active!==generation)return;
  apply(s);
  const rows=await request<Array<Raw & {ts:string;source:'esp32'|'simulation'}>>('history?limit=300');
  if(run&&active===generation)useHomeStore.setState({sensorHistory:rows.map(r=>mapSensors(r,r.source,r.ts))});
 }catch(error){
  if(run&&active===generation)useHomeStore.setState(st=>({connection:{...st.connection,connected:false},devices:st.devices.map(d=>({...d,online:false})),sensors:mapSensors(null,null,new Date().toISOString())}));
  console.error('SmartHome API',error);
 }finally{refreshBusy=false;}
}
function send(path:string,body:unknown){
 const gen=generation;
 queue=queue.then(async()=>{
  if(!run||gen!==generation)return;
  const s=await request<Status>(path,body);
  if(run&&gen===generation)apply(s);
 }).catch(e=>{
  useHomeStore.setState(st=>({activities:[{id:String(Date.now()),title:'İşlem gerçekleştirilemedi',description:String(e.message||e),severity:'warning',timestamp:new Date().toISOString()},...st.activities].slice(0,200) as ActivityEvent[]}));
  window.alert(String(e.message||e));
 });
}
function canControl(id:string){const d=useHomeStore.getState().devices.find(d=>d.id===id);return !!d?.online&&!d.pending;}
function control(id:string,data: {on?:boolean;mode?:'auto'|'manual'}){
 if(!canControl(id))return;
 send('control',{id:rawId(id),...data});
}
export function startBackend(){
 if(run)return;run=true;generation++;
 useHomeStore.setState({
 toggleDevice:id=>{const d=useHomeStore.getState().devices.find(x=>x.id===id);if(d)control(id,{on:!d.isOn});},
 setDeviceState:(id,isOn)=>control(id,{on:isOn}),
 setDeviceMode:(id,mode:OperatingMode)=>control(id,{mode:mode==='automatic'?'auto':'manual'}),
 setAllLights:isOn=>useHomeStore.getState().devices.filter(d=>d.type==='light'&&d.online).forEach(d=>control(d.id,{on:isOn})),
 updateSensors:data=>{
  if(!useHomeStore.getState().settings.simulationMode)return;
  const values:Record<string,unknown>={};
  for(const [k,v] of Object.entries(data)){values[k==='lightLevel'?'salonLight':k==='motionDetected'?'motion':k]=v;if(k==='lightLevel')values.gardenLight=v;}
  send('simulate',{values});
 },
 updateSettings:settings=>{
  const {simulationMode,...config}=settings;
  if(simulationMode!==undefined)send('mode',{mode:simulationMode?'simulation':'real'});
  if(Object.keys(config).length)send('config',config);
  useHomeStore.setState(st=>({settings:{...st.settings,...config}}));
 },
 activateScene:id=>{
  const scene=useHomeStore.getState().scenes.find(x=>x.id===id);
  scene?.actions.filter(a=>canControl(a.deviceId)).forEach(a=>control(a.deviceId,{on:a.isOn}));
 },
 addAutomation:rule=>send('rules',{action:'add',rule}),
 removeAutomation:id=>send('rules',{action:'remove',id}),
 toggleAutomation:id=>send('rules',{action:'toggle',id}),
 addScene:scene=>send('scenes',{action:'add',scene}),
 removeScene:id=>send('scenes',{action:'remove',id}),
 addActivity:(title,description)=>send('activity',{title,description}),
 clearActivities:()=>send('activity/clear',{})
 });
 void refresh();timer=setInterval(()=>void refresh(),2200);
}
export function stopBackend(){run=false;generation++;if(timer)clearInterval(timer);timer=null;}
