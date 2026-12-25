import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
const port=4102, base='http://127.0.0.1:'+port;
test('Demo -> actual telemetry -> authenticated command acknowledgement -> separate history', async()=>{
 const dir=mkdtempSync(path.join(tmpdir(),'smart-home-'));
 const p=spawn(process.execPath,['backend/model-server.mjs'],{env:{...process.env,PORT:String(port),HOST:'127.0.0.1',SMARTHOME_KEY:'test',SMARTHOME_DATA_DIR:dir},stdio:'ignore'});
 const req=async(route,b,key='test')=>{const res=await fetch(base+'/api/'+route,{method:b===undefined?'GET':'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:b===undefined?undefined:JSON.stringify(b)});return {code:res.status,body:await res.json()};};
 try {
  for(let i=0;i<50;i++){try{await req('status');break;}catch{await new Promise(r=>setTimeout(r,100));}}
  assert.equal((await req('status',undefined,'bad')).code,401);
  let r=await req('status');assert.equal(r.body.mode,'simulation');assert.equal(r.body.source,'simulation');
  r=await req('simulate',{scenario:'gas'});assert.equal(r.body.outputs.fan,true);
  assert.equal((await req('control',{id:'fan',on:false})).code,409);
  r=await req('simulate',{scenario:'normal'});assert.equal(r.body.outputs.fan,false);
  r=await req('simulate',{scenario:'dark'});assert.equal(r.body.outputs.light,true);
  r=await req('control',{id:'door',on:true});assert.equal(r.body.outputs.door,true);
  r=await req('control',{id:'light-2',on:true});assert.equal(r.body.outputs['light-2'],true);
  r=await req('rules',{action:'add',rule:{id:'test-rule',name:'Salon ısısı',sensor:'temperature',operator:'greater',threshold:20,deviceId:'light-2',action:'off',enabled:true}});
  assert.equal(r.body.rules.length,1);
  r=await req('control',{id:'light-2',mode:'auto'});assert.equal(r.body.outputs['light-2'],false);
  r=await req('config',{theme:'light',homeName:'Maket Ev'});assert.equal(r.body.config.theme,'light');
  r=await req('scenes',{action:'add',scene:{id:'test-scene',name:'Test',icon:'house',actions:[{deviceId:'light-2',isOn:true}]}});
  assert.equal(r.body.scenes.length,1);
  r=await req('mode',{mode:'real'});assert.equal(r.body.sensors,null);assert.equal(r.body.outputs,null);
  assert.equal((await req('control',{id:'door',on:true})).code,409);
  const packet={firmware:'test',sensors:{temperature:24.2,humidity:49,salonLight:50,gasDetected:false},outputs:{fan:false,door:false,curtain:false,light:null},modes:{fan:'auto',door:'manual',curtain:'auto',light:'auto'}};
  r=await req('telemetry',packet);assert.equal(r.code,200);
  assert.equal((await req('control',{id:'light',on:true})).code,409);
  assert.equal((await req('control',{id:'light-2',on:true})).code,400);
  assert.equal(r.body.config.gasThreshold,70);
  r=await req('control',{id:'door',on:true});assert.equal(r.body.pending.door.on,true);assert.equal(r.body.outputs.door,false);
  r=await req('telemetry',packet);assert.equal(r.body.commands.door.on,true);
  packet.outputs.door=true;r=await req('telemetry',packet);assert.deepEqual(r.body.commands,{});
  r=await req('status');assert.equal(r.body.outputs.door,true);assert.equal(r.body.source,'esp32');assert.equal(r.body.sensors.outdoorTemperature,null);
  r=await req('history');assert.ok(r.body.length>0);assert.ok(r.body.every(x=>x.source==='esp32'));
  r=await req('mode',{mode:'simulation'});assert.equal(r.body.source,'simulation');assert.equal((await req('telemetry',packet)).code,409);
  r=await req('history');assert.ok(r.body.every(x=>x.source==='simulation'));
 }finally{p.kill();await new Promise(r=>p.once('exit',r));rmSync(dir,{recursive:true,force:true});}
});
