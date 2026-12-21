import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three/webgpu';
import {makeCFigurine,cLookIds} from '../c-figurine.js';
test('all eight stable look IDs have new full-body C models',()=>{
 assert.deepEqual(cLookIds,['male','male-city','male-trail','male-sport','female','female-campus','female-city','female-trip']);
 assert.equal(makeCFigurine(T,'no-such-look'),null);
 for(const id of cLookIds){
  const o=makeCFigurine(T,id);
  const bbox=new T.Box3().setFromObject(o.root);
  assert.ok(bbox.min.y>=-.01&&bbox.max.y>1.21&&bbox.max.y<1.35,id);
  assert.equal(o.head.position.y,-o.headDrop);
  assert.equal(o.head.getObjectByName('Carved solid head').position.y,0);
  assert.ok(o.upper.getObjectByName('Neck'),id);
  const eyes=o.head.children.filter(p=>p.name==="Vertical painted eye");
  assert.equal(eyes.length,2,id);
  assert.ok(eyes.every(e=>e.scale.y>e.scale.x*1.6),id);
  assert.equal(o.head.getObjectByName('Soft molded nose'),undefined,id);
  assert.ok(o.head.getObjectByName("Painted expression"),id);
  assert.ok(o.upper.getObjectByName(id==='female'?'Long back-length carved hairstyle':'One-piece carved hairstyle'),id);
  assert.equal(o.legs.length,2);
  assert.equal(o.arms.length,2);
  for(const limb of [...o.arms,...o.legs])assert.ok(limb.children.length>3);
  o.root.traverse(n=>{if(n.isMesh){assert.ok(n.geometry.attributes.position.array.every(Number.isFinite),n.name);
   assert.ok(n.geometry.attributes.normal.array.every(Number.isFinite),n.name);}});
  o.pose({phase:Math.PI/2,amount:.8,bob:.02});
  assert.ok(o.arms[0].rotation.x*o.arms[1].rotation.x<0,id);
  assert.ok(o.legs[0].rotation.x*o.legs[1].rotation.x<0,id);
  o.pose({phase:0,amount:0,bob:0});
  assert.equal(Math.abs(o.legs[0].rotation.x),0);
 }
});

test('long-skirt traveler has one connected hair mesh, including the front drape',()=>{
 const avatar=makeCFigurine(T,'female');
 const hair=avatar.head.getObjectByName('Long back-length carved hairstyle');
 assert.ok(hair?.isMesh);
 assert.equal(avatar.head.getObjectByName('Soft long side lock over the shoulder'),undefined);
 const adj=Array.from({length:hair.geometry.attributes.position.count},()=>[]);
 const ix=hair.geometry.index.array;
 for(let j=0;j<ix.length;j+=3){
  const [a,b,c]=[ix[j],ix[j+1],ix[j+2]];
  adj[a].push(b,c);adj[b].push(a,c);adj[c].push(a,b);
 }
 const seen=new Set([0]),q=[0];
 for(let j=0;j<q.length;j++)for(const k of adj[q[j]])if(!seen.has(k)){seen.add(k);q.push(k);}
 assert.equal(seen.size,adj.length);
 const p=hair.geometry.attributes.position;
 assert.ok(Array.from({length:p.count},(_,k)=>k).some(k=>p.getY(k)<.84&&p.getZ(k)>.105&&Math.abs(p.getX(k))>.14));
 assert.ok(Array.from({length:p.count},(_,k)=>k).some(k=>p.getY(k)<.71&&p.getZ(k)<-.14));
});

test('commuter lenses enclose both eyes without covering the pupils',()=>{
 const o=makeCFigurine(T,'male-city');o.root.updateMatrixWorld(true);
 const eyes=o.head.children.filter(p=>p.name==='Vertical painted eye').sort((a,b)=>a.position.x-b.position.x);
 const rims=o.head.children.filter(p=>p.name==='Fine oval frame');
 assert.equal(eyes.length,2);assert.equal(rims.length,2);
 const b=x=>new T.Box3().setFromObject(x);
 const r=rims.map(b).sort((a,b)=>a.min.x-b.min.x);
 for(let i=0;i<2;i++){
  const e=b(eyes[i]);assert.ok(r[i].min.y<e.min.y-.008);
  assert.ok(r[i].max.y>e.max.y+.009);
  assert.ok(r[i].min.x<e.min.x-.013&&r[i].max.x>e.max.x+.013);
 }
});
