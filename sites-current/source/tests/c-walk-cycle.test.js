import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three/webgpu';
import {C_WALK_STRIDE,newWalkCycle,updateWalkCycle} from '../chibi-rig.js';
import {cameraInput,moveInRoom} from '../engine/room-movement.js';

const box={minX:-50,maxX:50,minZ:-50,maxZ:50};
const dt=1/60;

test('soft analog input and reduced motion retain steps without exaggerated bounce',()=>{
 const pos={x:0,z:0},dir=cameraInput(.30,0,new T.Vector2()), g=newWalkCycle();
 for(let i=0;i<120;i++)updateWalkCycle(g,moveInRoom(pos,dir,dt,box,4.35,null,()=>false),dt,true,C_WALK_STRIDE);
 assert.ok(g.amount>.60 && g.amount<.65);
 assert.equal(g.bob,0);
 assert.equal(g.motion,.55);
});
