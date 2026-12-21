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
  assert.equal(airportMapJump({from:'garden',to}).allowed,false);
  assert.equal(airportMapJump({from:to,to:'garden'}).allowed,false);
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
