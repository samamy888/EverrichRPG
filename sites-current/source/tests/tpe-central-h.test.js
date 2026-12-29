import test from 'node:test';
import assert from 'node:assert/strict';
import {centralBounds,centralRetailPoints,centralWingDoors,retailOffset,centralForestReturn,canonicalTpeZone} from '../airports/taoyuan-central-layout.js';
import {tpePoints} from '../airports/taoyuan-journey.js';
import {airportSession} from '../airports/registry.js';
import {airportMapJump,mapResumeDestination} from '../airport-map-jump.js';
import {extraBounds} from '../airport-world.js';
import {bounds,isBlocked} from '../route.js';
import {entranceBlocked} from '../passage-entrance.js';
import {escalatorBlocked} from '../escalators.js';
import {photoAtriumFurnishings} from '../atrium.js';
import {t2Islands,islandBounds} from '../t2-photo-architecture.js';
import {t2WingBlocked,t2WingSpace} from '../airports/taoyuan-t2-wing-space.js';
import {c5StreetBlocked} from '../airports/taoyuan-c5-street.js';
import {dArtBlocked} from '../airport-finish.js';
import {moveInRoom,insideRect} from '../engine/room-movement.js';
import {worldAt,passagesFor,passageLanding,passageCrossing,limitAtPassageWalls} from '../walk-passages.js';
import {shopDoorFor,shopDoorCrossing} from '../shop-doors.js';
import {baseShopView} from '../airports/kaohsiung-shop-camera.js';
import {tpe3fPosition} from '../airports/taoyuan-floorplan.js';

const blocked=(zone,x,z)=>entranceBlocked(zone,x,z)||isBlocked(zone,x,z)||t2WingBlocked(zone,x,z)||
 (zone==='atrium'&&(escalatorBlocked(x,z)||photoAtriumFurnishings.some(b=>insideRect(b,x,z))||insideRect(islandBounds(t2Islands.terminal),x-retailOffset,z)))||
 (zone==='dPier'&&dArtBlocked(x,z))||(zone==='gateWalk'&&c5StreetBlocked(x,z));
const region=id=>bounds[id]??extraBounds[id];
function walk(zone,p,goal){
 const b=region(zone),step=.12;
 const free=(x,z)=>insideRect(b,x,z)&&!blocked(zone,x,z);
 assert.ok(free(p.x,p.z),zone+' start '+JSON.stringify(p));
 const a={x:p.x,z:p.z},q=[[0,0]],prev=new Map([['0,0',null]]);let end;
 for(let i=0;i<q.length;i++){
  const [x,z]=q[i],pos={x:a.x+x*step,z:a.z+z*step};
  if(Math.hypot(pos.x-goal.x,pos.z-goal.z)<.16){end=[x,z];break;}
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const nx=x+dx,nz=z+dz,key=nx+','+nz;
   if(!prev.has(key)&&free(a.x+nx*step,a.z+nz*step)){prev.set(key,[x,z]);q.push([nx,nz]);}
  }
 }
 assert.ok(end,zone+' can reach '+JSON.stringify(goal));
 const points=[];while(end){points.push(end);end=prev.get(end.join(','));}points.reverse();
 for(const [x,z] of points.slice(1)){
  const to={x:a.x+x*step,z:a.z+z*step},from={...p};
  const dx=to.x-p.x,dz=to.z-p.z,d=Math.hypot(dx,dz);
  if(d>1e-8)moveInRoom(p,{x:dx/d,y:dz/d},d/4.35,b,4.35,n=>limitAtPassageWalls(zone,n),(x,z)=>blocked(zone,x,z));
  assert.ok(Math.hypot(p.x-to.x,p.z-to.z)<.001,zone+' walking is not blocked at '+JSON.stringify(to));
  assert.equal(passageCrossing(zone,from,p),null);
 }
 return p;
}
function cross(zone,p,edge){
 walk(zone,p,worldAt(edge,-.39));
 // Snap only within the approach, then cross by ordinary moveInRoom input.
 const at=worldAt(edge,-.22);walk(zone,p,at);
 let hit;
 for(let i=0;i<12&&!hit;i++){const a={...p};
  moveInRoom(p,{x:edge.axis==='x'?edge.dir:0,y:edge.axis==='z'?edge.dir:0},.035,region(zone),4.35,n=>limitAtPassageWalls(zone,n),(x,z)=>blocked(zone,x,z));
  hit=passageCrossing(zone,a,p);
 }
 assert.equal(hit,edge,'walk through '+zone+' → '+edge.to);
 return passageLanding(edge,edge.axis==='x'?p.z:p.x);
}
test('merged atrium allows uninterrupted walk from security to retail and both wing midpoints, and each returns to its matching side',()=>{
 const into=passagesFor('tpe-departure-checkpoint').find(p=>p.to==='atrium');
 const spawn=passageLanding(into,into.center);
 const shop=centralRetailPoints.find(p=>p.id==='shop'),door=shopDoorFor('atrium',shop);
 const pos=walk('atrium',{...spawn},{x:door.x,z:door.z+.45});
 const before={...pos};
 // Walk toward shop threshold, checking the same shared interaction predicate.
 for(let i=0;i<8&&pos.z>door.z-.13;i++)moveInRoom(pos,{x:0,y:-1},.025,centralBounds,4.35,null,(x,z)=>blocked('atrium',x,z));
 assert.equal(shopDoorCrossing('atrium',before,pos,centralRetailPoints),shop);
 assert.ok(!passagesFor('atrium').some(p=>p.to==='terminal'));
 for(const id of ['dPier','gateWalk']){
  const exit=passagesFor('atrium').find(p=>p.to===id),inner=passagesFor(id).find(p=>p.to==='atrium');
  assert.equal(exit.pair,inner.pair);assert.equal(inner.axis,'z');assert.ok(Math.abs(inner.center)<2);
  const at=cross('atrium',{...spawn},exit);
  assert.ok(!blocked(id,at.x,at.z));
  const far=id==='dPier'?{x:8.7,z:.25}:tpePoints.gate;
  walk(id,at,far);const returned=cross(id,at,inner);
  assert.ok(Math.sign(returned.x-(centralBounds.minX+centralBounds.maxX)/2)===centralWingDoors[id].dir);
  assert.ok(!blocked('atrium',returned.x,returned.z));
 }
});
test('legacy retail resumes in central room, C/D layout and camera agree, and forest returns beside relocated mirror',()=>{
 assert.equal(canonicalTpeZone('terminal'),'atrium');
 assert.deepEqual(airportSession.normalize({lastGameZone:'terminal',mapResumeZone:'terminal'}).lastGameZone,'atrium');
 assert.equal(mapResumeDestination('terminal','terminal'),'atrium');
 assert.equal(airportMapJump({from:'t2hall',to:'terminal'}).destination,'atrium');
 assert.equal(airportMapJump({from:'atrium',to:'terminal'}).allowed,false);
 assert.deepEqual(passagesFor('terminal'),[]);
 assert.ok(!passagesFor('gateWalk').some(p=>p.to==='dPier'));
 assert.ok(!passagesFor('dPier').some(p=>p.to==='gateWalk'));
 assert.deepEqual(passagesFor('forest')[0].landing,centralForestReturn);
 assert.ok(!blocked('atrium',centralForestReturn.x,centralForestReturn.z));
 for(const id of ['gateWalk','dPier']){
  const a=tpe3fPosition(id,{x:-5,z:0}),b=tpe3fPosition(id,{x:5,z:0});
  assert.equal(a.x,b.x);assert.ok(id==='dPier'?a.y>b.y:a.y<b.y);
  const delta=baseShopView(id).yaw-baseShopView('plaza').yaw;
  assert.ok(Math.abs(Math.abs(delta)-Math.PI/2)<1e-7);
 }
 assert.ok(tpe3fPosition('dPier',{x:0,z:0}).x<tpe3fPosition('atrium',{x:0,z:0}).x);
 assert.ok(tpe3fPosition('gateWalk',{x:0,z:0}).x>tpe3fPosition('atrium',{x:0,z:0}).x);
});
