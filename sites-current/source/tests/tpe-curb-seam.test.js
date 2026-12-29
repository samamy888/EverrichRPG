import test from 'node:test';
import assert from 'node:assert/strict';
import {curb,curbPlan,curbPlanPosition} from '../curb-layout.js';
import {curbBounds} from '../departure-curb.js';
import {extraBounds} from '../airport-world.js';
import {moveInRoom} from '../engine/room-movement.js';
import {entranceBlocked} from '../passage-entrance.js';
import {passagesFor,passageCrossing,passageLanding,limitAtPassageWalls,checkinLaneX} from '../walk-passages.js';
import {tpeHallBlocked} from '../airports/taoyuan-checkin-street.js';

test('both sides of the same glass threshold project to the same 3F map marker',()=>{
 const from=passagesFor('plaza').find(x=>x.to==='t2hall');
 const back=passagesFor('t2hall').find(x=>x.to==='plaza');
 assert.equal(from.center,back.center);
 assert.deepEqual(curbPlanPosition('plaza',{x:from.center,z:from.edge}),{x:curbPlan.doorX,y:curbPlan.doorY});
 assert.deepEqual(curbPlanPosition('t2hall',{x:back.center,z:back.edge}),{x:curbPlan.doorX,y:curbPlan.doorY});
 assert.ok(curbPlanPosition('plaza',curb.spawn).y>curbPlan.doorY);
 assert.ok(curbPlanPosition('t2hall',passageLanding(from,from.center)).y<curbPlan.doorY);
 assert.ok(curb.dropOffZ>curbBounds.maxZ,'gameplay does not let pedestrians walk into the car lane');
});

test('walk from curb to check-in, keep approach side, and return through the same doorway',()=>{
 function follow(zone,start,dir,bounds){
  const p={...start};
  for(let j=0;j<210;j++){
   const old={...p};
   moveInRoom(p,{x:checkinLaneX(zone,p.x,p.z,0,dir,0),y:dir},1/40,bounds,4.35,
    q=>limitAtPassageWalls(zone,q),(x,z)=>entranceBlocked(zone,x,z)||(zone==='t2hall'&&tpeHallBlocked(x,z)));
   const crossing=passageCrossing(zone,old,p);
   if(crossing)return {edge:crossing,landing:passageLanding(crossing,p.x)};
  }
  return null;
 }
 const enter=follow('plaza',{...curb.spawn,x:curb.doorX+.5},-1,curbBounds);
 assert.equal(enter.edge.to,'t2hall');
 assert.ok(enter.landing.z<curb.hallDoorZ&&nearDoor(enter.landing.x)&&Math.cos(enter.landing.yaw)<0);
 const exit=follow('t2hall',enter.landing,1,extraBounds.t2hall);
 assert.equal(exit.edge.to,'plaza');
 assert.ok(exit.landing.z>curb.facadeZ&&nearDoor(exit.landing.x)&&Math.cos(exit.landing.yaw)>0);
 assert.equal(follow('plaza',{...curb.spawn,x:curb.doorX+2.6},-1,curbBounds),null);
 function nearDoor(x){return Math.abs(x-curb.doorX)<.2;}
});
