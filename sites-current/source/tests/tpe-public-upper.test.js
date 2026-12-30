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
 assert.deepEqual(passagesFor('garden').map(d=>d.to).sort(),['atrium','gateWalk']);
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

test('3F upper gallery and 4F lower view are generated from the paired game space and do not create new traversable doors',async()=>{
 const {buildHallBelowVoid,buildUpperGalleryEcho,upperToLower,lowerToUpper,publicStack}=await import('../airports/taoyuan-public-stack.js');
 const {t2PublicEscalator}=await import('../airports/taoyuan-public-vertical.js');
 const {tpeHallLayout,hallBanks}=await import('../tpe-hall-layout.js');
 const {taoyuanT2PublicSpaces}=await import('../airports/taoyuan-public-upper.js');
 const {drawTpeTerminalLevel,projectTpePosition}=await import('../airports/taoyuan-floorplan.js');
 const space=taoyuanT2PublicSpaces[tpePublicDining];
 const aligned=upperToLower(t2PublicEscalator.upper.x,t2PublicEscalator.upper.z);assert.ok(Math.hypot(aligned.x-t2PublicEscalator.lower.x,aligned.z-t2PublicEscalator.lower.z)<1e-8);
 const v=space.solids.find(v=>v.id==='atrium-void');assert.ok(space.blocked(v.x,v.z));
 const shapes=[];const c=(color,x,y,z,w,h,d)=>{const n={x,y,z,w,h,d};shapes.push(n);return n;};
 buildUpperGalleryEcho(c,space,tpeHallLayout.bounds);assert.ok(shapes.some(s=>s.name==='4F gallery slab above 3F'&&s.y>3));
 const under=[];buildHallBelowVoid((...args)=>{const [color,x,y,z,w,h,d]=args,n={x,y,z,w,h,d};under.push(n);return n;},space,{...tpeHallLayout,banks:hallBanks});
 assert.ok(under.some(s=>s.name==='3F check-in bank below 4F'));
 assert.ok(under.every(s=>s.y+s.h/2<0&&s.x-s.w/2>=v.x-v.width/2-.001&&s.x+s.w/2<=v.x+v.width/2+.001));
 assert.ok(!passagesFor(tpePublicDining).some(d=>d.to==='atriumDeck'||d.to==='garden'));
 const doc={createElementNS(_,tag){return {tag,attrs:{},children:[],setAttribute(k,v){this.attrs[k]=v;},append(...kids){this.children.push(...kids)}};}};
 const floor=drawTpeTerminalLevel(doc,'T2','4F',{current:'atriumDeck',position:{x:0,z:-4}});
 const marker=floor.children.find(n=>n.attrs['data-player-marker']); const p=projectTpePosition('atriumDeck',{x:0,z:-4});
 assert.deepEqual({x:marker.attrs.cx,y:marker.attrs.cy},p);
 assert.ok(p.y<space.project(0,0).y,'deck appears above the public dining area');
});

test('4F transparent atrium railing preserves physical void collision and visible lower hall',async()=>{
 const THREE=await import('three');const {taoyuanPublicUpperRooms,taoyuanT2PublicSpaces}=await import('../airports/taoyuan-public-upper.js');
 const room=taoyuanPublicUpperRooms[tpePublicDining],g=new THREE.Group();
 const box=(parent,color,x,y,z,w,h,d)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color}));m.position.set(x,y,z);parent.add(m);return m;};
 const decor=room.decorate({id:tpePublicDining,g,box,disc:box,sign(){},T:THREE,own:x=>x});
 const roof=g.children.find(m=>m.name==='T2 4F gray triangular roof');
 assert.ok(roof&&roof.children.some(m=>Math.abs(m.rotation.z)>.2));
 assert.equal(roof.visible,false);
 decor.view(null,null,0,false,{isPerspectiveCamera:true});assert.equal(roof.visible,true);
 decor.view(null,null,0,false,{isPerspectiveCamera:false});assert.equal(roof.visible,false);
 const rails=g.children.filter(m=>m.name==='4F atrium transparent balustrade');assert.ok(rails.length>=4);
 assert.ok(rails.every(m=>m.material.transparent&&m.material.opacity<.3&&!m.material.depthWrite));
 assert.ok(taoyuanT2PublicSpaces[tpePublicDining].blocked(.1,-.6));
 assert.ok(g.children.some(m=>m.name==='3F check-in bank below 4F'));
});
