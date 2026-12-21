import assert from 'node:assert/strict';
import {test} from 'node:test';
import {tpeA12,tpeA13,tpeMrtBounds} from '../airports/taoyuan-transport.js';
import {airportMapJump} from '../airport-map-jump.js';
import {terminalPlanFor} from '../airports/taoyuan-floorplan.js';
import {airportSession} from '../airports/registry.js';
import {tpeBoardingOptions,tpeTerminalTransferPoints,tpeTransferRide,tpeTransferFixture} from '../airports/taoyuan-terminal-ride.js';
import {extraArrival,extraBounds,poiFor} from '../airport-world.js';
import {t1HallBlocked} from '../airports/taoyuan-t1-hall.js';
import {tpeHallBlocked} from '../airports/taoyuan-checkin-street.js';
import {nearbyFixture,interactionTarget} from '../engine/npc-interaction.js';
import {passageLanding,passagesFor} from '../walk-passages.js';

test('each hall connects to just its own platform, with its shortcut boarding routed across',()=>{
 for(const [from,own,to] of [['t1hall',tpeA12,tpeA13],['t2hall',tpeA13,tpeA12]]){
  const point=nearbyFixture(poiFor(from),from==='t1hall'?{x:1.40,z:7.84}:extraArrival,()=>false);
  assert.equal(point?.id,tpeTransferFixture);
  assert.equal(interactionTarget(point,{...extraArrival,name:'旅客'},extraArrival),point);
  assert.deepEqual(tpeBoardingOptions(from).map(p=>p.target),[to]);
  const platformEntrance=from==='t1hall'?'tpe-t1-public-b2':from;
  const entry=passagesFor(platformEntrance).find(p=>p.to===own);
  assert.ok(entry);
  assert.ok(!passagesFor(from).some(p=>p.to===to));
  const landing=passageLanding(entry,entry.center);
  assert.ok(landing.x>tpeMrtBounds.minX&&landing.x<tpeMrtBounds.maxX&&landing.z>tpeMrtBounds.minZ&&landing.z<tpeMrtBounds.maxZ);
  for(const sign of tpeTerminalTransferPoints[from])assert.ok(!(from==='t1hall'?t1HallBlocked:tpeHallBlocked)(sign.x,sign.z));
 }
 assert.deepEqual(tpeBoardingOptions('transfer'),[]);
});

test('formal mode rides land at the opposite platform and do not bypass the flight quest',()=>{
 const state={tpeJourney:'new',gameplayMode:'formal'};
 for(const [source,to] of [['t1hall',tpeA13],['t2hall',tpeA12],[tpeA12,tpeA13],[tpeA13,tpeA12]]){
  const result=airportSession.route({from:source,to,state,context:{},via:'mrt'});
  assert.ok(result.allowed);assert.equal(result.destination,to);
  const trip=tpeTransferRide(source,result.destination);
  assert.ok(trip.swap>0&&trip.finish>trip.swap&&trip.elapsed===0);
  assert.match(trip.arrival,to===tpeA12?/A12.*月台/:/A13.*月台/);
  const {x,z,yaw}=trip.landing,b=tpeMrtBounds;
  assert.ok(x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ&&Number.isFinite(yaw));
  assert.ok(tpeTransferRide(source,to,true).finish<trip.finish);
 }
 assert.equal(state.tpeJourney,'new');
 assert.equal(airportSession.route({from:tpeA12,to:'gateWalk',state,via:'mrt'}).allowed,false);
 assert.equal(airportSession.route({from:tpeA12,to:tpeA12,state,via:'mrt'}).allowed,false);
 assert.equal(airportMapJump({from:tpeA12,to:tpeA13,state}).allowed,false);
 assert.equal(airportMapJump({from:tpeA13,to:tpeA12,state}).allowed,false);
 assert.equal(airportMapJump({from:'t1hall',to:tpeA12,state}).allowed,true);
 assert.equal(airportMapJump({from:'t2hall',to:tpeA13,state}).allowed,true);
 assert.equal(tpeTransferRide('gateWalk',tpeA12),null);
 assert.equal(tpeTransferRide('t1hall','t2hall'),null);
 assert.equal(airportSession.normalize({lastGameZone:'transfer'}).lastGameZone,tpeA13);
 assert.equal(terminalPlanFor(tpeA12).terminal,'T1');
 assert.equal(terminalPlanFor(tpeA13).terminal,'T2');
});

test('boarding feedback follows the exact reachable fixture, including station and both halls',async()=>{
 const {nearbyTpeBoarding,tpeBoardingAnchor}=await import('../airports/taoyuan-terminal-ride.js');
 const {createNpcFocusRing}=await import('../engine/npc-focus-ring.js');
 const T=await import('three');
 const ring=createNpcFocusRing(T,{coreColor:0xe6cfff,haloColor:0xaa6dee,scale:1.55});
 for(const zone of [tpeA12,tpeA13,'t1hall','t2hall']){
  for(const point of tpeTerminalTransferPoints[zone]){
   const points=zone===tpeA12||zone===tpeA13?tpeTerminalTransferPoints[zone]:poiFor(zone);
   const at={x:point.x,z:point.z+.66};
   const selected=nearbyTpeBoarding(points,at);
   assert.equal(selected,point);
   ring.update(tpeBoardingAnchor(selected),5,true);
   assert.ok(ring.group.visible);
   assert.deepEqual([ring.group.position.x,ring.group.position.z],[point.x,point.z]);
   const occluded=nearbyTpeBoarding([point],at,(_x,z)=>Math.abs(z-point.z-.35)<.10);
   assert.equal(occluded,null);
   assert.equal(nearbyTpeBoarding([point],{x:point.x,z:point.z+point.radius+.02}),null);
   ring.update(tpeBoardingAnchor(occluded),6,true);
   assert.equal(ring.group.visible,false);
  }
 }
 assert.equal(tpeBoardingAnchor({id:'shop',x:0,z:0}),null);
});
