import {centralForestReturn} from '../airports/taoyuan-central-layout.js';
import {northBounds,northScale,northGates,northBelts,northBeltAt,moveNorthBelt,northBlocked,northWindow} from '../north-layout.js';
import {aBounds,aStudy,aArrival,aHeight,aBlocked,aStairEnd} from '../a-layout.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {laneZ,laneVector,checkinLaneX,limitAtPassageWalls,lateral,parallel,worldAt,passagesFor,passageCrossing,passageLanding} from '../walk-passages.js';
import {bounds,isBlocked} from '../route.js';
import {airportWorld,extraBounds,linksFor} from '../airport-world.js';
import {liveAirportRegistry} from '../airports/registry.js';
import {bBounds,bRailBlocks} from '../b-concourse.js';
import {entranceBlocked,entranceTitles} from '../passage-entrance.js';
const zones=[...Object.keys(airportWorld),'terminal','gateWalk','forest'];
test('each ordinary link on the world map has a reciprocal doorway and an in-bounds landing',()=>{
 let count=0;
 for(const old of [false,true])for(const zone of zones){
  const pList=passagesFor(zone,old);
  const expected=linksFor(zone).filter(id=>id!=='atriumDeck'&&zone!=='atriumDeck');
  if(zone!=='forest')assert.deepEqual([...new Set(pList.map(p=>p.to))].sort(),[...expected].sort());
  for(const p of pList.filter(p=>p.kind==='door')){
   count++;
   const inside=worldAt(p,-.08),outside=worldAt(p,.08);
   assert.equal(passageCrossing(p.source,inside,outside,old),p);
   assert.equal(passageCrossing(p.source,outside,inside,old),null);
   const land=passageLanding(p,p.center+.4,old);
   const rw=passagesFor(p.to,old).find(x=>x.to===p.source&&(!p.pair||p.pair===x.pair));
   assert.ok((parallel(rw,land)-rw.edge)*rw.dir < -1);
   const b=p.to==='north'?northBounds:p.to==='t1a'?aBounds:p.to==='t1gates'&&!old?bBounds:bounds[p.to]??extraBounds[p.to]??liveAirportRegistry.owner(p.to)?.room.bounds;
   assert.ok(land.x>=b.minX&&land.x<=b.maxX&&land.z>=b.minZ&&land.z<=b.maxZ);
   assert.equal(isBlocked(p.to,land.x,land.z),false);
   if(p.to==='t1gates'&&!old)assert.equal(bRailBlocks(land.x,land.z),false);
   assert.equal(entranceBlocked(p.to,land.x,land.z,old),false);
   assert.ok(entranceTitles[p.to]);
   assert.equal(passageCrossing(p.to,land,land,old),null);
  }
 }
 assert.equal(count,58); // merged internal seam removed; two art-mode route passes
});
test('both doorway orientations block side approaches but not the opening',()=>{
 for(const zone of zones)for(const p of passagesFor(zone).filter(e=>e.kind==='door')){
  for(const side of [-p.width-.16,p.width+.16]){
   const post=worldAt(p,0,side),outside=worldAt(p,.1,side);
   assert.ok(entranceBlocked(zone,post.x,post.z));
   assert.ok((parallel(p,limitAtPassageWalls(zone,outside))-p.edge)*p.dir<0);
   assert.equal(passageCrossing(zone,worldAt(p,-.1,side),outside),null);
  }
  const opening=worldAt(p,0);
  assert.equal(entranceBlocked(zone,opening.x,opening.z),false);
  assert.deepEqual(limitAtPassageWalls(zone,worldAt(p,.1)),worldAt(p,.1));
 }
 assert.equal(laneVector('atrium',laneZ,1,0,-.5),0);
 assert.equal(laneVector('atrium',laneZ,0,1,.86),.86);
});
test('forest exit is one way through the marked arch and returns beside the mirror',()=>{
 const [p]=passagesFor('forest');
 assert.equal(p.kind,'arch');
 assert.equal(passageCrossing('forest',worldAt(p,-.1),worldAt(p,.1)),p);
 assert.deepEqual(passageLanding(p,lateral(p,worldAt(p,0))),centralForestReturn);
 assert.equal(p.to,'atrium');assert.equal(passagesFor('atrium').find(e=>e.to==='forest'),undefined);
});

test('A concourse has an independent entrance and a continuous stair route down and back',()=>{
 assert.equal(aHeight(aArrival.z),0);
 assert.equal(aHeight(aStairEnd+.2),-aStudy.floorDrop);
 for(let j=0;j<=aStudy.steps;j++){
  const z=aStudy.stairZ+j*aStudy.stairRun/aStudy.steps;
  assert.equal(aBlocked(aStudy.stairX,z),false);
  if(j>1&&j<aStudy.steps-1)assert.equal(aBlocked(aStudy.stairX+2,z),true);
 }
 assert.notEqual(passagesFor('t1a')[0].edge,passagesFor('t1gates')[0].edge);
 const entry=passageLanding(passagesFor('tpe-t1-departure-control').find(p=>p.to==='t1a'),0);
 assert.equal(aBlocked(entry.x,entry.z),false);
});

test('north uses published length and clear height, and each belt moves in its signed direction',()=>{
 assert.equal(northScale.length,738);
 assert.equal(northScale.clearHeight,13);
 assert.deepEqual(northGates.map(b=>b.number),[11,12,13,14,15,16,17,18]);
 for(const b of northBelts){
  const p={x:(b.minX+b.maxX)/2,z:(b.minZ+b.maxZ)/2};
  assert.equal(northBeltAt(p),b);
  assert.equal(Math.sign(moveNorthBelt(p,.25)-p.x),b.dir);
  assert.equal(northBlocked(p.x,p.z),false);
  assert.equal(northBlocked(p.x,b.minZ),true);
  assert.equal(moveNorthBelt(p,100),b.dir===1?b.maxX:b.minX);
 }
 for(const x of [northBounds.minX,-290,0,328,northBounds.maxX]){
  const w=northWindow(x);assert.ok(w.minX<=x&&x<=w.maxX);
  assert.equal(w.maxX-w.minX,80);
 }
});

test('exterior and interior check-in entrances share a centreline and face opposite ways',()=>{
 const a=passagesFor('plaza').find(p=>p.to==='t2hall');
 const b=passagesFor('t2hall').find(p=>p.to==='plaza');
 assert.equal(a.axis,'z');assert.equal(b.axis,'z');assert.equal(a.center,b.center);
 assert.equal(a.dir,-1);assert.equal(b.dir,1);
 for(const delta of [-.58,0,.58]){
  const x=a.center+delta,inward=passageLanding(a,x),outward=passageLanding(b,x);
  assert.equal(inward.x,x);assert.equal(outward.x,x);
  assert.equal(inward.yaw,Math.PI);assert.equal(outward.yaw,0);
  assert.ok(inward.z<b.edge);assert.ok(outward.z>a.edge);
  assert.equal(checkinLaneX('plaza',a.center,1.4,0,-1,-.5),0);
  assert.equal(checkinLaneX('t2hall',b.center,inward.z,0,-1,-.5),0);
  assert.equal(checkinLaneX('t2hall',b.center,inward.z,0,1,.5),0);
 }
 assert.equal(passagesFor('t2hall').find(p=>p.to==='tpe-mrt-a13').axis,'x');
});
