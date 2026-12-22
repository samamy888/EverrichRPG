import test from 'node:test';
import assert from 'node:assert/strict';
import {liveAirportRegistry,airportSession} from '../airports/registry.js';
import {tpePublicDining,tpeNorthDeck,tpeSouthDeck} from '../airports/taoyuan-public-upper.js';
import {terminalPlanFor} from '../airports/taoyuan-floorplan.js';
import {airportMapJump} from '../airport-map-jump.js';
import {insideRect} from '../engine/room-movement.js';
import {passagesFor,worldAt,passageCrossing,passageLanding} from '../walk-passages.js';
import {extraBounds} from '../airport-world.js';

test('north and south public viewing decks have their own 5F scenes and no door to the C-zone garden',()=>{
 for(const to of [tpeNorthDeck,tpeSouthDeck]){
  assert.deepEqual(terminalPlanFor(to),{terminal:'T2',floor:'5F'});
  assert.equal(airportSession.route({from:tpePublicDining,to,state:{gameplayMode:'formal'}}).allowed,true);
  assert.equal(airportMapJump({from:'garden',to}).allowed,true);
  assert.equal(airportMapJump({from:to,to:'garden'}).allowed,true);
  assert.equal(airportMapJump({from:'t2hall',to}).allowed,true);
  assert.deepEqual(passagesFor(to).map(d=>d.to),[tpePublicDining]);
 }
 assert.deepEqual(passagesFor('garden').map(d=>d.to).sort(),['gateWalk','terminal']);
 assert.deepEqual(terminalPlanFor(tpePublicDining),{terminal:'T2',floor:'4F'});
 assert.equal(airportSession.route({from:'t2hall',to:'garden',state:{gameplayMode:'formal'}}).allowed,false);
});

test('each public lift crosses in the right direction and exits into an unobstructed walking area',()=>{
 for(const [a,b] of [['t2hall',tpePublicDining],[tpePublicDining,tpeNorthDeck],[tpePublicDining,tpeSouthDeck]]){
  for(const [from,to] of [[a,b],[b,a]]){
   const door=passagesFor(from).find(d=>d.to===to);
   assert.equal(door.kind,'lift');
   assert.ok(door.fromFloor!==door.toFloor);
   assert.equal(passageCrossing(from,worldAt(door,-.11),worldAt(door,.11)),door);
   const p=passageLanding(door,door.center),room=liveAirportRegistry.owner(to).room;
   assert.ok(insideRect(room.bounds??extraBounds[to],p.x,p.z));
   assert.ok(!room.blocks?.some(o=>insideRect(o,p.x,p.z)));
  }
 }
});

test('public 3F and 4F have distinct reciprocal escalator access as well as lifts',async()=>{
 const {moveInRoom}=await import('../engine/room-movement.js');
 const {entranceBlocked}=await import('../passage-entrance.js');
 const {limitAtPassageWalls}=await import('../walk-passages.js');
 const {tpeHallBlocked}=await import('../tpe-hall-layout.js');
 const {taoyuanT2PublicSpaces}=await import('../airports/taoyuan-public-upper.js');
 const {publicEscalatorRide,publicEscalatorPose}=await import('../engine/escalator-motion.js');
 for(const [from,to,sign] of [['t2hall',tpePublicDining,1],[tpePublicDining,'t2hall',-1]]){
  const entrances=passagesFor(from).filter(p=>p.to===to);
  const lift=entrances.find(p=>!p.escalator),stairs=entrances.find(p=>p.escalator);
  assert.ok(lift&&stairs&&Math.abs(lift.center-stairs.center)>3);
  const blocked=(zone,x,z)=>entranceBlocked(zone,x,z)||(zone==='t2hall'?tpeHallBlocked(x,z):taoyuanT2PublicSpaces[zone].blocked(x,z));
  const bounds=from==='t2hall'?extraBounds[from]:taoyuanT2PublicSpaces[from].bounds;
  for(const dt of [1/60,.05]){
   const pos=worldAt(stairs,-1.50);
   let crossed=null;
   for(let i=0;i<120&&!crossed;i++){
    const prior={...pos};
    moveInRoom(pos,{x:0,y:stairs.dir},dt,bounds,4,p=>limitAtPassageWalls(from,p),(x,z)=>blocked(from,x,z));
    crossed=passageCrossing(from,prior,pos);
   }
   assert.equal(crossed,stairs);
  }
  const mid=publicEscalatorPose(stairs,publicEscalatorRide.swap/2);
  assert.equal(Math.sign(mid.y),sign);
  assert.ok((mid.z-stairs.edge)*stairs.dir>0);
  assert.ok(airportSession.route({from,to,state:{gameplayMode:'formal'}}).allowed);
  const land=passageLanding(stairs,stairs.center);
  assert.ok(!blocked(to,land.x,land.z));
  assert.equal(passageCrossing(to,land,land),null);
  assert.equal(land.x,passagesFor(to).find(p=>p.escalator&&p.to===from).center);
 }
});
