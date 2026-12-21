import * as T from 'three/webgpu';
import assert from 'node:assert/strict';
import test from 'node:test';
import {renderAirportRoom} from '../engine/terminal-room.js';
import {moveInRoom} from '../engine/room-movement.js';
import {starterIslandId,starterIslandRoom as room,starterDeparturePoint as stop,starterShuttleBay as bay,starterTaskGuide as sign,atStarterStop} from '../starter-island.js';

test('the shuttle requires walking from spawn and has a clear route',()=>{
 assert.equal(starterIslandId,'starter-island');
 assert.equal(room.template,'terminal');assert.equal(room.bareFloor,true);
 assert.equal(room.points[0],stop);assert.equal(atStarterStop(room.spawn),false);
 const pos={...room.spawn},dx=stop.x-pos.x,dz=stop.z-pos.z,len=Math.hypot(dx,dz);
 const blocked=(x,z)=>room.blocks.some(b=>x>=b.minX&&x<=b.maxX&&z>=b.minZ&&z<=b.maxZ);
 let distance=0;
 for(let i=0;i<40&&!atStarterStop(pos);i++)distance+=moveInRoom(pos,{x:dx/len,y:dz/len},.05,room.bounds,4.35,null,blocked);
 assert.ok(distance>.8);assert.equal(atStarterStop(pos),true);
 for(let i=0;i<=8;i++){
  const x=room.spawn.x+(stop.x-room.spawn.x)*i/8,z=room.spawn.z+(stop.z-room.spawn.z)*i/8;
  assert.ok(x>room.bounds.minX&&x<room.bounds.maxX&&z>room.bounds.minZ&&z<room.bounds.maxZ);
  assert.ok(!room.blocks.some(b=>x>=b.minX&&x<=b.maxX&&z>=b.minZ&&z<=b.maxZ));
 }
 assert.ok(room.blocks.some(b=>bay.x>=b.minX&&bay.x<=b.maxX&&bay.z>=b.minZ&&bay.z<=b.maxZ));
 assert.ok(Math.hypot(sign.x-stop.x,sign.z-stop.z)>sign.radius+stop.radius);
 const between={x:sign.x,z:sign.z};const sx=stop.x-between.x,sz=stop.z-between.z,d=Math.hypot(sx,sz);
 for(let i=0;i<30&&!atStarterStop(between);i++)moveInRoom(between,{x:sx/d,y:sz/d},.05,room.bounds,4.35,null,blocked);
 assert.ok(atStarterStop(between));
});
test('the outdoor kit assembles its named shuttle and island station',()=>{
 const g=new T.Group(), labels=[], decals=[];
 const mesh=(root,c,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);root.add(m);return m;};
 const scene=new T.Scene();scene.add(g);
 const art=renderAirportRoom({id:starterIslandId,room,scene,T,g,box:mesh,disc:mesh,sphere:mesh,sign:(root,label,x,y,z)=>{labels.push(label);const decal={root,label,x,y,z,rotation:{}};decals.push(decal);return decal;}});
 const shuttle=g.getObjectByName('Starter Island · EVERRICH Coach');
 assert.ok(g.children.includes(shuttle));assert.deepEqual(shuttle.position.toArray(),[bay.x,0,bay.z]);
 assert.equal(shuttle.name,'Starter Island · EVERRICH Coach');
 const brand=decals.filter(d=>d.label==='everrich 昇恆昌');
 assert.equal(brand.length,2);
 assert.ok(brand.every(d=>d.root===shuttle));
 assert.deepEqual(brand.map(d=>d.rotation.y),[Math.PI,0]);
 assert.ok(brand[0].z<0&&brand[1].z>0);
 const bands=shuttle.children.filter(m=>m.name==='Coach · black horizontal livery');
 assert.equal(bands.length,2);
 assert.ok(bands.every(m=>m.material.color.getHex()===0x000000));
 assert.ok(brand.every((d,i)=>Math.abs(d.z)>Math.abs(bands[i].position.z)));
 assert.equal(shuttle.children.filter(m=>m.name==='Coach · tyre').length,6);
 const body=shuttle.children.find(m=>m.name.includes('wheel wells'));
 assert.equal(body.geometry.type,'ExtrudeGeometry');
 let disposed=false;body.geometry.addEventListener('dispose',()=>{disposed=true;});
 art.dispose();assert.ok(disposed);
 assert.ok(shuttle.children.length>=16&&labels.some(s=>s.includes('接駁站')));

});


test('island reload resumes at a safe quest checkpoint without erasing progress',async()=>{
 const {starterResumeSpawn,starterSpawn}=await import('../starter-island.js');
 assert.equal(starterResumeSpawn(31),starterSpawn);
 const waiting=starterResumeSpawn(63),reported=starterResumeSpawn(127);
 assert.ok(Math.hypot(waiting.x-sign.x,waiting.z-sign.z)<sign.radius);
 assert.equal(atStarterStop(waiting),false);
 assert.equal(atStarterStop(reported),true);
 for(const {x,z} of [waiting,reported])assert.ok(!room.blocks.some(b=>x>=b.minX&&x<=b.maxX&&z>=b.minZ&&z<=b.maxZ));
});

test('opening eye view frames both landmarks on desktop and portrait with a clear walkway',async()=>{
 const {starterIntroLook,starterEyeFov}=await import('../starter-island.js');
 const {PerspectiveCamera,Vector3}=await import('three');
 const {firstPersonPose}=await import('../engine/first-person-camera.js');
 const spawn=room.spawn;
 for(const aspect of [16/9,390/844]){
  const camera=new PerspectiveCamera(starterEyeFov(aspect),aspect,.045,110);
  const {eye,target}=firstPersonPose({...spawn,y:0},starterIntroLook(spawn));
  camera.position.set(eye.x,eye.y,eye.z);camera.lookAt(target.x,target.y,target.z);camera.updateMatrixWorld();
  const points=[new Vector3(sign.x,1.12,sign.z),new Vector3(bay.x,.89,bay.z)];
  const [left,right]=points.map(point=>point.clone().project(camera));
  assert.ok(left.x<0&&right.x>0);
  for(const v of [left,right])assert.ok(Math.abs(v.x)<.9&&Math.abs(v.y)<.65);
 }
 assert.equal(starterEyeFov(16/9),68);
 assert.ok(starterEyeFov(.46)<=94);
});


test('boarding animation uses the same wordmark and a coach-length three-axle silhouette',async()=>{
 const {renderStarterShuttle}=await import('../starter-shuttle.js');
 const {shuttleWordmark}=await import('../shuttle-logo.js');
 const stub={createElement:()=>({append(){},setAttribute(){}})};
 const {panel}=renderStarterShuttle(stub);
 assert.equal(shuttleWordmark,'everrich 昇恆昌');
 assert.match(panel.innerHTML,/<title>everrich 昇恆昌<\/title><image[^>]*data:image\/png;base64,/);
 assert.match(panel.innerHTML,/<rect x="16" y="83"[^>]+fill="#000000"/);
 assert.equal((panel.innerHTML.match(/cy="108" r="8"/g)||[]).length,3);
});

test('returning home swaps the bus and driver for one taxi and the butler, while visits use the home scene',async()=>{
 const {starterIslandRoomFor,starterIslandNpcMode,starterTaxiBay}=await import('../starter-island.js');
 const cases=[
  {home:false,guest:false,butler:false,npc:'driver'},
  {home:true,guest:false,butler:true,npc:'butler'},
  {home:false,guest:true,butler:false,npc:'butler'},
 ];
 const mesh=(root,c,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);root.add(m);return m;};
 for(const {home,guest,butler,npc} of cases){
  const scene=new T.Scene(),g=new T.Group(),labels=[];
  scene.add(g);
  const room=starterIslandRoomFor(home,guest);
  const art=renderAirportRoom({id:starterIslandId,room,scene,T,g,box:mesh,disc:mesh,sphere:mesh,sign:(_g,label)=>{labels.push(label);return {rotation:{}};}});
  const coach=g.getObjectByName('Starter Island · EVERRICH Coach'),cab=g.getObjectByName('Starter Island · Taxi');
  assert.equal(Boolean(coach),!home&&!guest);assert.equal(Boolean(cab),home||guest);
  assert.equal(starterIslandNpcMode(home,guest,butler),npc);
  if(cab){assert.equal(cab.position.x,starterTaxiBay.x);assert.equal(cab.position.z,starterTaxiBay.z);assert.ok(!labels.includes('機場接駁'));}
  art.dispose();
 }
});
