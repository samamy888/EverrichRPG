import test from 'node:test';
import assert from 'node:assert/strict';
import {moveInRoom,insideRect} from '../engine/room-movement.js';
import {extraBounds,poiFor} from '../airport-world.js';
import {isBlocked} from '../route.js';
import {entranceBlocked} from '../passage-entrance.js';
import {limitAtPassageWalls} from '../walk-passages.js';
import {photoAtriumFurnishings} from '../atrium.js';
import {upLane,downLane,atriumBoardingLane,crossesAtriumBoarding,escalatorBlocked,riderPose,boardSeconds,rideSeconds,landSeconds,atriumBoardingSteer} from '../escalators.js';

const blocked=(zone,x,z)=>isBlocked(zone,x,z)||entranceBlocked(zone,x,z)||zone==='atrium'&&(escalatorBlocked(x,z)||photoAtriumFurnishings.some(b=>insideRect(b,x,z)));
function walkToRide(zone,start,dir,dt=1/60){
 const position={...start};
 for(let i=0;i<120;i++){
  const from={...position};
  moveInRoom(position,{x:dir,y:0},dt,extraBounds[zone],4.35,p=>limitAtPassageWalls(zone,p),(x,z)=>blocked(zone,x,z));
  if(crossesAtriumBoarding(zone,from,position))return {route:atriumBoardingLane(zone,position),position};
 }
 return null;
}

test('normal movement onto either plate reaches the next floor and exits onto walkable ground',()=>{
 for(const [zone,lane,start,dir,to] of [
  ['atrium',upLane,{x:-10.8,z:upLane.z},1,'atriumDeck'],
  ['atriumDeck',downLane,{x:-.7,z:downLane.z},-1,'atrium']
 ]){
  const {route,position}=walkToRide(zone,start,dir);
  assert.equal(walkToRide(zone,start,dir,.05)?.route.to,to,'boarding still triggers at the slowest game frame');
  assert.equal(route.lane,lane);
  assert.equal(route.to,to);
  assert.equal(poiFor(zone).find(p=>p.id==='escalator').z,lane.z);
  const initial={...position,y:route.entry.y};
  const travel=riderPose(boardSeconds+rideSeconds*.5,initial,lane);
  assert.ok(travel.y>0&&travel.y<upLane.upper.y&&!travel.done);
  const landing=riderPose(boardSeconds+rideSeconds+landSeconds+.01,initial,lane);
  assert.ok(landing.done);
  assert.ok(insideRect(extraBounds[to],landing.x,landing.z),'passenger lands inside the walking bounds');
  assert.ok(!blocked(to,landing.x,landing.z));
  assert.equal(atriumBoardingLane(to,landing),null,'landing does not reboard');
 }
});

test('nearby E or tap works on approach but not from the wrong lane or behind the stairs',()=>{
 assert.equal(atriumBoardingLane('atrium',{x:-10.4,z:upLane.z+.25})?.to,'atriumDeck');
 assert.equal(atriumBoardingLane('atrium',{x:-10.4,z:downLane.z}),null);
 assert.equal(atriumBoardingLane('atrium',{x:-8.7,z:upLane.z}),null);
 assert.equal(atriumBoardingLane('atriumDeck',{x:-1.25,z:upLane.z}),null);
 assert.equal(walkToRide('atrium',{x:-10.8,z:downLane.z},1),null);
 assert.equal(crossesAtriumBoarding('atrium',{x:-9.54,z:upLane.z},{x:-9.70,z:upLane.z}),false);
});


test('default angled camera input boards without catching on the approach; wrong side never gets pulled in',()=>{
 for(const [zone,lane,from,dir] of [['atrium',upLane,{x:-10.85,z:upLane.z+.42},1],['atriumDeck',downLane,{x:-.75,z:downLane.z-.41},-1]]){
  for(const dt of [1/60,.05]){
   const pos={...from};let moved=false;
   for(let i=0;i<150&&!moved;i++){
    const a={...pos},x=.866*dir,z=-.5*dir;
    moveInRoom(pos,{x,y:atriumBoardingSteer(zone,pos,x,z)},dt,extraBounds[zone],4.35,p=>limitAtPassageWalls(zone,p),(x,z)=>blocked(zone,x,z));
    moved=crossesAtriumBoarding(zone,a,pos)&&atriumBoardingLane(zone,pos)?.lane===lane;
   }
   assert.ok(moved,zone);
  }
 }
 assert.equal(atriumBoardingSteer('atrium',{x:-10.2,z:downLane.z},.866,-.5),-.5);
 assert.equal(atriumBoardingSteer('atrium',{x:-10.2,z:upLane.z},.6,.79),.79);
 assert.ok(!blocked('atrium',-9.59,upLane.z),'old collision no longer overlaps the boarding plate');
 assert.ok(blocked('atrium',-7.5,upLane.z),'stairs themselves still have collision');
});
