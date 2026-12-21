import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {dressExpeditionCabin,cabinCameraCutaway} from '../airports/expedition-cabin-art.js';

test('third person cuts away the wall facing the camera; first person restores the interior',()=>{
 const p={z:6.8};
 assert.deepEqual(cabinCameraCutaway(p,{x:0,y:5.18,z:9.6,isOrthographicCamera:true}),
  {canopy:false,west:true,east:true,aft:false,fore:true});
 assert.deepEqual(cabinCameraCutaway({z:-6.9},{x:0,y:5,z:-9.7,isOrthographicCamera:true}),
  {canopy:false,west:true,east:true,aft:true,fore:false});
 assert.deepEqual(cabinCameraCutaway(p,{x:4,y:5.3,z:6.8,isOrthographicCamera:true}),
  {canopy:false,west:true,east:false,aft:true,fore:true});
 assert.deepEqual(cabinCameraCutaway(p,{x:0,y:1.29,z:6.8,isOrthographicCamera:false}),
  {canopy:true,west:true,east:true,aft:true,fore:true});
});

test('cabin floor extends under both banks of seat rows and does not hide with the near bulkhead',()=>{
 const group=new T.Group();
 const add=(g,_c,x,y,z,w,h,d)=>{
  const m=new T.Mesh(new T.BoxGeometry(w,h,d));m.position.set(x,y,z);g.add(m);return m;
 };
 const view=dressExpeditionCabin({T,g:group,box:add,disc:add,sphere:add,sign:g=>{const o=new T.Object3D();g.add(o);return o;},own:x=>x,texture:()=>new T.Texture()});
 const floor=group.getObjectByName('SKYBLOOM · continuous cabin floor');
 const area=new T.Box3().setFromObject(floor);
 for(const x of [-2.8,2.8])for(const z of [-7.9,7.9])assert.ok(area.containsPoint(new T.Vector3(x,-.1,z)));
 view.view({z:6.8},{x:0,y:5.18,z:9.60},0,false,new T.OrthographicCamera());
 assert.equal(group.getObjectByName('SKYBLOOM · aft bulkhead').visible,false);
 assert.equal(group.getObjectByName('SKYBLOOM · forward bulkhead').visible,true);
 assert.equal(floor.parent.visible,true);
 view.view({z:6.8},{x:0,y:1.29,z:6.8},0,false,new T.PerspectiveCamera());
 assert.equal(group.getObjectByName('SKYBLOOM · ceiling + overhead bins').visible,true);
 assert.equal(group.getObjectByName('SKYBLOOM · aft bulkhead').visible,true);
});
