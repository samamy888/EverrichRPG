import {test} from 'node:test';
import {beltAt,walkBelt} from '../engine/room-movement.js';
import {renderAirportRoom} from '../engine/terminal-room.js';
import * as T from 'three';
import {drawTpeOtherLevel} from '../airports/taoyuan-other-levels.js';
import assert from 'node:assert/strict';
import {t1ArrivalGallery} from '../airports/t1-arrival-space.js';
import {t2ArrivalGallery,t2ArrivalSpaces,taoyuanArrivalRooms} from '../airports/taoyuan-arrivals.js';
import {tpeBaggageHall,tpePoints,tpeArrivalLounge,t1Arrival} from '../airports/taoyuan-journey.js';
const samples=(a,b)=>Array.from({length:101},(_,i)=>({x:a.x+(b.x-a.x)*i/100,z:a.z+(b.z-a.z)*i/100}));
test('both dual arrival galleries retain old central saves and a walkable new deplaning path',()=>{
 for(const [id,g] of [[t1Arrival,t1ArrivalGallery],[tpeArrivalLounge,t2ArrivalGallery]]){
  const s=g.space;assert.equal(taoyuanArrivalRooms[id].blocks,s.blocks);
  for(let i=1;i<g.route.length;i++)for(const p of samples(g.route[i-1],g.route[i])){
   assert.ok(s.contains(p.x,p.z)&&!s.blocked(p.x,p.z));
   assert.ok(s.solids.some(f=>f.kind==='floor'&&Math.abs(p.x-f.x)<=f.width/2&&Math.abs(p.z-f.z)<=f.depth/2));
  }
  assert.ok(!s.blocked(0,2.18));assert.ok(s.blocked(0,s.bounds.maxZ-1));
  assert.ok(s.blocked(g.wing.centre+1,s.bounds.maxZ-1));
  assert.equal(s.solids.filter(f=>f.kind==='floor').length,5);
  if(id===tpeArrivalLounge){
   assert.equal(g.belts.length,4);assert.equal(taoyuanArrivalRooms[id].belts,g.belts);
   for(const b of g.belts){
    const p={x:(b.minX+b.maxX)/2,z:(b.minZ+b.maxZ)/2};
    assert.equal(beltAt(g.belts,p),b);assert.equal(Math.sign(walkBelt(b,p,.5)-p.z),b.dir);
    assert.ok(!s.blocked(p.x,p.z)&&s.blocked(b.minX,p.z));
    assert.ok(!s.blocked(b.minX,b.minZ+.1)); // accessible walkway entry
   }
   const scene=new T.Scene(),root=new T.Group();
   const box=(g,color,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color}));m.position.set(x,y,z);g.add(m);return m;};
   const art=renderAirportRoom({id,room:taoyuanArrivalRooms[id],scene,T,g:root,box,sign:(g,_s,x,y,z,w)=>box(g,0xffffff,x,y,z,w,.35,.03)});
   const roof=root.getObjectByName('T2 2F · low ceiling cutaway');
   assert.ok(roof&&!roof.visible);
   art.view({},null,0,true,new T.PerspectiveCamera());assert.ok(roof.visible);
   art.view({},null,0,true,new T.OrthographicCamera());assert.ok(!roof.visible);
   const marks=root.children.filter(n=>n.userData.belt);
   assert.equal(marks.length,32);
   const mark=marks[0],before=mark.position.clone();art.animate(.25);
   assert.equal(mark.position.x,before.x);assert.notEqual(mark.position.z,before.z);
   const fake={createElementNS:(_,tag)=>({tag,attrs:{},kids:[],append(...kids){this.kids.push(...kids)},setAttribute(k,v){this.attrs[k]=v}})};
   const map=drawTpeOtherLevel(fake,{level:'2F'});
   assert.equal(map.kids.filter(n=>n.attrs['data-arrival-walkway']).length,4);
   art.dispose();
  }
 }
});
test('T2 six transverse baggage groups and two side zones preserve existing luggage and exit interactions',()=>{
 const s=t2ArrivalSpaces[tpeBaggageHall],b=s.solids.filter(v=>v.kind==='belt');
 assert.deepEqual(b.map(v=>v.label),['1','2','3','4','5','6','8A 區','7B 區']);
 for(const p of b)assert.ok(s.blocked(p.x,p.z));
 assert.ok(!s.blocked(tpePoints.bag.x,tpePoints.bag.z));
 for(const p of samples({x:0,z:-3.76},{x:0,z:5.03}))assert.ok(!s.blocked(p.x,p.z));
});
