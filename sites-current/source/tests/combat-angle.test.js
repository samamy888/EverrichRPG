import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {attackTiming,slashArc,slashReach,slashVisual,slashTouches,combatAimYaw,newMagicBolt,advanceMagicBolt} from '../engine/combat-motion.js';
import {firstPersonFromFacing,firstPersonFacing,firstPersonPose} from '../engine/first-person-camera.js';
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const at=(p,a,r)=>({x:p.x+Math.sin(a)*r,z:p.z+Math.cos(a)*r,hp:1});
const midpoint=slashArc.start+slashArc.span/2, timing=attackTiming.slash.impact;
const localPoint=new T.Vector3(Math.cos(midpoint),Math.sin(midpoint),0);
const angle=(tilt,y)=>{const v=localPoint.clone().applyEuler(new T.Euler(tilt,y,0,'YXZ'));return Math.atan2(v.x,v.z);};
test('v88 sweep reproduced behind; repaired arc midpoint faces the strike at arbitrary headings',()=>{
 const old=angle(-1.24,Math.PI*.58-timing*5.9);
 assert.ok(Math.abs(wrap(old))>Math.PI*.73,'v88 midpoint should be in the rear half');
 for(const a of [0,Math.PI/2,-Math.PI/2,Math.PI,.37,-2.3]){
  const near={x:2.7,z:-3.8},range=slashReach(true),v=slashVisual(a,timing,range);
  assert.ok(Math.abs(wrap(angle(-Math.PI/2,v.yaw)-a))<1e-9);
  assert.equal(v.scale*slashArc.outer,range);
  assert.equal(slashTouches(near,at(near,a,.92*range),a,range),true);
  assert.equal(slashTouches(near,at(near,a+Math.PI/2,.8),a,range),false);
  assert.equal(slashTouches(near,at(near,a+Math.PI,.8),a,range),false);
  assert.equal(slashTouches(near,at(near,a,range+.05),a,range),false);
 }
});
test('third-person auto-aim and first-person aimed magic both launch and collide on their visual horizontal axes',()=>{
 const p={x:-1.5,y:0,z:1.2};
 for(const yaw of [0,Math.PI/2,-Math.PI/2,Math.PI,.37,-2.3]){
  const target=at(p,yaw,4);
  const third=combatAimYaw(p,target,yaw+Math.PI/2,8);
  assert.ok(Math.abs(wrap(third-yaw))<1e-8);
  const look=firstPersonFromFacing(yaw),pose=firstPersonPose(p,look);
  const first=combatAimYaw(p,at(p,yaw+Math.PI/2,3),0,8,firstPersonFacing(look));
  assert.ok(Math.abs(wrap(first-yaw))<1e-8);
  for(const a of [third,first]){
   const bolt=newMagicBolt(p,a);
   assert.ok(Math.abs(bolt.vx/11.4-(pose.target.x-pose.eye.x))<1e-8);
   assert.ok(Math.abs(bolt.vz/11.4-(pose.target.z-pose.eye.z))<1e-8);
   assert.equal(advanceMagicBolt(bolt,.58,target).hit,true);
   assert.equal(advanceMagicBolt(bolt,.58,at(p,yaw+Math.PI/2,4)).hit,false);
  }
 }
});
