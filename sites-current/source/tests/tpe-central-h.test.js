import {longWing,wingExtensions,wingTransferPairs,extensionBlocked,extensionPoints,extensionBelts,rideExtension,buildLongWing,updateLongWing,disposeLongWing} from '../airports/taoyuan-long-wings.js';
import {drawTpeDualPlan,dualWingPosition} from '../airports/taoyuan-dual-plan.js';
import {aBounds,aBlocked} from '../a-layout.js';
import {bBounds,bRailBlocks} from '../b-concourse.js';
import {t1Control,t1ControlSpace} from '../airports/taoyuan-t1-control-space.js';
import {wardrobeStock,buyWardrobe} from '../paper-doll.js';
import * as THREE from 'three';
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

const blocked=(zone,x,z)=>extensionBlocked(zone,x,z)||(zone==='t1a'&&aBlocked(x,z))||(zone==='t1gates'&&bRailBlocks(x,z))||(zone===t1Control&&t1ControlSpace.blocked(x,z))||entranceBlocked(zone,x,z)||isBlocked(zone,x,z)||t2WingBlocked(zone,x,z)||
 (zone==='atrium'&&(escalatorBlocked(x,z)||photoAtriumFurnishings.some(b=>insideRect(b,x,z))||insideRect(islandBounds(t2Islands.terminal),x-retailOffset,z)))||
 (zone==='dPier'&&dArtBlocked(x,z))||(zone==='gateWalk'&&c5StreetBlocked(x,z));
const region=id=>id==='t1a'?aBounds:id==='t1gates'?bBounds:bounds[id]??extraBounds[id];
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

const edge=(from,to)=>passagesFor(from).find(p=>p.to===to);
test('both complete wing loops use real movement and reciprocal endpoints throughout the dual H',()=>{
 for(const [a,b] of wingTransferPairs){
  // Begin at the destination of the actual central doorway and walk the
  // additional corridor metres, not a map jump.
  const center=passageLanding(edge('atrium',a),edge('atrium',a).center);
  const into=edge(a,b),back=edge(b,a);
  assert.ok(into&&back&&into.pair===back.pair);
  const start={...center},entered=cross(a,start,into);
  assert.ok(Math.abs(start.x-center.x)>15,'walked the extended T2 wing');
  assert.ok(!blocked(b,entered.x,entered.z));
  const toCenter=edge(b,t1Control),land=cross(b,entered,toCenter);
  assert.ok(!blocked(t1Control,land.x,land.z));
  const wingReturn=cross(t1Control,land,edge(t1Control,b));
  const returnToT2=cross(b,wingReturn,back);
  assert.ok(!blocked(a,returnToT2.x,returnToT2.z));
  const arrived=cross(a,returnToT2,edge(a,'atrium'));
  assert.ok(!blocked('atrium',arrived.x,arrived.z));
 }
});
test('game walk transfers respect independent formal progress and debug opens both sides',()=>{
 for(const [a,b] of wingTransferPairs)for(const [from,to] of [[a,b],[b,a]]){
  const route=(mode,tpeJourney,tpeT1Departure)=>airportSession.route({from,to,mode,via:'walk',state:{tpeJourney,tpeT1Departure}});
  assert.equal(route('debug','new','new').destination,to);
  const locked=route('formal',from===a?'cleared':'new',from===b?'cleared':'new');
  assert.equal(locked.allowed,false);assert.equal(locked.destination,from);
  assert.equal(route('formal','cleared','cleared').destination,to);
 }
});
test('extended geometry, shop thresholds, movement belts and dual-map markers all use identical local ranges',()=>{
 const doc={createElementNS(_,tag){return {tag,attrs:{},children:[],append(...n){this.children.push(...n)},setAttribute(k,v){this.attrs[k]=v}}}};
 const all=(n,p)=>[...(p(n)?[n]:[]),...n.children.flatMap(c=>all(c,p))];
 const svg=drawTpeDualPlan(doc,{current:'dPier',position:{x:0,z:.25}});
 assert.deepEqual(all(svg,n=>n.attrs['data-cross-terminal']).map(n=>n.attrs['data-cross-terminal']),['game-wing-da','game-wing-cb']);
 assert.equal(all(svg,n=>n.attrs['data-player-marker']).length,1);
 for(const [a,b] of wingTransferPairs){
  const p=dualWingPosition(a,worldAt(edge(a,b))),q=dualWingPosition(b,worldAt(edge(b,a)));
  assert.ok(p.y<q.y&&q.y-p.y<45);assert.ok(Math.abs(p.x-q.x)<40);
 }
 for(const [id,w] of Object.entries(longWing)){
  const dim=region(id);assert.equal(dim.minX,w.range[0]);assert.equal(dim.maxX,w.range[1]);
  const group=new THREE.Group(),cache=new Map();
  const make=(g,c,x,y,z,a,b,d)=>{let m=cache.get(c);if(!m){m=new THREE.MeshBasicMaterial({color:c});cache.set(c,m)}
   const mesh=new THREE.Mesh(new THREE.BoxGeometry(a,b,d),m);mesh.position.set(x,y,z);g.add(mesh);return mesh;};
  const chunks=buildLongWing(id,{T:THREE,g:group,box:make,sign:()=>new THREE.Group()});
  assert.ok(chunks.length>=3);
  for(const p of chunks){
   const floors=p.group.children.filter(x=>x.userData.staticAirportFloor);
   assert.ok(floors.length>0);assert.ok(floors.every(f=>f.position.x>=p.minX&&f.position.x<=p.maxX));
   assert.ok(p.group.children.some(x=>x.userData.worldSeat)||p.seats.length===0);
  }
  updateLongWing(chunks,w.range[0]);assert.ok(chunks[0].group.visible);
  const overheads=[...chunks.flatMap(p=>p.overhead?[p.overhead]:[]),...chunks.referenceRoofs.map(p=>p.roof)];
  assert.ok(overheads.length>0,id);assert.ok(overheads.every(r=>!r.visible));
  const sample=chunks.referenceRoofs[0]??chunks.find(p=>p.overhead);
  updateLongWing(chunks,(sample.minX+sample.maxX)/2,true);
  assert.ok(overheads.some(r=>r.visible));updateLongWing(chunks,0,false);
  assert.ok(overheads.every(r=>!r.visible));
  updateLongWing(chunks,w.range[1]);assert.ok(chunks.some(p=>!p.group.visible));
  for(const p of extensionPoints(id)){
   assert.ok(wardrobeStock(p.shop.key).length>0);
   const d=p.shop.door,from={x:d.x,z:d.z+.24},to={x:d.x,z:d.z-.24};
   assert.ok(!blocked(id,from.x,from.z)&&!blocked(id,to.x,to.z));
   assert.equal(shopDoorCrossing(id,from,to,[p]),p);
  }
  for(const b of extensionBelts(id)){
   const p={x:(b.minX+b.maxX)/2,z:(b.minZ+b.maxZ)/2};
   assert.ok(!blocked(id,p.x,p.z));assert.equal(Math.sign(rideExtension(id,p,.2)-p.x),b.dir);
  }
  disposeLongWing(chunks);
 }
});

test('each extended gate wing has distinct original art and reachable exhibit interaction',async()=>{
 const {wingProfiles,extensionPublicPoints}=await import('../airports/taoyuan-long-wings.js');
 const {hudAction}=await import('../hud-actions.js');
 const {nearbyFixture}=await import('../engine/npc-interaction.js');
 const {buildSeatFixtures}=await import('../engine/seat-interaction.js');
 assert.equal(new Set(Object.values(wingProfiles).map(p=>p.seat)).size,4);
 for(const id of Object.keys(longWing)){
  const group=new THREE.Group(),cache=new Map();
  const box=(g,color,x,y,z,w,h,d)=>{let m=cache.get(color);if(!m){m=new THREE.MeshBasicMaterial({color});cache.set(color,m);}const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);g.add(mesh);return mesh;};
  const chunks=buildLongWing(id,{T:THREE,g:group,box,sign:()=>new THREE.Group()});
  const points=extensionPublicPoints(id);assert.ok(points.length>0,id);
  for(const point of points){
   assert.ok(insideRect(region(id),point.x,point.z)&&!blocked(id,point.x,point.z),point.fixtureId);
   assert.equal(hudAction(point),'查看導覽');assert.equal(nearbyFixture(points,point,(x,z)=>blocked(id,x,z)),point);
   const piece=chunks.find(p=>p.exhibit?.point.fixtureId===point.fixtureId),foot=piece.group.children.find(m=>m.name==='Wing exhibit footprint');
   assert.ok(foot&&extensionBlocked(id,foot.position.x,foot.position.z),point.fixtureId);
  }
  const seats=buildSeatFixtures(THREE,group,region(id),(x,z)=>blocked(id,x,z));
  assert.ok(seats.length>0,id);
  assert.ok(seats.every(s=>s.approaches.length&&extensionBlocked(id,s.seat.x,s.seat.z)));
  assert.ok(chunks.every(p=>p.group.name.includes(wingProfiles[id].display)));
  disposeLongWing(chunks);
 }
});
