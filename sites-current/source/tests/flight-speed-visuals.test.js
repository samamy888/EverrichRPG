import {test} from 'node:test';
import assert from 'node:assert/strict';
import {flightVisualProfile,runwayVisualMarks} from '../public/portal/flight-speed-visuals.mjs';
import {gateRate,freshRunway,nextGate} from '../public/portal/runway-motion.mjs';
import {readFileSync} from 'node:fs';

test('visual foreground is faster from the first question and increases with score speed and progression',()=>{
 for(const i of [0,7]){
  const slow=flightVisualProfile(30,i,'question'),start=flightVisualProfile(100,i,'question'),fast=flightVisualProfile(356,i,'question');
  assert.ok(start.roadRate>3*gateRate(100,i)*45||i===7&&start.roadRate>2*gateRate(100,i)*45);
  for(const key of ['roadRate','edgeLength','haloOpacity','shoulderLength','shoulderOpacity']){
   assert.ok(slow[key]<start[key]);assert.ok(start[key]<fast[key]);
  }
  assert.ok(fast.roadRate<66);assert.ok(fast.haloOpacity<=.37);assert.ok(fast.shoulderOpacity<=.22);
 }
 assert.ok(flightVisualProfile(100,7,'question').roadRate>flightVisualProfile(100,0,'question').roadRate);
});
test('reduce motion disables additional trails and ground flow; no effects on briefing/result',()=>{
 for(const phase of ['question','feedback','takeoff']){
  const p=flightVisualProfile(356,7,phase,true);
  assert.equal(p.roadRate,0);assert.equal(p.haloOpacity,0);assert.equal(p.shoulderOpacity,0);
 }
 for(const phase of ['intro','result']){
  const p=flightVisualProfile(356,7,phase);
  assert.equal(p.intensity,0);assert.equal(p.haloOpacity,0);
 }
});
test('shared world-strip geometry stays finite and within track bounds across visible wrap',()=>{
 const p=flightVisualProfile(356,7,'question'),a=runwayVisualMarks(699.999,p),b=runwayVisualMarks(.001,p);
 for(const mark of [...a,...b]){
  assert.ok(Number.isFinite(mark.x)&&mark.z1>=-155&&mark.z2<=10&&mark.z2>mark.z1);
  assert.ok(mark.width>0);
 }
 for(const mark of a.filter(m=>m.z1>-145&&m.z2<5)){
  assert.ok(b.some(n=>n.kind===mark.kind&&n.x===mark.x&&Math.abs(n.z1-mark.z1)<.01&&Math.abs(n.z2-mark.z2)<.01));
 }
 for(const kind of ['stripe','light','halo','shoulder'])assert.ok(a.filter(m=>m.kind===kind).length<=60);
});
test('visual offsets never enter answer crossing logic, and both renderers consume the same marks',()=>{
 const app=readFileSync(new URL('../public/portal/flight.mjs',import.meta.url),'utf8');
 const cpu=readFileSync(new URL('../public/portal/runway-scene.mjs',import.meta.url),'utf8');
 const gpu=readFileSync(new URL('../gpu/flight-gpu.mjs',import.meta.url),'utf8');
 assert.match(app,/nextGate\(motion,\{\.\.\.input,dt,speed:flight\.speed/);
 assert.match(app,/sceneryOffset=\(sceneryOffset\+dt\*/);
 assert.match(cpu,/runwayVisualMarks\(roadOffset,profile\)/);
 assert.match(gpu,/runwayVisualMarks\(offset,profile\)/);
 assert.match(cpu,/sceneObjects\(sceneryOffset\)/);
 assert.match(gpu,/sceneryTiles\(sceneryOffset\)/);
 const before=freshRunway(),a=nextGate(before,{dt:.08,speed:100,count:3}),b=nextGate({...before,roadOffset:500,sceneryOffset:300},{dt:.08,speed:100,count:3});
 for(const k of ['x','depth','gate','crossed','choice'])assert.equal(a[k],b[k]);
});
