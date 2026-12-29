import test from 'node:test';
import assert from 'node:assert/strict';
import {liveAirportRegistry} from '../airports/registry.js';
import {airsideU,uBounds,uVoid,uBlocks,uShopPoints,uBranchX,uMapPosition,wingLocalVector} from '../airports/kaohsiung-u.js';
import {departureHub,resolveKhhDestination} from '../airports/kaohsiung-departure.js';
import {insideRect,moveInRoom} from '../engine/room-movement.js';
import {passageLanding} from '../engine/passages.js';
test('U connector is behind clearance and has two same-floor branches, not direct wing doors from security',()=>{
 assert.deepEqual(liveAirportRegistry.links(departureHub),['khh-checkin',airsideU]);
 assert.equal(resolveKhhDestination(airsideU),departureHub);
 assert.equal(resolveKhhDestination(airsideU,2),airsideU);
 for(const [id,side] of [['khh-lounge',-1],['khh-east',1]]){
  const e=liveAirportRegistry.doors(airsideU).find(p=>p.to===id);
  assert.equal(e.axis,'z');assert.equal(e.dir,-1);assert.equal(e.center,side*uBranchX);
  assert.equal(e.kind,'door');assert.equal(e.seam,true);
  assert.ok(!insideRect(uVoid,e.center,-9));
  assert.deepEqual(liveAirportRegistry.links(id),[airsideU]);
  const p=passageLanding(e,e.center,liveAirportRegistry.doors(id));
  assert.ok(Math.abs(Math.sin(p.yaw)-side)<1e-9);
  assert.equal(wingLocalVector(id,0,-1).x,side);
  assert.ok(Math.abs(Math.cos(uMapPosition(id,p,p.yaw).yaw)+1)<1e-9);
 }
 assert.ok(insideRect(uVoid,0,-8));
 assert.ok(!insideRect(uVoid,0,1.8)&&uBounds.minX<-uBranchX);
});
test('the minimap marker moves through each bend onto the same vertical arm as it enters the wing',()=>{
 for(const [id,side] of [['khh-lounge',-1],['khh-east',1]]){
  const corner=uMapPosition(airsideU,{x:side*uBranchX,z:1.5},Math.PI);
  const seam=uMapPosition(airsideU,{x:side*uBranchX,z:-11.8},Math.PI);
  const first=uMapPosition(id,{x:side*(-10.75),z:.28},Math.PI/2*side);
  const end=uMapPosition(id,{x:side*20,z:.28},Math.PI/2*side);
  assert.equal(corner.x,seam.x);
  assert.equal(seam.x,first.x);
  assert.ok(corner.z>seam.z&&seam.z>first.z&&first.z>end.z);
 }
});

test('the wider connector offers two reachable shops without blocking east–west travel',()=>{
 assert.ok(uBounds.maxZ-uVoid.maxZ>=11);
 for(const p of uShopPoints){
  assert.ok(!uBlocks.some(b=>insideRect(b,p.x,p.z)));
  for(let z=p.z;z<=2;z+=.1)assert.ok(!uBlocks.some(b=>insideRect(b,p.x,z)));
 }
 for(const z of [-1.9,0,1.7,2.6]){
  for(let x=-uBranchX;x<=uBranchX;x+=.2)assert.ok(!uBlocks.some(b=>insideRect(b,x,z)));
 }
});

test('real player movement traverses the whole longer horizontal corridor to both arms',()=>{
 const p={x:-uBranchX,z:0};
 assert.ok(2*uBranchX>=82);
 const blocked=(x,z)=>uBlocks.some(b=>insideRect(b,x,z));
 const step=(x,y)=>moveInRoom(p,{x,y},.02,uBounds,3,undefined,blocked);
 for(let i=0;i<1383;i++)step(1,0);
 assert.ok(Math.abs(p.x-uBranchX)<.20);
 for(let i=0;i<183;i++)step(0,-1);
 assert.ok(p.z<-10.8);
 for(let i=0;i<183;i++)step(0,1);
 for(let i=0;i<1383;i++)step(-1,0);
 assert.ok(Math.abs(p.x+uBranchX)<.20);
 for(let i=0;i<183;i++)step(0,-1);
 assert.ok(p.z<-10.8);
});
