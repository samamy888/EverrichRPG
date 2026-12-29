// Supplemental live art acceptance. Each original scene check is scoped separately.

// tpe-arrivals-scale.test.js
{
const {test}=await import("node:test");
const {default:assert}=await import("node:assert/strict");
const {taoyuanArrivalRooms:rooms}=await import("../airports/taoyuan-arrivals.js");
const {t2ArrivalGallery}=await import("../airports/taoyuan-arrivals.js");
const {t2ArrivalSpaces}=await import("../airports/taoyuan-arrivals.js");
const {tpeArrivalLounge}=await import("../airports/taoyuan-journey.js");
const {tpeBaggageHall}=await import("../airports/taoyuan-journey.js");
const {tpeMeetingHall}=await import("../airports/taoyuan-journey.js");
const {tpePoints}=await import("../airports/taoyuan-journey.js");
const {taoyuanDoors:doors}=await import("../airports/taoyuan-doors.js");
const {insideRect}=await import("../engine/room-movement.js");
const {moveInRoom}=await import("../engine/room-movement.js");
const {limitAtPassageWalls}=await import("../engine/passages.js");
const {passageCrossing}=await import("../engine/passages.js");
const {passageLanding}=await import("../engine/passages.js");
const blocked=(room,x,z)=>room.blocks.some(r=>insideRect(r,x,z));
const open=(room,x,z)=>insideRect(room.bounds,x,z)&&!blocked(room,x,z);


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
}

// tpe-curb-seam.test.js
{
const {default:test}=await import("node:test");
const {default:assert}=await import("node:assert/strict");
const {curb}=await import("../curb-layout.js");
const {curbPlan}=await import("../curb-layout.js");
const {curbPlanPosition}=await import("../curb-layout.js");
const {curbBounds}=await import("../departure-curb.js");
const {extraBounds}=await import("../airport-world.js");
const {moveInRoom}=await import("../engine/room-movement.js");
const {entranceBlocked}=await import("../passage-entrance.js");
const {passagesFor}=await import("../walk-passages.js");
const {passageCrossing}=await import("../walk-passages.js");
const {passageLanding}=await import("../walk-passages.js");
const {limitAtPassageWalls}=await import("../walk-passages.js");
const {checkinLaneX}=await import("../walk-passages.js");
const {tpeHallBlocked}=await import("../airports/taoyuan-checkin-street.js");
test('canopy covers the drop-off lane and overhead lenses stay outside the hall and above walkers',async()=>{
 const T=await import('three');
 const {buildDepartureCurb}=await import('../departure-curb.js');
 const {dressCheckinStreet}=await import('../airports/taoyuan-checkin-street.js');
 const g=new T.Group(),hall=new T.Group(),scene=new T.Scene();
 const make=(root,geo,color,x,y,z)=>{const m=new T.Mesh(geo,new T.MeshStandardMaterial({color}));m.position.set(x,y,z);root.add(m);return m;};
 const box=(root,c,x,y,z,w,h,d)=>make(root,new T.BoxGeometry(w,h,d),c,x,y,z);
 const disc=(root,c,x,y,z,w,h,d)=>{const m=make(root,new T.CylinderGeometry(.5,.5,1,12),c,x,y,z);m.scale.set(w,h,d);return m;};
 const sign=(root,_s,x,y,z,w)=>box(root,0xffffff,x,y,z,w,.22,.02);
 const art=buildDepartureCurb({T,g,scene,box,disc,sign});
 dressCheckinStreet({T,g:hall,box,disc,sign});
 const roofs=g.children.filter(m=>m.name==='T2 curb · canopy glazing');
 const lenses=g.children.filter(m=>m.name==='T2 curb · suspended lens');
 assert.equal(roofs.length,32);
 const cover=roofs.map(m=>new T.Box3().setFromObject(m));
 assert.ok([-8,-.2,.2,8].every(x=>cover.some(b=>b.min.x<x&&b.max.x>x&&b.min.z<curb.dropOffZ&&b.max.z>curb.dropOffZ)));
 assert.equal(lenses.length,7);
 assert.equal(hall.getObjectByName('T2 curb · suspended lens'),undefined);
 for(const m of lenses){
  const b=new T.Box3().setFromObject(m);
  assert.ok(b.min.z>curb.sidewalkEnd&&b.max.z<curb.roadDividerZ);
  assert.ok(b.min.y>3&&b.max.y<5.1);
  assert.ok(m.children.some(l=>l.geometry.type==='RingGeometry'));
 }
 art.dispose();
});
}

// tpe-remaining-areas.test.js
{
const {longWing}=await import("../airports/taoyuan-long-wings.js");
const {extensionBlocked}=await import("../airports/taoyuan-long-wings.js");
const {buildLongWing}=await import("../airports/taoyuan-long-wings.js");
const {disposeLongWing}=await import("../airports/taoyuan-long-wings.js");
const {default:assert}=await import("node:assert/strict");
const {test}=await import("node:test");
const T=await import("three");
const {bounds}=await import("../route.js");
const {arrival}=await import("../route.js");
const {isBlocked}=await import("../route.js");
const {extraBounds}=await import("../airport-world.js");
const {dArtBlocked}=await import("../airport-finish.js");
const {dBelt}=await import("../airport-finish.js");
const {dRideAt}=await import("../airport-finish.js");
const {advanceDBelt}=await import("../airport-finish.js");
const {passagesFor}=await import("../walk-passages.js");
const {passageLanding}=await import("../walk-passages.js");
const {passageCrossing}=await import("../walk-passages.js");
const {worldAt}=await import("../walk-passages.js");
const {c5StreetBlocked}=await import("../airports/taoyuan-c5-street.js");
const {dressCorridorExpansion}=await import("../airports/taoyuan-corridor-layout.js");
const {t2SeatBays}=await import("../airports/taoyuan-corridor-layout.js");
const {dPierLayout}=await import("../airports/taoyuan-d-pier.js");
const {dPierAdditions}=await import("../airports/taoyuan-d-pier.js");
const {curbRampPoint}=await import("../tpe-curb-roads.js");
const {dressCurbRoadEnds}=await import("../tpe-curb-roads.js");
const {tpeCurbRoadEnds}=await import("../tpe-curb-roads.js");
const {curbBounds}=await import("../departure-curb.js");
test('3F approach and exit stay apart and never enter the playable curb',()=>{
 const g=new T.Group(),owned=new Set(),own=o=>(owned.add(o),o);
 const root=dressCurbRoadEnds({T,g,own});
 const roads=root.children.filter(o=>o.name.endsWith('asphalt'));
 assert.equal(roads.length,2);
 for(const [i,end] of tpeCurbRoadEnds.entries()){
  const start=curbRampPoint(end,0),last=curbRampPoint(end,1),road=roads[i];
  assert.ok(last.x*end.side>start.x*end.side&&last.z>start.z+5&&last.y<start.y);
  const b=new T.Box3().setFromObject(road);
  assert.ok(b.max.x<curbBounds.minX||b.min.x>curbBounds.maxX);
  assert.ok(b.min.z>curbBounds.maxZ);
  assert.ok(owned.has(road.geometry)&&owned.has(road.material));
 }
 assert.ok(curbRampPoint(tpeCurbRoadEnds[0],1).x<0&&curbRampPoint(tpeCurbRoadEnds[1],1).x>0);
 for(const item of owned)item.dispose();
});
}

// tpe-t1-curb.test.js
{
const {default:assert}=await import("node:assert/strict");
const {test}=await import("node:test");
const T=await import("three");
const {t1Curb}=await import("../airports/taoyuan-t1-curb.js");
const {t1CurbBounds}=await import("../airports/taoyuan-t1-curb.js");
const {t1CurbTaxi}=await import("../airports/taoyuan-t1-curb.js");
const {t1CurbRoom}=await import("../airports/taoyuan-t1-curb.js");
const {terminalPlanFor}=await import("../airports/taoyuan-floorplan.js");
const {liveAirportRegistry}=await import("../airports/registry.js");
const {renderAirportRoom}=await import("../engine/terminal-room.js");
const {buildSeatFixtures}=await import("../engine/seat-interaction.js");
const {insideRect}=await import("../engine/room-movement.js");
const {passageLanding}=await import("../walk-passages.js");
const {passagesFor}=await import("../walk-passages.js");
const {taxiTrip}=await import("../island-home.js");
const {atTaxiStop}=await import("../island-home.js");
test('T1 curb renders with an actual car and safe waiting benches',()=>{
 const root=new T.Group(),scene=new T.Scene(),mk=(g,geo,c,x,y,z)=>{const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);g.add(m);return m;};
 const box=(g,c,x,y,z,w,h,d)=>mk(g,new T.BoxGeometry(w,h,d),c,x,y,z);
 const disc=(g,c,x,y,z,w,h,d)=>{const m=mk(g,new T.CylinderGeometry(.5,.5,1,12),c,x,y,z);m.scale.set(w,h,d);return m;};
 const sign=(g,name,x,y,z,w)=>{const m=box(g,0xffffff,x,y,z,w,.2,.02);m.name=name;return m;};
 const kit=renderAirportRoom({id:t1Curb,room:t1CurbRoom,scene,T,g:root,box,disc,sign});
 assert.ok(root.getObjectByName('TAXI · roof sign'));
 const seats=buildSeatFixtures(T,root,t1CurbBounds,(x,z)=>t1CurbRoom.blocks.some(b=>insideRect(b,x,z)));
 assert.equal(seats.length,6);assert.ok(seats.every(f=>f.approaches.length));
 kit.dispose();
});
}
