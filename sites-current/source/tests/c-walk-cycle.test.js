import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three/webgpu';
import {cLookIds,makeCFigurine} from '../c-figurine.js';
import {setCToonPlayer} from '../c-toon.js';
import {C_WALK_STRIDE,newWalkCycle,updateWalkCycle} from '../chibi-rig.js';
import {cameraInput,moveInRoom} from '../engine/room-movement.js';

const box={minX:-50,maxX:50,minZ:-50,maxZ:50};
const dt=1/60,step=(g,d)=>updateWalkCycle(g,d,dt,false,C_WALK_STRIDE);
const soleBox=leg=>{leg.updateWorldMatrix(true,true);return new T.Box3().setFromObject(leg.getObjectByName('Rounded rubber outsole'),true);};

test('all eight shaded models alternate planted and lifted shoes while moving and settle after stopping',()=>{
 for(const id of cLookIds){
  const m=makeCFigurine(T,id), g=newWalkCycle(), [left,right]=m.legs;
  setCToonPlayer(m.root);
  m.pose(g);
  const idle=[soleBox(left).min.y,soleBox(right).min.y];
  const pos={x:0,z:0},dir=cameraInput(0,-1,new T.Vector2());
  let liftL=0,liftR=0,forward=0,back=0;
  for(let i=0;i<60;i++){
   step(g,moveInRoom(pos,dir,dt,box,4.35,null,()=>false));
   m.pose(g);
   const l=soleBox(left),r=soleBox(right);
   assert.ok(l.min.y>=idle[0]-.001 && r.min.y>=idle[1]-.001,id+' soles should not cross the floor');
   assert.ok(Math.min(l.min.y-idle[0],r.min.y-idle[1])<.019,id+' one foot supports weight');
   liftL=Math.max(liftL,l.min.y-idle[0]);liftR=Math.max(liftR,r.min.y-idle[1]);
   forward=Math.max(forward,l.getCenter(new T.Vector3()).z-r.getCenter(new T.Vector3()).z);
   back=Math.max(back,r.getCenter(new T.Vector3()).z-l.getCenter(new T.Vector3()).z);
  }
  assert.ok(liftL>.045 && liftR>.045 && forward>.20 && back>.20,id+' should step with both feet');
  for(let i=0;i<20;i++)m.pose(step(g,moveInRoom(pos,dir,dt,box,4.35,null,()=>true)));
  assert.equal(g.amount,0,id+' should stop stepping at a wall');
  assert.ok(Math.abs(soleBox(left).min.y-idle[0])<1e-6 && Math.abs(soleBox(right).min.y-idle[1])<1e-6);
 }
});

test('soft analog input and reduced motion retain steps without exaggerated bounce',()=>{
 const pos={x:0,z:0},dir=cameraInput(.30,0,new T.Vector2()), g=newWalkCycle();
 for(let i=0;i<120;i++)updateWalkCycle(g,moveInRoom(pos,dir,dt,box,4.35,null,()=>false),dt,true,C_WALK_STRIDE);
 assert.ok(g.amount>.60 && g.amount<.65);
 assert.equal(g.bob,0);
 assert.equal(g.motion,.55);
});
