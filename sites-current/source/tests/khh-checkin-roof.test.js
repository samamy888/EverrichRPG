import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {dressKhhCheckinRoof} from '../airports/kaohsiung-checkin-roof.js';
import {createKaohsiungAirport} from '../airports/kaohsiung.js';
test('3F high roof stays above the public room and cuts away as one object',()=>{
 const g=new T.Group();
 const box=(parent,color,x,y,z,w,h,d)=>{
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color}));
  m.position.set(x,y,z);parent.add(m);return m;
 };
 const roof=dressKhhCheckinRoof({T,g,box});
 const group=g.children[0];
 assert.ok(group.children.length>=40);
 assert.ok(new T.Box3().setFromObject(group).min.y>5);
 roof.view({}, {y:1.7}); assert.equal(group.visible,true);
 roof.view({}, {y:8.7}); assert.equal(group.visible,false);
 roof.view({}, {y:2.7}); assert.equal(group.visible,true);
 const airport=createKaohsiungAirport();
 assert.equal(airport.doors['khh-checkin'].length,4);
});

import {passageCrossing,passageLanding,limitAtPassageWalls,worldAt} from '../engine/passages.js';
import {thirdPersonFrame,thirdPersonHalfHeight} from '../engine/third-person-camera.js';
import {baseShopView} from '../airports/kaohsiung-shop-camera.js';

test('grand 3F hall grows in all axes while all four doorways still cross and return',()=>{
 const a=createKaohsiungAirport(), id='khh-checkin', room=a.rooms[id];
 const {minX,maxX,minZ,maxZ}=room.bounds;
 assert.ok((maxX-minX)/26>=1.65);
 assert.ok((maxZ-minZ)/11.4>=1.65);
 assert.ok(room.style.clearHeight/5.84>=1.2);
 const clear=({x,z})=>x>minX&&x<maxX&&z>minZ&&z<maxZ&&
   !room.blocks.some(b=>x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ);
 const routes=a.doors[id];
 assert.deepEqual(routes.filter(p=>p.to==='khh-departure').map(p=>p.pair),['left','right']);
 for(const p of routes){
  const backs=a.doors[p.to], back=backs.find(q=>q.to===id&&q.pair===p.pair);
  for(const offset of [-p.width+.10,0,p.width-.10]){
   const inside=worldAt(p,-.6,offset), outside=worldAt(p,.12,offset);
   assert.ok(clear(inside),p.to+' approach');
   assert.equal(passageCrossing(routes,inside,outside),p);
   const land=passageLanding(p,p.center+offset,backs);
   const dest=a.rooms[p.to].bounds;
   assert.ok(land.x>dest.minX&&land.x<dest.maxX&&land.z>dest.minZ&&land.z<dest.maxZ,p.to+' landing');
   assert.ok(clear(passageLanding(back,back.center+offset,routes)),p.to+' return landing');
  }
  const wrong=worldAt(p,.12,p.width+.15);
  assert.notDeepEqual(limitAtPassageWalls(routes,wrong),wrong);
 }
});
test('default 3F camera follows the player at all four hall corners',()=>{
 const mode='khh-checkin',a=createKaohsiungAirport(),{minX,maxX,minZ,maxZ}=a.rooms[mode].bounds;
 for(const aspect of [.48,1.78]){
  const half=thirdPersonHalfHeight(aspect,{mode}),camera=new T.OrthographicCamera(-half*aspect,half*aspect,half,-half,.1,100);
  for(const x of [minX+1,maxX-1])for(const z of [minZ+1,maxZ-1]){
   const {eye,target,zoom}=thirdPersonFrame({mode,position:{x,z},renderY:0,shopCamera:baseShopView(mode),aspect});
   camera.zoom=zoom;camera.updateProjectionMatrix();
   camera.position.set(eye.x,eye.y,eye.z);
   camera.lookAt(target.x,target.y,target.z);camera.updateMatrixWorld();
   const p=new T.Vector3(x,.95,z).project(camera);
   assert.ok(Math.abs(p.x)<.15&&Math.abs(p.y)<.22);
  }
 }
});
