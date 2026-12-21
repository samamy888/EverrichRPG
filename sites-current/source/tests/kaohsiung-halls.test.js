import test from 'node:test';
import assert from 'node:assert/strict';
import {liveAirportRegistry} from '../airports/registry.js';
import {checkinIslands,checkinFacilities,arrivalsFacilities} from '../airports/kaohsiung-halls.js';
import {worldAt} from '../engine/passages.js';

test('layout has four central islands plus separate 3F and 1F facilities',()=>{
 assert.deepEqual(checkinIslands.map(f=>f.label),['A','B','C','D']);
 assert.ok(checkinIslands.every(f=>Math.abs(f.x)<13));
 assert.ok(checkinFacilities.find(f=>f.key==='info').x===0);
 assert.ok(arrivalsFacilities.find(f=>f.key==='info').x>0);
 assert.ok(arrivalsFacilities.find(f=>f.key==='lost').x<0);
 assert.ok(arrivalsFacilities.find(f=>f.key==='store').x>0);
 assert.ok(liveAirportRegistry.links('khh-arrival').includes('khh-pickup'));
 assert.deepEqual(liveAirportRegistry.links('khh-pickup'),['khh-arrival']);
});
test('every new hall facility and doorway is reachable around furniture',()=>{
 for(const id of ['khh-checkin','khh-arrival','khh-pickup','khh-lounge','khh-east','khh-link','khh-domestic']){
  const {room}=liveAirportRegistry.owner(id);
  const b=room.bounds,step=.17;
  const free=p=>p.x>b.minX+.18&&p.x<b.maxX-.18&&p.z>b.minZ+.18&&p.z<b.maxZ-.18&&
   !room.blocks.some(r=>p.x>r.minX-.12&&p.x<r.maxX+.12&&p.z>r.minZ-.12&&p.z<r.maxZ+.12);
  const pending=[{x:room.spawn.x,z:room.spawn.z}],visited=new Set();
  assert.ok(free(pending[0]),id);
  const visitedPts=[];
  while(pending.length){
   const p=pending.pop(),k=[Math.round(p.x/step),Math.round(p.z/step)].join(':');
   if(visited.has(k)||!free(p))continue;
   visited.add(k);visitedPts.push(p);
   for(const [dx,dz] of [[step,0],[-step,0],[0,step],[0,-step]])pending.push({x:p.x+dx,z:p.z+dz});
  }
  for(const p of [...room.points,...liveAirportRegistry.doors(id).map(e=>({...worldAt(e,-.86),h:e.to}))]){
   assert.ok(free(p),id+': '+p.h+' is blocked');
   assert.ok(visitedPts.some(v=>Math.hypot(p.x-v.x,p.z-v.z)<.25),id+': '+p.h+' is cut off');
  }
 }
});

test('skywalk lanes travel in opposite directions and leave a window-side footpath',()=>{
 const {room}=liveAirportRegistry.owner('khh-link');
 assert.deepEqual(room.belts.map(b=>b.dir),[-1,1]);
 assert.ok(room.belts[0].maxZ<room.belts[1].minZ);
 assert.ok(room.belts.every(b=>room.spawn.z<b.minZ||room.spawn.z>b.maxZ));
 for(const x of [-11.02,11.02])assert.equal(room.blocks.some(q=>x>q.minX&&x<q.maxX&&-.2>q.minZ&&-.2<q.maxZ),false);
 const stamp=room.points.find(p=>p.id==='khh-lookout');
 assert.ok(stamp.z<room.belts[0].minZ);
});

test('fifteen retail shops are walk-in and distinct from the aisle',()=>{
 const shops=['khh-lounge','khh-east'].flatMap(id=>{
  const {room}=liveAirportRegistry.owner(id);
  return room.points.filter(p=>p.id==='khh-retail').map(p=>{
   const s=p.shop;
   assert.ok((p.z-s.z)*s.dir>1);
   assert.ok(room.blocks.every(b=>!(s.x>b.minX&&s.x<b.maxX&&s.z+.22*s.dir>b.minZ&&s.z+.22*s.dir<b.maxZ)),s.key+': open entry');
   assert.ok(s.items.length&&s.items.every(([title,body])=>title&&body));
   return s;
  });
 });
 assert.equal(shops.length,15);
 assert.equal(new Set(shops.map(s=>s.title)).size,shops.length);
 assert.equal(shops.filter(s=>s.source.includes('街景可見')).length,12);
});
