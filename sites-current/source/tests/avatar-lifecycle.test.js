import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three/webgpu';
import {cLookIds,makeCFigurine} from '../c-figurine.js';
import {setCToonPlayer} from '../c-toon.js';
import {C_WALK_STRIDE,newWalkCycle,updateWalkCycle} from '../chibi-rig.js';
import {cameraInput,moveInRoom} from '../engine/room-movement.js';
import {starterKitFor,starterPieceId} from '../starter-kit.js';
import {issueStarterKit,equippedOutfit,setWardrobeEquipped,buyWardrobe} from '../paper-doll.js';
const box={minX:-50,maxX:50,minZ:-50,maxZ:50};
const dt=1/60,step=(g,d)=>updateWalkCycle(g,d,dt,false,C_WALK_STRIDE);
const soleBox=leg=>{leg.updateWorldMatrix(true,true);return new T.Box3().setFromObject(leg.getObjectByName('Rounded rubber outsole'),true);};
const visible=(rig,ids=false)=>{const out=[];rig.root.traverseVisible(o=>{if(o.isMesh)out.push(ids?o.uuid:o.name)});return out;};
// A real rig progresses through all appearance checks, initial equipment,
// toon materials, movement and changing clothes. Do not reconstruct the
// same eight expensive meshes for each independent property.
function baseGeometry(o,id){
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
function longHair(avatar){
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
}
function commuterGlasses(o){
 o.root.updateMatrixWorld(true);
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
}
function starterClothes(rig,look){
 const original=visible(rig,true);
  const state={appearance:look,profilePhase:'settled',coins:999};
  issueStarterKit(state);rig.dress(equippedOutfit(state));
  assert.deepEqual(visible(rig,true),original,look);
  setWardrobeEquipped(state,starterPieceId(look,'top'),false);rig.dress(equippedOutfit(state));
  const topOff=visible(rig);
  assert.ok(topOff.includes('Opaque cream undershirt'),look);
  assert.ok(topOff.includes('Rounded shoe upper'),look);
  assert.ok(!topOff.includes('Rounded sleeve')&&!topOff.includes('Starter underwear opaque shorts'),look);
  for(const p of starterKitFor(look))setWardrobeEquipped(state,p.id,false);
  rig.dress(equippedOutfit(state));
  const off=visible(rig);
  for(const name of ['Opaque cream undershirt','Starter underwear opaque waistband','Starter underwear opaque shorts','Bare foot'])assert.ok(off.includes(name),look+' '+name);
  for(const name of ['Rounded travel shorts','Rounded travel satchel','Rounded travel backpack','Separate midsole','Rounded shoe upper','Molded knife pleats','Ankle-length dress with soft folds','Denim hips','Rounded sleeve','Fabric cap','Swept peak'])assert.ok(!off.includes(name),look+' '+name);
  assert.equal(buyWardrobe(state,'terminal','blue-trousers'),'purchased');
  rig.dress(equippedOutfit(state));
  assert.ok(!visible(rig).includes('Starter underwear opaque shorts'),look);
  for(const p of starterKitFor(look))setWardrobeEquipped(state,p.id,true);
  rig.dress(equippedOutfit(state));assert.deepEqual(visible(rig,true),original,look);

}
function toonMaterials({root,head},id,texture){
  const face=head.getObjectByName('Carved solid head');
  const p=face.geometry.attributes.position;
  const origin=Array.from(p.array);
  setCToonPlayer(root);
  assert.deepEqual(Array.from(p.array),origin,id);
  assert.ok(face.material.isMToonNodeMaterial);
  assert.equal(face.geometry.attributes.uv.count,p.count);
  texture??=face.material.shadingShiftTexture;
  assert.strictEqual(face.material.shadingShiftTexture,texture);
  const hair=head.children.find(x=>x.geometry?.attributes.color);
  assert.ok(hair.material.colorNode,id+' inherits painted hair color');
  root.traverse(o=>{if(o.isMesh&&!o.material.isMeshBasicMaterial)assert.ok(o.material.isMToonNodeMaterial,id)});
 return texture;
}
function walking(m,id){
 const g=newWalkCycle(),[left,right]=m.legs;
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
function purchasedClothes(rig,id){
  const body=rig.root.getObjectByName('Paper doll bomber');
  const hat=rig.root.getObjectByName('Paper doll wide hat');
  const cap=rig.root.getObjectByName('Paper doll cap');
  const bag=rig.root.getObjectByName('Paper doll camera bag');
  const bodyBase=rig.root.getObjectByName('Molded denim jacket')??rig.root.getObjectByName('Rounded knit cardigan');
  const shoe=rig.root.getObjectByName('Rounded shoe upper'),baseColor=shoe.material.color.getHex();
  const shoeParent=shoe.parent;
  const defaultSleeve=rig.root.getObjectByName('Rounded sleeve');
  assert.equal(body.visible,false);
  assert.equal(bodyBase.visible,true);
  rig.dress({head:'hat',top:'sage-bomber',feet:'cloud-sneakers',bag:'navy-camera-bag'});
  assert.ok(hat.visible&&body.visible&&bag.visible&&!cap.visible&&!bodyBase.visible&&!defaultSleeve.visible,id);
  assert.equal(shoe.material.color.getHex(),0xfff0d9);
  assert.equal(shoe.parent,shoeParent);
  assert.equal(hat.parent,rig.head);
  assert.equal(bag.parent,rig.upper);
  const gait=newWalkCycle();updateWalkCycle(gait,.24,.15,false);rig.pose(gait);
  rig.dress({head:'harbor-cap',top:'berry-bomber',feet:'night-sneakers'});
  assert.ok(cap.visible&&!hat.visible&&!bag.visible);
  assert.equal(body.getObjectByName('Bomber body').material.color.getHex(),0xad596b);
  rig.dress();
  assert.ok(!cap.visible&&!body.visible&&!bag.visible&&bodyBase.visible&&defaultSleeve.visible);
  assert.equal(shoe.material.color.getHex(),baseColor);
}
test('eight production avatars preserve geometry, starter equipment, toon, walking and purchased clothing',()=>{
 assert.deepEqual(cLookIds,['male','male-city','male-trail','male-sport','female','female-campus','female-city','female-trip']);
 assert.equal(makeCFigurine(T,'no-such-look'),null);
 let texture;
 for(const id of cLookIds){
  const rig=makeCFigurine(T,id);
  // Every phase still runs the complete assertions for every appearance.
  // Separate labels retain precise failure diagnostics without redundant builds.
  for(const [phase,check] of [
   ['geometry',()=>baseGeometry(rig,id)],
   ['hair/glasses',()=>{if(id==='female')longHair(rig);if(id==='male-city')commuterGlasses(rig);}],
   ['starter clothes',()=>starterClothes(rig,id)],
   ['toon materials',()=>{texture=toonMaterials(rig,id,texture);}],
   ['walk',()=>walking(rig,id)],
   ['purchased clothes',()=>purchasedClothes(rig,id)],
  ]){
   try{check();}catch(error){throw new Error(id+' / '+phase+': '+error.message,{cause:error});}
  }
  rig.root.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();});
 }
});
