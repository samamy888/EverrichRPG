import * as T from 'three/webgpu';
import assert from 'node:assert/strict';
import test from 'node:test';
import {dressStarterIslandBackdrop,starterSky} from '../starter-island-backdrop.js';
import {starterIslandRoom as room,starterSpawn,starterDeparturePoint,starterTaskGuide} from '../starter-island.js';
const build=()=>{
 const g=new T.Group(),owned=new Set();
 const scenery=dressStarterIslandBackdrop({T,g,own:x=>(owned.add(x),x)});
 g.updateMatrixWorld(true);
 return {g,scenery,owned};
};


test('coastal terrain supports the playable rectangle and adds nothing across standing eye-level',()=>{
 const {scenery}=build();
 const [sea,banks,...props]=scenery.children;
 // Downward ground check across the entire playable rectangle, with shoreline around it.
 for(let x=room.bounds.minX;x<=room.bounds.maxX+.03;x+=.845)for(let z=room.bounds.minZ;z<=room.bounds.maxZ+.03;z+=.47){
  const hits=new T.Raycaster(new T.Vector3(x,1.29,z),new T.Vector3(0,-1,0)).intersectObjects([banks,...props]);
  assert.ok(hits.length>0&&hits[0].point.y>=-.14&&hits[0].point.y<0,JSON.stringify({x,z,hit:hits[0]?.point?.y}));
 }
 // Aiming at the tutorial sign or the boarding position cannot strike any scenery first.
 for(const target of [{...starterTaskGuide,y:1.12},{...starterDeparturePoint,y:.86}]){
  const eye=new T.Vector3(starterSpawn.x,1.29,starterSpawn.z);
  const dir=new T.Vector3(target.x,target.y,target.z).sub(eye);
  assert.equal(new T.Raycaster(eye,dir.clone().normalize(),0,dir.length()).intersectObjects(scenery.children).length,0);
 }
});
