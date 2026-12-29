import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {t1Hall,t1HallSpace,t1Banks,t1Boarding,t1HallBlocked,dressT1Hall} from '../airports/taoyuan-t1-hall.js';
import {extraBounds,poiFor} from '../airport-world.js';
import {passagesFor,passageLanding,passageCrossing} from '../walk-passages.js';
import {crowdFor} from '../airports/taoyuan-crowd.js';
import {worldAt} from '../engine/passages.js';
import {drawT1CurbPlan,t1CurbPlanPosition} from '../airports/taoyuan-t1-curb-map.js';

test('T1 hall is full size, banks occupy the queue side, and walk-through doors have clear landings',()=>{
 const {bounds:b,aisle}=t1Hall;
 assert.equal(extraBounds.t1hall,b);
 assert.equal(b.maxX-b.minX,34);
 for(const {x,z,checkinZ} of t1Banks){
  assert.ok(t1HallBlocked(x,z));
  assert.ok(!t1HallBlocked(x,checkinZ));
  for(let z=checkinZ;z>=aisle.maxZ;z-=.05)assert.ok(!t1HallBlocked(x,z));
 }
 for(let x=-16.75;x<16.90;x+=.25)assert.ok(!t1HallBlocked(x,8.05));
 for(let x=-16.75;x<16.90;x+=.25)for(let z=aisle.minZ;z<=aisle.maxZ;z+=.25)assert.ok(!t1HallBlocked(x,z));
 assert.deepEqual(passagesFor('t1hall').map(p=>p.to),['tpe-t1-public-b1','tpe-t1-departure-control','tpe-t1-departure-control','tpe-t1-curb','tpe-t1-public-4f']);
 for(const p of passagesFor('t1hall')){
  assert.equal(passageCrossing('t1hall',worldAt(p,-.5),worldAt(p,.1)),p);
  const back=passagesFor(p.to).find(q=>q.to==='t1hall'&&q.pair===p.pair);
  const pos=passageLanding(back,back.center);
  assert.ok(pos.x>b.minX&&pos.x<b.maxX&&pos.z>b.minZ&&pos.z<b.maxZ);
  assert.ok(!t1HallBlocked(pos.x,pos.z));
  if(p.escalator){
   assert.equal(pos.x,p.center);
   for(let z=pos.z;z<=aisle.maxZ;z+=.1)assert.ok(!t1HallBlocked(pos.x,z));
  }
 }
 const board=poiFor('t1hall').find(p=>p.id==='board');
 assert.ok(!t1HallBlocked(board.x,board.z));
 assert.ok(crowdFor('t1hall').length>=10);
});

test('open-view hall builds 6 separate counters within the footprint and a high canopy',()=>{
 const g=new T.Group(),scene=new T.Scene(),mesh=(parent,shape,color,x,y,z)=>{
  const m=new T.Mesh(shape,new T.MeshBasicMaterial({color}));m.position.set(x,y,z);(parent??g).add(m);return m;
 };
 const box=(parent,color,x,y,z,w,h,d)=>mesh(parent,new T.BoxGeometry(w,h,d),color,x,y,z);
 const disc=(_,color,x,y,z,w,h,d)=>box(null,color,x,y,z,w,h,d);
 const sign=(_,text,x,y,z,w)=>box(null,0xffffff,x,y,z,w,.2,.03);
 dressT1Hall({T,g,scene,box,disc,sign});
 assert.deepEqual(g.children.filter(m=>m.name==='T1 · check-in bank').map(m=>m.position.x),t1Banks.map(b=>b.x));
 assert.ok(new T.Box3().setFromObject(g).max.y>7.20);
 assert.equal(g.getObjectByName('T1 hall · overhead canopy').children.filter(m=>m.name==='T1 · roof rib').length,40);
});

test('north-up T1 map projects desk footprints and both escalators from walking-space data',()=>{
 const make=tag=>({tag,attrs:{},kids:[],append(...rows){this.kids.push(...rows);},setAttribute(k,v){this.attrs[k]=v;}});
 const doc={createElementNS:(_,tag)=>make(tag)};
 const bank=t1Banks.at(-1);
 const map=drawT1CurbPlan(doc,{current:'t1hall',position:{x:bank.x,z:bank.checkinZ}});
 assert.equal(map.kids.filter(x=>x.attrs['data-bank-solid']).length,6);
 assert.deepEqual(map.kids.filter(x=>x.attrs['data-boarding']).map(x=>x.attrs['data-boarding']),t1Boarding.map(f=>f.id));
 assert.ok(t1HallSpace.project(bank.x,bank.z).y<t1HallSpace.project(t1Banks[0].x,t1Banks[0].z).y);
 const mark=map.kids.find(x=>x.attrs['data-player-marker']).attrs;
 assert.deepEqual({x:mark.cx,y:mark.cy},t1CurbPlanPosition('t1hall',{x:bank.x,z:bank.checkinZ}));
 for(const m of map.kids.filter(x=>x.attrs['data-bank-solid']))assert.ok(m.attrs.width>m.attrs.height*3);
});
