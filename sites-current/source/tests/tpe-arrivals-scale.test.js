import {test} from 'node:test';
import assert from 'node:assert/strict';
import {taoyuanArrivalRooms as rooms,t2ArrivalGallery,t2ArrivalSpaces} from '../airports/taoyuan-arrivals.js';
import {tpeArrivalLounge,tpeBaggageHall,tpeMeetingHall,tpePoints} from '../airports/taoyuan-journey.js';
import {taoyuanDoors as doors} from '../airports/taoyuan-doors.js';
import {insideRect,moveInRoom} from '../engine/room-movement.js';
import {limitAtPassageWalls,passageCrossing,passageLanding} from '../engine/passages.js';

const blocked=(room,x,z)=>room.blocks.some(r=>insideRect(r,x,z));
const open=(room,x,z)=>insideRect(room.bounds,x,z)&&!blocked(room,x,z);
test('three TPE arrivals widen independently, with a clear centre and every fixture/crowd point reachable',()=>{
 const expected=[[tpeArrivalLounge,46,3.1],[tpeBaggageHall,27.8,3.1],[tpeMeetingHall,28,2.5]];
 for(const [id,width,clearHalf] of expected){
  const room=rooms[id],b=room.bounds;
  assert.ok(Math.abs(b.maxX-b.minX-width)<.001,id);
  const [n,s]=id===tpeArrivalLounge?[-10.6,8.3]:[b.minZ,b.maxZ];
  for(let x=-clearHalf;x<=clearHalf;x+=.2)for(let z=n+.15;z<s-.15;z+=.2)
   assert.ok(open(room,x,z),`${id} clear path ${x} ${z}`);
  assert.ok(open(room,room.spawn.x,room.spawn.z),id);
  for(const p of [...room.points,...room.crowd]){
   assert.ok(open(room,p.x,p.z),`${id} anchor ${p.id??p.role}`);
   if(p.toX!==undefined)for(let i=0;i<=40;i++){
    const f=i/40;
    assert.ok(open(room,p.x+(p.toX-p.x)*f,p.z+(p.toZ-p.z)*f),`${id} traveller route`);
   }
  }
 }
 assert.equal(rooms[tpeBaggageHall].points[0],tpePoints.bag);
 assert.equal(rooms[tpeMeetingHall].points[0],tpePoints.meet);
});

test('normal movement crosses original one-way thresholds, lands in clear space, and does not expose reverse paths',()=>{
 for(const id of [tpeArrivalLounge,tpeBaggageHall]){
  const room=rooms[id],door=doors[id][0];
  assert.equal(door.edge,id===tpeArrivalLounge?-10.43:5.03);
  const p={...room.spawn};
  let crossed=null;
  if(id===tpeArrivalLounge){
   for(const goal of t2ArrivalGallery.route.slice(1,3)){
    for(let frame=0;frame<600;frame++){
     const dx=goal.x-p.x,dz=goal.z-p.z,d=Math.hypot(dx,dz);if(d<.10)break;
     moveInRoom(p,{x:dx/d,y:dz/d},Math.min(.032,d/4.35),room.bounds,4.35,q=>limitAtPassageWalls(doors[id],q),(x,z)=>blocked(room,x,z));
    }
    assert.ok(Math.hypot(goal.x-p.x,goal.z-p.z)<.12,'from actual wing spawn to '+JSON.stringify(goal));
   }
  }
  for(let frame=0;frame<500&&!crossed;frame++){
   const from={...p};
   moveInRoom(p,{x:0,y:door.dir},.032,room.bounds,4.35,q=>limitAtPassageWalls(doors[id],q),(x,z)=>blocked(room,x,z));
   crossed=passageCrossing(doors[id],from,p);
  }
  assert.equal(crossed,door);
  const landing=passageLanding(crossed,0,doors[crossed.to]);
  assert.ok(open(rooms[crossed.to],landing.x,landing.z));
  assert.ok(!doors[crossed.to].some(d=>d.to===id));
 }
});

test('wider shell paints both furniture groups while keeping the terminal threshold gap',()=>{
 const box=(g,color,x,y,z,w,h,d)=>{const o={color,x,y,z,w,h,d,rotation:{}};g.push(o);return o;};
 const mock=(id)=>{const g=[]; rooms[id].decorate({g,id,room:rooms[id],box,disc:box,sign(){}});return g;};
 const corridor=mock(tpeArrivalLounge);
 assert.ok(corridor.some(o=>o.x>20&&o.h>=2.9));
 assert.ok(corridor.some(o=>o.x< -20&&o.h>=2.9));
 assert.equal(corridor.filter(o=>o.color===0x536b76).length,5);
 const baggage=mock(tpeBaggageHall);
 assert.equal(baggage.filter(o=>o.color===0x4b5658).length,t2ArrivalSpaces[tpeBaggageHall].solids.filter(s=>s.kind==='belt').length*3);
 const publicRoom=mock(tpeMeetingHall);
 const facade=publicRoom.filter(o=>o.color===0xd1d9d8);
 assert.ok(facade.length>10&&facade.every(o=>Math.abs(o.x)>2.5));
 assert.ok(!blocked(rooms[tpeMeetingHall],0,4.6));
});

test('T2 public 1F taxi is across the curb from the hall, accessible and does not unlock arrival progression',async()=>{
 const {t2ArrivalTaxi}=await import('../airports/taoyuan-arrivals.js');
 const {islandTaxiFor,taxiTrip}=await import('../island-home.js');
 const hall=rooms[tpeMeetingHall];
 for(let z=0;z<=t2ArrivalTaxi.z;z+=.08)assert.ok(open(hall,0,z));
 for(let x=0;x<=t2ArrivalTaxi.x;x+=.08)assert.ok(open(hall,x,t2ArrivalTaxi.z));
 assert.deepEqual([islandTaxiFor(tpeMeetingHall).x,islandTaxiFor(tpeMeetingHall).z],[t2ArrivalTaxi.x,t2ArrivalTaxi.z]);
 const state={profilePhase:'settled',tpeJourney:'new'};
 assert.equal(taxiTrip(state,tpeMeetingHall,'starter-island',{x:0,z:0}),false);
 assert.equal(taxiTrip(state,tpeMeetingHall,'starter-island',t2ArrivalTaxi),true);
 assert.equal(state.tpeJourney,'new');
 assert.equal(islandTaxiFor(tpeBaggageHall),null);
});
