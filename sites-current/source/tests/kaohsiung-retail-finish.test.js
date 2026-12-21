import test from 'node:test';
import assert from 'node:assert/strict';
import {facadeInSightline,finishFor} from '../airports/kaohsiung-retail-finish.js';
import {retailFor,retailBlocks} from '../airports/kaohsiung-retail.js';
test('cutaway only dims a foreground facade that screens the player',()=>{
 const plane={x:6,w:5,h:3.1,z:2};
 assert.equal(facadeInSightline({x:5.2,z:1.1},{x:12,y:12,z:16},plane),true);
 assert.equal(facadeInSightline({x:-6,z:1.1},{x:3,y:12,z:16},plane),false);
 assert.equal(facadeInSightline({x:6,z:3},{x:15,y:12,z:18},plane),false);
 assert.equal(facadeInSightline({x:6,z:-4},{x:15,y:12,z:18},plane),false);
});
test('all fifteen stores have a material profile and new displays leave a central entry',()=>{
 const profiles=new Set();
 for(const id of ['khh-lounge','khh-east']){
  const all=retailFor(id),blocks=retailBlocks(id);
  for(const s of all){
   const style=finishFor(s.kind);
   assert.ok(style&&style.height>=2.6&&style.height<=3);
   profiles.add(style);
   const z=s.z+s.dir*.51;
   assert.ok(blocks.every(b=>!(s.x>b.minX&&s.x<b.maxX&&z>b.minZ&&z<b.maxZ)),s.key);
  }
 }
 assert.equal(profiles.size,11);
});
