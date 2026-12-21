import test from 'node:test';
import assert from 'node:assert/strict';
import {defineTerminalSpace,drawSpatialSolids,svgSpaceRect} from '../engine/terminal-space.js';
import {worldAt,passageCrossing} from '../engine/passages.js';

test('one room definition drives solid geometry, collision, map position and doors',()=>{
 const s=defineTerminalSpace({id:'hall',floor:'3F',bounds:{minX:-10,maxX:10,minZ:-8,maxZ:8},map:{originX:20,originY:30,width:100,height:80},
  solids:[{id:'counter',x:1,z:1,width:2,depth:2,height:1}],fixtures:[{id:'task',x:1,z:3}],
  portals:[{id:'north',to:'wing',edge:-7.85,dir:-1,axis:'z',center:1,kind:'door'}]});
 const calls=[];drawSpatialSolids(s,{g:{},box:(...a)=>(calls.push(a),{})});
 assert.deepEqual(calls[0].slice(2),[1,.5,1,2,1,2]);
 assert.equal(s.blocked(1,1),true); assert.equal(s.blocked(s.fixture('task').x,s.fixture('task').z),false);
 assert.deepEqual(svgSpaceRect(s,s.solids[0]),{x:70,y:70,width:10,height:10});
 const p=s.portals[0];
 assert.equal(passageCrossing(s.portals,worldAt(p,-.2),worldAt(p,.04)),p);
 assert.ok(s.projectPortal(p).y<s.project(0,0).y);
 assert.ok(Object.isFrozen(s.solids[0]));
});
