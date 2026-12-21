import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cameraRelativeInput} from '../airports/kaohsiung-shop-camera.js';
import {firstPersonFromFacing,turnFirstPerson,firstPersonPose} from '../engine/first-person-camera.js';
test('eye direction matches arrival facing and walking forward at cardinal headings',()=>{
 for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2]){
  const look=firstPersonFromFacing(a),{eye,target}=firstPersonPose({x:4,y:-2.6,z:-9},look);
  const delta=cameraRelativeInput(0,-1,look.yaw);
  assert.ok(Math.abs(delta.x-(target.x-eye.x))<1e-8);
  assert.ok(Math.abs(delta.z-(target.z-eye.z))<1e-8);
  assert.ok(Math.abs(Math.sin(a)-delta.x)<1e-8);
  assert.ok(Math.abs(Math.cos(a)-delta.z)<1e-8);
  assert.equal(eye.y,-2.6+1.29);
 }
});
test('portrait / desk camera uses bounded turns',()=>{
 let look=firstPersonFromFacing(0);
 for(let i=0;i<100;i++)look=turnFirstPerson(look,1,1,.05);
 assert.equal(look.pitch,-.83);assert.ok(Math.abs(look.yaw)<=Math.PI);
 const js=readFileSync(new URL('../game.js',import.meta.url),'utf8');
 assert.match(js,/aria-keyshortcuts','P'/);
 assert.match(js,/k==='p'.*togglePerspective/);
 assert.match(js,/eyeCamera\.aspect=aspect/);
 assert.match(js,/player\.visible=!eyes/);
 assert.match(js,/r\.render\(scene,renderCamera\(\)\)/);
});

test('first-person movement is already in room coordinates and never takes the third-person wing rotation',()=>{
 const js=readFileSync(new URL('../game.js',import.meta.url),'utf8');
 assert.match(js,/const stock=!eyeActive\(\)&&shopCamera\.mode==='walk'/);
 assert.match(js,/if\(uWings\.includes\(mode\)\)\{\s*if\(stock\)\{const local=wingLocalVector/);
 assert.match(js,/eyeHomeFacing=player\.rotation\.y;eyeLook=firstPersonFromFacing\(eyeHomeFacing\)/);
});

test('first-person look input turns toward the same side as the stick and keys',()=>{
 const player={x:0,y:0,z:0};
 for(const heading of [0,.7,Math.PI/2,Math.PI,-1.2]){
  const look=firstPersonFromFacing(heading);
  const {target}=firstPersonPose(player,look);
  const screenRight={x:-target.z,z:target.x};
  for(const sign of [-1,1]){
   const pose=firstPersonPose(player,turnFirstPerson(look,sign,0,.05));
   const side=pose.target.x*screenRight.x+pose.target.z*screenRight.z;
   assert.ok(sign*side>0,'turn should follow the input side at heading '+heading);
   const vertical=firstPersonPose(player,turnFirstPerson(look,0,sign,.05));
   assert.ok(sign*(vertical.target.y-vertical.eye.y)<0,'downward input looks down; upward input looks up');
  }
 }
});
