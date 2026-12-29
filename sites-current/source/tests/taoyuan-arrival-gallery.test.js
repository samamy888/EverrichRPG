import {test} from 'node:test';
import assert from 'node:assert/strict';
import {t1ArrivalGallery} from '../airports/t1-arrival-space.js';
import {t2ArrivalGallery,t2ArrivalSpaces,taoyuanArrivalRooms} from '../airports/taoyuan-arrivals.js';
import {tpeBaggageHall,tpePoints,tpeArrivalLounge,t1Arrival} from '../airports/taoyuan-journey.js';
const samples=(a,b)=>Array.from({length:101},(_,i)=>({x:a.x+(b.x-a.x)*i/100,z:a.z+(b.z-a.z)*i/100}));
test('both dual arrival galleries retain old central saves and a walkable new deplaning path',()=>{
 for(const [id,g] of [[t1Arrival,t1ArrivalGallery],[tpeArrivalLounge,t2ArrivalGallery]]){
  const s=g.space;assert.equal(taoyuanArrivalRooms[id].blocks,s.blocks);
  for(let i=1;i<g.route.length;i++)for(const p of samples(g.route[i-1],g.route[i])){
   assert.ok(s.contains(p.x,p.z)&&!s.blocked(p.x,p.z));
   assert.ok(s.solids.some(f=>f.kind==='floor'&&Math.abs(p.x-f.x)<=f.width/2&&Math.abs(p.z-f.z)<=f.depth/2));
  }
  assert.ok(!s.blocked(0,2.18));assert.ok(s.blocked(0,s.bounds.maxZ-1));
  assert.ok(s.blocked(g.wing.centre+1,s.bounds.maxZ-1));
  assert.equal(s.solids.filter(f=>f.kind==='floor').length,5);
 }
});
test('T2 six transverse baggage groups and two side zones preserve existing luggage and exit interactions',()=>{
 const s=t2ArrivalSpaces[tpeBaggageHall],b=s.solids.filter(v=>v.kind==='belt');
 assert.deepEqual(b.map(v=>v.label),['1','2','3','4','5','6','8A 區','7B 區']);
 for(const p of b)assert.ok(s.blocked(p.x,p.z));
 assert.ok(!s.blocked(tpePoints.bag.x,tpePoints.bag.z));
 for(const p of samples({x:0,z:-3.76},{x:0,z:5.03}))assert.ok(!s.blocked(p.x,p.z));
});
