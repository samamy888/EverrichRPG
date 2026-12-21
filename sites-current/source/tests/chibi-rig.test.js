import test from 'node:test';
import assert from 'node:assert/strict';
import {CHIBI,npcHeightScale,newWalkCycle,updateWalkCycle} from '../chibi-rig.js';
test('NPC uses the player silhouette with only slight height variety',()=>{
 assert.equal(CHIBI.head.size[0]/CHIBI.torso.size[0],.56/.69);
 for(let i=0;i<100;i++)assert.ok(Math.abs(npcHeightScale(i)-1)<.031);
});
test('footsteps track real walk distance and settle to neutral when standing',()=>{
 const g=newWalkCycle(); assert.equal(updateWalkCycle(g,0,.1).leg,0);
 let bob=0,steps=new Set();
 for(let i=0;i<18;i++){updateWalkCycle(g,.12,.03);steps.add(Math.sign(g.leg));bob=Math.max(bob,g.bob);}
 assert.ok(steps.has(-1)&&steps.has(1)&&bob>.02);
 const phase=g.phase;
 for(let i=0;i<18;i++)updateWalkCycle(g,0,.03);
 assert.equal(g.phase,phase);
 assert.equal(g.amount,0);
 assert.ok(g.leg===0&&g.bob===0);
 assert.equal(updateWalkCycle(newWalkCycle(),.2,.05,true).bob,0);
});
