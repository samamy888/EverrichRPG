import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three/webgpu';
import {buildAirportZone,extraBounds,poiFor} from '../airport-world.js';
import {tpeHallLayout,hallBanks,tpeHallBlocked,tpeHallBlocks,tpeEntryCeiling,tpeHallInfo,tpeHallKiosks} from '../tpe-hall-layout.js';
import {tpePoints,tpeCheckpoint} from '../airports/taoyuan-journey.js';
import {curb} from '../curb-layout.js';
import {entranceBlocked} from '../passage-entrance.js';
import {passagesFor,passageCrossing,limitAtPassageWalls,passageLanding} from '../walk-passages.js';
import {moveInRoom,insideRect} from '../engine/room-movement.js';

test('the dedicated hall builds four separate fixture banks from the shared layout',()=>{
 const group=new T.Group(),scene=new T.Scene();
 const box=(g,_c,x,y,z,w,h,d)=>{const o=new T.Object3D();o.position.set(x,y,z);o.userData.dim=[w,h,d];g.add(o);return o;};
 buildAirportZone('t2hall',{g:group,scene,T,box,disc:box,sign:()=>new T.Object3D()});
 assert.deepEqual(group.children.filter(o=>o.name==='TPE CHECK-IN · separate island').map(o=>o.position.x),hallBanks.map(b=>b.x));
 assert.ok(group.children.some(o=>o.userData.dim?.[0]>=34));
 assert.equal(tpeHallBlocks.length,14+tpeHallKiosks.length);
 assert.ok(tpeHallKiosks.every(k=>tpeHallBlocked(k.x,k.z)&&group.getObjectByName(k.id)));
 assert.equal(extraBounds.t2hall,tpeHallLayout.bounds);
 assert.ok(tpeHallLayout.concourse.maxZ-tpeHallLayout.concourse.minZ>4);
});

test('walking aisle stays clear end to end, all queues stay separate, and quest points are reachable',()=>{
 for(let z=-1.55;z<3;z+=.19)for(let x=-16;x<16;x+=.15)assert.ok(!tpeHallBlocked(x,z));
 for(const {x,z} of hallBanks){
  assert.ok(tpeHallBlocked(x,z),'counter');
  assert.ok(!tpeHallBlocked(x,z+1.3),'queue centre');
  assert.ok(tpeHallBlocked(x+1.6,z+2),'belt rail');
 }
 for(const q of [tpePoints.checkin])
  assert.ok(insideRect(extraBounds.t2hall,q.x,q.z)&&!tpeHallBlocked(q.x,q.z));
});

test('glass entrance, transfer and departure checkpoint keep reachable reciprocal connections after widening',()=>{
 const hall='t2hall',b=extraBounds[hall],land=passageLanding(passagesFor('plaza').find(d=>d.to===hall),curb.doorX);
 assert.ok(insideRect(b,land.x,land.z));
 for(const to of ['tpe-mrt-a13',tpeCheckpoint]){
  const door=passagesFor(hall).find(d=>d.to===to);
  const p=door.axis==='z'?{x:door.center,z:land.z}:{x:land.x,z:door.center};
  let crossed=null;
  for(let i=0;i<400&&!crossed;i++){
   const from={...p};
   moveInRoom(p,{x:door.axis==='x'?door.dir:0,y:door.axis==='z'?door.dir:0},.032,b,4.35,n=>limitAtPassageWalls(hall,n),(x,z)=>entranceBlocked(hall,x,z)||tpeHallBlocked(x,z));
   crossed=passageCrossing(hall,from,p);
  }
  assert.equal(crossed?.to,to);
  const ret=passagesFor(to).find(d=>d.to===hall),l=passageLanding(ret,ret.center);
  assert.ok(insideRect(b,l.x,l.z)&&!tpeHallBlocked(l.x,l.z));
 }
});


test('the entry has a continuous low soffit, the main hall stays high, and the cutaway keeps players visible',()=>{
 const g=new T.Group();
 const box=(parent,_c,x,y,z,w,h,d)=>{const o=new T.Object3D();o.position.set(x,y,z);o.userData.dim=[w,h,d];parent.add(o);return o;};
 const art=buildAirportZone('t2hall',{g,scene:new T.Scene(),T,box,disc:box,sign:()=>new T.Object3D()});
 const roof=g.getObjectByName('T2 hall · low entry ceiling');
 const slats=roof.children.filter(n=>n.name.includes('longitudinal slat'));
 assert.equal(slats.length,11);
 assert.ok(slats.every(n=>n.position.z>tpeEntryCeiling.minZ&&n.position.y<3.2));
 const player={x:curb.doorX,y:0,z:3.1};
 const first=new T.PerspectiveCamera(),third=new T.OrthographicCamera();
 art.view(player,{x:curb.doorX,y:1.42,z:3.0},0,false,first);assert.equal(roof.visible,true);
 art.view(player,{x:curb.doorX,y:8.1,z:7.4},0,false,third);assert.equal(roof.visible,false);
 art.view({...player,z:-6.3},{x:curb.doorX,y:7.5,z:-8},0,false,third);assert.equal(roof.visible,false);
 assert.ok(tpeHallBlocked(tpeHallInfo.x,tpeHallInfo.z));
 assert.ok(!tpeHallBlocked(tpeHallInfo.point.x,tpeHallInfo.point.z));
 assert.equal(poiFor('t2hall').find(p=>p.id==='tpe-hall-info'),tpeHallInfo.point);
});
