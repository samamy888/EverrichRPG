import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {buildAirportZone,extraBounds} from '../airport-world.js';
import {tpeHallBlocked} from '../tpe-hall-layout.js';
import {t1HallBlocked} from '../airports/taoyuan-t1-hall.js';
import {moveInRoom} from '../engine/room-movement.js';
const build=id=>{
 const g=new T.Group(),scene=new T.Scene();
 const box=(parent,color,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color}));m.position.set(x,y,z);parent.add(m);return m;};
 const art=buildAirportZone(id,{g,scene,T,box,disc:box,sign:(p,_t,x,y,z,w)=>box(p,0xffffff,x,y,z,w,.3,.03)});
 g.updateMatrixWorld(true);
 return {g,art,roof:g.children.find(x=>x.userData.checkinOverhead),roofs:g.children.filter(x=>x.userData.checkinOverhead)};
};
const routes={
 t1hall:{blocked:t1HallBlocked,paths:[[{x:-16,z:8.05},{x:16,z:8.05}],[{x:-16,z:-6.1},{x:16,z:-6.1}],[{x:0,z:8.05},{x:0,z:-6.1}]]},
 t2hall:{blocked:tpeHallBlocked,paths:[[{x:-16,z:3.1},{x:16,z:3.1}],[{x:-16,z:0},{x:16,z:0}],[{x:1.5,z:4.8},{x:1.5,z:-10.5}]]}
};
for(const [id,{blocked,paths}] of Object.entries(routes)){
 test(id+' walking, orbit and first-person switch keep a stable architectural cutaway',()=>{
  const {g,art,roof,roofs}=build(id);
  assert.ok(roof?.children.length>0);
  const names=id==='t1hall'?['T1 · folded white roof louvre','T1 · inclined white pier','T1 · blue check-in number cube']:['T2 · high ceiling panel','T2 · blue skylight inset','T2 · suspended counter island number'];
  for(const name of names)assert.ok(g.getObjectByName(name),name);
  const suspended=id==='t1hall'?'T1 · blue check-in number cube':'T2 · suspended counter island number';
  const cubes=g.children.filter(m=>m.name===suspended);
  assert.equal(cubes.length,id==='t1hall'?6:4);
  for(const c of cubes)assert.ok(new T.Box3().setFromObject(c).min.y>2.5);
  assert.ok(roofs.every(r=>r.visible===false));
  const camera=new T.OrthographicCamera(-10,10,7,-7,.1,100),eyes=new T.PerspectiveCamera(68,1,.1,100);
  const fixtures=g.children.filter(x=>!roofs.includes(x));
  const visibility=fixtures.map(x=>x.visible);
  let steps=0;
  for(const [from,dest] of paths){
   const pos={...from},dx=dest.x-from.x,dz=dest.z-from.z,len=Math.hypot(dx,dz);
   const vec={x:dx/len,y:dz/len};
   for(let i=0;i<Math.ceil(len/(4.35*.025));i++){
    moveInRoom(pos,vec,.025,extraBounds[id],4.35,null,blocked);
    for(const [x,y,z] of [[9,13,15.59],[-9,7,-15.59],[0,17,18]]){
     camera.position.set(pos.x+x,y,pos.z+z);
     art.view({...pos,y:0},camera.position,.025,false,camera);
     assert.ok(roofs.every(r=>r.visible===false));
     assert.deepEqual(fixtures.map(x=>x.visible),visibility);
    }
    steps++;
   }
   assert.ok(Math.hypot(pos.x-dest.x,pos.z-dest.z)<.2,JSON.stringify({id,pos,dest}));
   eyes.position.set(pos.x,1.29,pos.z);
   art.view({...pos,y:0},eyes.position,0,false,eyes);
   assert.ok(roofs.every(r=>r.visible===true));
   art.view({...pos,y:0},camera.position,0,false,camera);
   assert.ok(roofs.every(r=>r.visible===false));
  }
  assert.ok(steps>500);
 });
}
