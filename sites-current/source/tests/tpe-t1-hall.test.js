import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {t1Hall,t1Banks,t1HallBlocked,dressT1Hall} from '../airports/taoyuan-t1-hall.js';
import {extraBounds,poiFor} from '../airport-world.js';
import {passagesFor,passageLanding,passageCrossing} from '../walk-passages.js';
import {crowdFor} from '../airports/taoyuan-crowd.js';
import {worldAt} from '../engine/passages.js';

test('T1 hall is full size, banks occupy the queue side, and walk-through doors have clear landings',()=>{
 const {bounds:b,aisle}=t1Hall;
 assert.equal(extraBounds.t1hall,b);
 assert.equal(b.maxX-b.minX,34);
 for(const {x} of t1Banks){
  assert.ok(t1HallBlocked(x,t1Hall.counterZ));
  assert.ok(!t1HallBlocked(x,t1Hall.queueNear-.23));
 }
 for(let x=-16.75;x<16.90;x+=.25)for(let z=aisle.minZ;z<=aisle.maxZ;z+=.25)assert.ok(!t1HallBlocked(x,z));
 assert.deepEqual(passagesFor('t1hall').map(p=>p.to),['tpe-mrt-a12','tpe-t1-departure-control','tpe-t1-departure-control','tpe-t1-curb']);
 for(const p of passagesFor('t1hall')){
  assert.equal(passageCrossing('t1hall',worldAt(p,-.5),worldAt(p,.1)),p);
  const back=passagesFor(p.to).find(q=>q.to==='t1hall'&&q.pair===p.pair);
  const pos=passageLanding(back,back.center);
  assert.ok(pos.x>b.minX&&pos.x<b.maxX&&pos.z>b.minZ&&pos.z<b.maxZ);
  assert.ok(!t1HallBlocked(pos.x,pos.z));
  if(p.escalator){
   assert.equal(pos.x,p.center);
   for(let z=pos.z;z<=0;z+=.1)assert.ok(!t1HallBlocked(pos.x,z));
  }
 }
 const board=poiFor('t1hall').find(p=>p.id==='board');
 assert.ok(!t1HallBlocked(board.x,board.z));
 assert.ok(crowdFor('t1hall').length>=10);
});

test('open-view hall builds 6 separate counters within the footprint and a high canopy',()=>{
 const g=new T.Group(),scene=new T.Scene(),mesh=(shape,color,x,y,z)=>{
  const m=new T.Mesh(shape,new T.MeshBasicMaterial({color}));m.position.set(x,y,z);g.add(m);return m;
 };
 const box=(_,color,x,y,z,w,h,d)=>mesh(new T.BoxGeometry(w,h,d),color,x,y,z);
 const disc=(_,color,x,y,z,w,h,d)=>box(null,color,x,y,z,w,h,d);
 const sign=(_,text,x,y,z,w)=>box(null,0xffffff,x,y,z,w,.2,.03);
 dressT1Hall({T,g,scene,box,disc,sign});
 assert.deepEqual(g.children.filter(m=>m.name==='T1 · check-in bank').map(m=>m.position.x),t1Banks.map(b=>b.x));
 assert.ok(new T.Box3().setFromObject(g).max.y>7.20);
 assert.equal(g.children.filter(m=>m.name==='T1 · roof rib').length,40);
});
