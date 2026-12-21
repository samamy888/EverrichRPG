import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import * as T from 'three';
import {liveAirportRegistry} from '../airports/registry.js';
import {renderAirportRoom} from '../engine/terminal-room.js';

test('east/west entrance and turn signs are grounded and remain assembled with roof cut away',()=>{
 const old=globalThis.document;
 globalThis.document={createElement(){return {getContext:()=>new Proxy({},{get:(_o,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set(){return true;}})}}};
 try{
  for(const [id,expected] of [['khh-east',1],['khh-lounge',1],['khh-airside-u',2]]){
   const g=new T.Group(),scene=new T.Scene(),room=liveAirportRegistry.owner(id).room;
   const box=(p,c,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c}));m.position.set(x,y,z);p.add(m);return m;};
   const sign=(p,_s,x,y,z,w)=>box(p,0,x,y,z,w,w/4,.004);
   const art=renderAirportRoom({id,room,T,g,scene,box,disc:box,sphere:box,sign});
   art.view({x:0,y:0,z:.28},{x:10,y:14,z:20},0,true);
   g.updateMatrixWorld(true);
   const groups=[];g.traverse(o=>{if(o.userData.fixedWingWayfinding)groups.push(o);});
   assert.equal(groups.length,expected);
   for(const group of groups){
    assert.ok(group.visible);
    const bounds=n=>new T.Box3().setFromObject(group.getObjectByName('KHH wayfinding · '+n));
    const base=bounds('grounded base'),post=bounds('steel post'),board=bounds('solid backing');
    assert.ok(base.min.y<=.01&&base.intersectsBox(post),'base touches floor and post');
    assert.ok(post.intersectsBox(board),'post meets sign backing with no gap');
    assert.ok(group.children.filter(o=>o.name.endsWith('printed face')).length===2);
    if(id==='khh-airside-u'){
     assert.ok(Math.abs(post.getCenter(new T.Vector3()).x)>43.2,'outer verge, not the bend');
    }else{
     assert.ok(post.max.z<-4.65,'post sits away from the wing entrance lane');
    }
   }
   assert.equal(g.getObjectsByProperty('name','KHH east · duty free wayfinding').length,0);
   assert.equal(g.getObjectsByProperty('name','KHH west · duty free wayfinding').length,0);
  }
 }finally{globalThis.document=old;}
 const game=readFileSync(new URL('../game.js',import.meta.url),'utf8');
 assert.match(game,/\|\|o\.userData\.fixedWingWayfinding\|\|/);
});
