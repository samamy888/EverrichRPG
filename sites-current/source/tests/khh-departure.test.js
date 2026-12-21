import assert from 'node:assert/strict';
import test from 'node:test';
import {advanceKhhDeparture,departureHub,resolveKhhDestination,checkpointBands,departureReturnEdge,departureExitEdge,departureWallOnCameraSide} from '../airports/kaohsiung-departure.js';
const pos=(x,z)=>({x,z});
test('both wing destinations require completion, including old direct links',()=>{
 for(const wing of ['khh-east','khh-lounge']){
  assert.equal(resolveKhhDestination(wing),departureHub);
  assert.equal(resolveKhhDestination(wing,1),departureHub);
  assert.equal(resolveKhhDestination(wing,2),wing);
 }
 assert.equal(resolveKhhDestination('khh-arrival'),'khh-arrival');
 assert.equal(resolveKhhDestination('t2hall'),'t2hall');
});
test('only walking forward through both marked openings in order clears the fictional journey',()=>{
 assert.equal(advanceKhhDeparture(0,pos(0,0),pos(0,-2)),0);
 assert.equal(advanceKhhDeparture(0,pos(6.8,2.45),pos(6.8,0)),0);
 assert.equal(advanceKhhDeparture(0,pos(0,0),pos(0,2)),0);
 assert.equal(advanceKhhDeparture(0,pos(.5,2.45),pos(.5,0)),1);
 assert.equal(advanceKhhDeparture(1,pos(.5,0),pos(.5,-2.5)),2);
 assert.equal(advanceKhhDeparture(2,pos(.5,-1),pos(.5,-3)),2);
});
import {liveAirportRegistry} from '../airports/registry.js';
import {passageLanding,passageCrossing,worldAt} from '../engine/passages.js';
import {screeningLanes} from '../airports/kaohsiung-departure.js';
test('both wide entrances share one room but preserve their distinct arrival and return sides',()=>{
 const hall='khh-checkin',xs=liveAirportRegistry.doors(hall).filter(d=>d.to===departureHub);
 const back=liveAirportRegistry.doors(departureHub);
 assert.equal(xs.length,2);
 for(const e of xs){
  assert.ok(e.width>1.6);
  const p=passageLanding(e,e.center,back),r=back.find(d=>d.pair===e.pair);
  assert.equal(p.x,r.center);assert.equal(p.yaw,Math.PI);
  const a=passageLanding(r,r.center,xs);
  assert.equal(a.x,e.center);assert.equal(a.yaw,0);
  assert.equal(passageCrossing(xs,worldAt(e,-.13,.55),worldAt(e,.11,.55)),e);
 }
});
test('each of the three game lanes clears in sequence, not by using the aisle outside them',()=>{
 for(const x of screeningLanes){
  assert.equal(advanceKhhDeparture(0,pos(x,2.5),pos(x,0)),1);
  assert.equal(advanceKhhDeparture(1,pos(x,0),pos(x,-2.5)),2);
 }
 assert.equal(advanceKhhDeparture(0,pos(6.75,2.5),pos(6.75,0)),0);
 assert.equal(advanceKhhDeparture(0,pos(1.72,2.5),pos(1.72,0)),0);
});


test('wider clearance hall keeps distinct waiting, screening and passport areas',()=>{
 const {bounds,spawn,blocks}=liveAirportRegistry.owner(departureHub).room;
 assert.ok((bounds.maxX-bounds.minX)*(bounds.maxZ-bounds.minZ)>2*15.6*8.7);
 assert.ok(checkpointBands[0]-checkpointBands[1]>=4);
 assert.ok(spawn.z-checkpointBands[0]>=3);
 assert.ok(checkpointBands[1]-departureExitEdge>=4);
 const doors=liveAirportRegistry.doors(departureHub);
 const entry=doors.filter(d=>d.pair);
 assert.equal(entry.length,2);
 assert.ok(entry.every(d=>d.edge===departureReturnEdge));
 for(const z of checkpointBands)for(const x of screeningLanes)
  assert.ok(!blocks.some(b=>x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ));
});

test('default camera cuts the near entry wall but not the far side; orbit reverses the cut',()=>{
 const near={axis:'z',edge:departureReturnEdge,dir:1};
 const far={axis:'z',edge:departureExitEdge,dir:-1};
 const right={axis:'x',edge:11.28,dir:1},left={axis:'x',edge:-11.28,dir:-1};
 for(const z of [3.8,0,-4.5]){
  const eye={x:9,y:17,z:z+15.59};
  assert.equal(departureWallOnCameraSide(near,eye),true);
  assert.equal(departureWallOnCameraSide(far,eye),false);
 }
 const eye={x:-16,y:12,z:-15};
 assert.equal(departureWallOnCameraSide(near,eye),false);
 assert.equal(departureWallOnCameraSide(far,eye),true);
 assert.equal(departureWallOnCameraSide(left,eye),true);
 assert.equal(departureWallOnCameraSide(right,eye),false);
});
