import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {khh2fMuralBand as band,paintKhhHarbourMural} from '../airports/kaohsiung-harbour-mural.js';
import {khh2fStairs,khh2fBounds,khh2fBlocks,dressKhh2fCorridor} from '../airports/kaohsiung-2f-corridor.js';
test('the western harbour mural spans four whole bays but leaves opposite glazing and stair artwork',()=>{
 const g=new T.Group(),paintCallbacks=[];
 const box=(p,c,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c}));m.position.set(x,y,z);p.add(m);return m;};
 const scene=dressKhh2fCorridor({g,T,box,own:o=>o,texture:(_w,_h,paint)=>(paintCallbacks.push(paint),null)});
 const mural=g.getObjectByName('2F · continuous original Kaohsiung harbour panorama');
 assert.ok(mural&&mural.parent.name.includes('west'));
 assert.equal(mural.geometry.parameters.width,band.maxZ-band.minZ);
 assert.equal(paintCallbacks.filter(x=>x===paintKhhHarbourMural).length,1);
 const west=mural.parent;
 assert.ok(west.children.some(x=>x.name==='2F · translucent window'));
 assert.ok(!west.children.some(x=>['2F · translucent window','2F · original landscape lightbox'].includes(x.name)&&x.position.z>band.minZ&&x.position.z<band.maxZ));
 assert.ok(g.getObjectByName('2F · east scenic wall').children.some(x=>x.name==='2F · translucent window'));
 assert.ok(khh2fBounds.minZ<khh2fStairs.exit && khh2fBlocks.every(b=>!(b.minX<0&&b.maxX>0)));
 assert.equal(g.getObjectsByProperty('name','down stair tread').length,16);
 scene.view(null,{x:-5,y:2,z:2});
 assert.equal(west.visible,false);
});
test('mural painting uses original procedural colour without fetching a photo',()=>{
 const calls=[],props={createLinearGradient:()=>({addColorStop:(x,v)=>calls.push(v)})};
 paintKhhHarbourMural(new Proxy(props,{get:(o,k)=>o[k]??(()=>calls.push(k))}),2048,416);
 assert.ok(calls.includes('#0c5479')&&calls.includes('#a6e2df'));
 assert.ok(calls.filter(a=>a==='fill').length>5);
});
