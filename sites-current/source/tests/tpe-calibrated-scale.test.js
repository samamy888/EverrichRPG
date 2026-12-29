import test from 'node:test';
import assert from 'node:assert/strict';
import {terminalScale,calibratedLength,calibratedWings} from '../airports/taoyuan-scale.js';
import {wingExtensions,longWing} from '../airports/taoyuan-long-wings.js';
import {dualPlots,dualWingPosition} from '../airports/taoyuan-dual-plan.js';
import {taoyuanDoors} from '../airports/taoyuan-doors.js';
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' vs '+b);
test('all four playable concourses and the dual plan use one longitudinal and transverse scale',()=>{
 const {T1,T2,svgUnitsPerGameUnit:S}=terminalScale;
 assert.equal(T2/T1,1.25);
 for(const [id,a] of Object.entries(calibratedWings)){
  assert.equal(a,longWing[id]);close(calibratedLength(id),terminalScale[a.terminal]);
  assert.ok(a.range[0]<=a.previous[0]&&a.range[1]>=a.previous[1],'preserve prior playable coordinates');
  const [, ,width,height]=dualPlots[id];
  close(height,calibratedLength(id)*S);close(width,(a.z[1]-a.z[0])*S);
  const p=dualWingPosition(id,{x:a.base[0],z:0}),q=dualWingPosition(id,{x:a.base[0]+1,z:1});
  close(Math.abs(q.x-p.x),S);close(Math.abs(q.y-p.y),S);
  const chunks=wingExtensions[id].pieces;
  const segments=chunks.map(p=>[p.minX,p.maxX]).concat([a.base]).sort((a,b)=>a[0]-b[0]);
  close(segments[0][0],a.range[0]);close(segments.at(-1)[1],a.range[1]);
  for(let i=1;i<segments.length;i++)close(segments[i-1][1],segments[i][0]);
 }
});
test('previous section IDs and exact spans stay stable; A/B hub links are aligned',()=>{
 const split=(a,b)=>{if(b-a<.03)return [];const n=Math.ceil((b-a)/9);return Array.from({length:n},(_,i)=>[a+(b-a)*i/n,a+(b-a)*(i+1)/n]);};
 for(const [id,w] of Object.entries(longWing)){
  const [lo,hi]=w.previous,[a,b]=w.base;
  const old=[...split(lo,a),...split(b,hi)];
  for(const [i,span] of old.entries()){
   const p=wingExtensions[id].pieces[i];
   assert.equal(p.id,i);assert.deepEqual([p.minX,p.maxX],span);
  }
 }
 const a=dualWingPosition('t1a',{x:longWing.t1a.hubX,z:longWing.t1a.sideDoor.z});
 const b=dualWingPosition('t1gates',{x:longWing.t1gates.hubX,z:longWing.t1gates.sideDoor.z});
 close(a.y,b.y);
 for(const key of ['t1a','t1gates'])assert.ok(taoyuanDoors[key].some(d=>d.to===longWing[key].transfer));
});
