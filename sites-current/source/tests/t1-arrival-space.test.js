import test from 'node:test';
import assert from 'node:assert/strict';
import {t1ArrivalSpaces,t1BaggageSpace,t1MeetingSpace,t1ArrivalCorridorSpace,t1ArrivalGallery} from '../airports/t1-arrival-space.js';
import {taoyuanArrivalRooms} from '../airports/taoyuan-arrivals.js';
import {t1Arrival,t1Bag,t1Meet,tpePoints as p} from '../airports/taoyuan-journey.js';

const floorAt=(space,x,z)=>space.solids.some(row=>row.kind==='floor'&&Math.abs(row.x-x)<=row.width/2&&Math.abs(row.z-z)<=row.depth/2);
function lane(s,a,b){
 for(let n=0;n<=100;n++){
  const t=n/100,x=a[0]*(1-t)+b[0]*t,z=a[1]*(1-t)+b[1]*t;
  assert.ok(s.contains(x,z)&&floorAt(s,x,z)&&!s.blocked(x,z),`${s.id} ${x}, ${z}`);
 }
}
test('T1 one-way arrival preserves useful spawn and inspectable quest locations',()=>{
 for(const [id,pt] of [[t1Arrival,p.admit],[t1Bag,p.bag],[t1Meet,p.meet]]){
  const room=taoyuanArrivalRooms[id],s=t1ArrivalSpaces[id];
  assert.equal(room.blocks,s.blocks);
  if(id===t1Arrival){const route=t1ArrivalGallery.route;for(let i=1;i<route.length;i++)lane(s,[route[i-1].x,route[i-1].z],[route[i].x,route[i].z]);}
  else lane(s,[room.spawn.x,room.spawn.z],[0,pt.z]);
  lane(s,[0,pt.z],[pt.x,pt.z]);
 }
 lane(t1ArrivalCorridorSpace,[0,2.18],[0,-10.43]);
 lane(t1BaggageSpace,[0,-3.76],[0,5.03]);
 lane(t1MeetingSpace,[0,-3.65],[0,5.03]);
});
test('baggage groups are physical survivors and their map coordinates are in plan order',()=>{
 const s=t1BaggageSpace,belts=s.solids.filter(row=>row.kind==='belt');
 assert.deepEqual(belts.map(b=>b.label),['6','5','4A／4B','3A／3B','2','1']);
 for(let i=0;i<belts.length;i++){
  const b=belts[i];
  assert.ok(s.blocked(b.x,b.z));
  assert.ok(s.project(b.x,b.z).x>t1MeetingSpace.project(0,0).x);
  if(i)assert.ok(s.project(b.x,b.z).y>s.project(belts[i-1].x,belts[i-1].z).y);
 }
});
