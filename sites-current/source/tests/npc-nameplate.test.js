import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three/webgpu';
import {npcNameAnchor} from '../engine/npc-nameplate.js';
import {createAirportCrowd} from '../airport-crowd.js';
import {newcomerGuide,taoyuanNewcomerGuide} from '../onboarding.js';
import {journeyPoints} from '../airports/khh-journey.js';
import {liveAirportRegistry} from '../airports/registry.js';
import {clerk} from '../engine/crowd-model.js';
import {tpePoints,tpeMeetingHall} from '../airports/taoyuan-journey.js';
import {starterDeparturePoint,starterTaskGuide} from '../starter-island.js';
import {islandButler} from '../island-house.js';

test('both guides, the driver and the butler keep their names at their actual coordinates',()=>{
 for(const fixture of [newcomerGuide,taoyuanNewcomerGuide,starterDeparturePoint,islandButler]){
  const anchor=npcNameAnchor(fixture);
  assert.deepEqual([anchor.name,anchor.x,anchor.z],[fixture.name,fixture.x,fixture.z]);
  assert.ok(anchor.y>1.4);
 }
 assert.equal(npcNameAnchor(null,{position:islandButler,guestButler:islandButler}).name,islandButler.name);
 assert.equal(npcNameAnchor(starterTaskGuide),null);
});
test('static airport counters resolve their actual staff, not the interaction position or counter name',()=>{
 const cases=[['khh-checkin',journeyPoints.info],['khh-checkin',journeyPoints.checkin],
  ['khh-departure',journeyPoints.guard],['khh-departure',journeyPoints.passport],[tpeMeetingHall,tpePoints.meet]];
 for(const [id,fixture] of cases){
  const room=liveAirportRegistry.owner(id).airport.rooms[id];
  const crowd=createAirportCrowd({T,id,g:new T.Group(),room,reduced:()=>true,cFigurine:true});
  try{
   crowd.animate(1,fixture.x);
   const anchor=npcNameAnchor(fixture,{crowd,position:fixture});
   const foot=fixture.npcFoot===true?fixture:fixture.npcFoot;
   assert.ok(anchor?.name&&anchor.name!==fixture.h,id+' '+fixture.id);
   assert.deepEqual([anchor.x,anchor.z],[foot.x,foot.z]);
  }finally{crowd.dispose();}
 }
});
test('shop staff, nearby decorative staff and quest travelers share the nameplate without stealing interactions',()=>{
 const crowd=createAirportCrowd({T,id:'khh-airside-u',g:new T.Group(),room:{crowd:[clerk(0,-2)]},cFigurine:true});
 try{
  crowd.animate(1,0);
  const merchant=npcNameAnchor({id:'khh-retail',x:0,z:0,npcLabelFoot:{x:0,z:-2}},{crowd});
  assert.ok(merchant?.name);
  assert.equal(merchant.z,-2);
  assert.equal(npcNameAnchor(null,{crowd,position:{x:0,z:-1}}).name,merchant.name);
  assert.equal(npcNameAnchor(null,{crowd,position:{x:0,z:-1},blocked:()=>true}),null);
  assert.equal(crowd.travelerNear({x:0,z:-2}),null);
  const traveler={name:'林映禾',x:0,z:0,y:1.42};
  assert.equal(npcNameAnchor({id:'khh-npc-traveler'},{questTraveler:traveler}).name,traveler.name);
 }finally{crowd.dispose();}
});
