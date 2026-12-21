import test from 'node:test';
import assert from 'node:assert/strict';
import {beautyAisle,beautyBlocked,beautyCounters,beautyTryPoint} from '../beauty-walk.js';
import {hudAction} from '../hud-actions.js';
import {isBlocked,bounds} from '../route.js';
import {passagesFor,worldAt} from '../walk-passages.js';
test('beauty fixtures block their footprints, not the continuing aisle and doors',()=>{
 for(const {x,z} of beautyCounters)assert.ok(beautyBlocked(x,z));
 for(let x=bounds.gateWalk.minX+.02;x<bounds.gateWalk.maxX;x+=.09){
  for(const z of [-.74,.25,1.24])assert.equal(beautyBlocked(x,z),false);
 }
 for(const door of passagesFor('gateWalk')){
  for(const offset of [-.75,-.25,0]){
   const {x,z}=worldAt(door,offset);
   assert.equal(beautyBlocked(x,z),false);
  }
 }
});
test('beauty interaction stands in the open without overlapping old lounge or cinema',()=>{
 const {x,z}=beautyTryPoint;
 assert.ok(x>beautyAisle.minX&&x<beautyAisle.maxX&&z>beautyAisle.minZ&&z<beautyAisle.maxZ);
 assert.ok(!beautyBlocked(x,z)&&!isBlocked('gateWalk',x,z));
 assert.equal(hudAction(beautyTryPoint),'看美妝');
 for(const [x,z] of [[-4.7,-2.33],[7.95,-2.18]])assert.ok(!beautyBlocked(x,z));
});
