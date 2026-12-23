import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {buildAirportZone} from '../airport-world.js';
import {batchStaticFloors,disposeStaticFloorBatches,markStaticFloor} from '../engine/static-floor-batch.js';
import {createRenderQuality} from '../engine/render-quality.js';
import {renderAirportRoom} from '../engine/terminal-room.js';

function primitives(){
 const geometries={box:new T.BoxGeometry(),sphere:new T.SphereGeometry(.5,16,10),disc:new T.CylinderGeometry(.5,.5,1,24)};
 const materials=new Map();
 const bind=name=>(g,color,x,y,z,sx,sy,sz,glow=false)=>{
  const key=color+':'+glow;
  if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color,roughness:.83,emissive:glow?color:0}));
  const mesh=new T.Mesh(geometries[name],materials.get(key));mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);g.add(mesh);return mesh;
 };
 return {box:bind('box'),sphere:bind('sphere'),disc:bind('disc'),sign:()=>new T.Object3D()};
}
function readGround(root){
 root.updateMatrixWorld(true);
 const result=[];
 root.traverse(o=>{
  if(!o.userData.staticAirportFloor)return;
  const m=new T.Matrix4();
  if(o.isInstancedMesh){
   for(let i=0;i<o.count;i++){
    o.getMatrixAt(i,m);result.push([o.material.color.getHex(),...m.premultiply(o.matrixWorld).toArray()].map(n=>Math.round(n*1e5)/1e5).join(','));
   }
  }else result.push([o.material.color.getHex(),...o.matrixWorld.toArray()].map(n=>Math.round(n*1e5)/1e5).join(','));
 });
 return result.sort();
}
function draws(root){
 let n=0;root.traverse(o=>{if(o.isMesh)n++});return n;
}
test('actual airport geometry: garden and D wing preserve floor transforms/materials and reduce mesh draw proxy',()=>{
 for(const [id,expected] of [['garden',66],['dPier',88]]){
  const g=new T.Group();
  buildAirportZone(id,{g,scene:new T.Scene(),T,...primitives(),fullArt:true});
  const before=draws(g),transforms=readGround(g);
  assert.equal(transforms.length,expected);
  const result=batchStaticFloors(T,g);
  const after=draws(g);
  assert.deepEqual(readGround(g),transforms);
  assert.equal(result.before,expected);
  assert.equal(before-after,result.saved);
  assert.ok(after<before*.7);
  const batches=g.children.filter(o=>o.isInstancedMesh);
  assert.ok(batches.every(o=>o.boundingSphere&&o.frustumCulled));
  let disposed=0;
  for(const o of batches)o.addEventListener('dispose',()=>disposed++);
  disposeStaticFloorBatches(g);
  assert.equal(disposed,batches.length);
  console.log(id+': mesh proxy '+before+' -> '+after+'; tile draw proxy '+result.before+' -> '+result.after);
 }
});
test('floor instancing ignores non-floor, animated, identifiable and transparent fixtures, and respects shadow flags',()=>{
 const {box}=primitives(),g=new T.Group();
 const a=markStaticFloor(box(g,1,0,0,0,1,1,1)),b=markStaticFloor(box(g,1,1,0,0,1,1,1));
 a.castShadow=b.castShadow=true;
 const dynamic=box(g,1,2,0,0,1,1,1);
 const named=markStaticFloor(box(g,1,3,0,0,1,1,1));named.name='interactive';
 const animated=markStaticFloor(box(g,1,4,0,0,1,1,1));animated.userData.belt=true;
 const transparent=markStaticFloor(box(g,2,5,0,0,1,1,1));transparent.material.transparent=true;
 const plain=markStaticFloor(box(g,1,6,0,0,1,1,1));
 assert.deepEqual(batchStaticFloors(T,g),{before:2,after:1,saved:1});
 assert.ok(g.children.includes(dynamic)&&g.children.includes(named)&&g.children.includes(animated)&&g.children.includes(transparent)&&g.children.includes(plain));
 assert.equal(g.children.find(o=>o.isInstancedMesh).castShadow,true);
});
test('quality starts unchanged, reduces only after sustained slow frames and recovers gradually',()=>{
 const q=createRenderQuality({deviceRatio:3,mobile:false});
 assert.equal(q.ratio,1.5);
 for(let i=0;i<119;i++)q.sample(33);
 assert.equal(q.ratio,1.5);
 assert.equal(q.sample(33).changed,true);
 assert.equal(q.ratio,1.35);
 for(let i=0;i<480;i++)q.sample(34);
 assert.equal(q.ratio,1.125);
 for(let i=0;i<239;i++)q.sample(16);
 assert.equal(q.ratio,1.125);
 q.sample(16);
 assert.ok(q.ratio>1.125&&q.ratio<1.5);
 for(let i=0;i<480;i++)q.sample(16);
 assert.equal(q.ratio,1.5);
});
test('quality ignores background and transient spikes, and respects mobile/device caps',()=>{
 const q=createRenderQuality({deviceRatio:2,mobile:true});
 assert.equal(q.ratio,1.35);
 for(let i=0;i<60;i++)q.sample(28);
 q.sample(1500);
 for(let i=0;i<60;i++)q.sample(28);
 assert.equal(q.ratio,1.35);
 q.configure(1,true);assert.equal(q.ratio,1);
});
test('terminal room animates its explicit belt markers without scanning unrelated meshes',()=>{
 const g=new T.Group(),scene=new T.Scene();
 const room={template:'terminal',bounds:{minX:-6,maxX:6,minZ:-4,maxZ:4},style:{rearWall:false},belts:[{minX:-4,maxX:4,minZ:1,maxZ:2,speed:1.8,dir:1}]};
 const art=renderAirportRoom({id:'perf-belt',room,scene,T,g,...primitives()});
 const marks=g.children.filter(n=>n.userData.belt);
 assert.equal(marks.length,8);
 const blocker=new T.Object3D();Object.defineProperty(blocker.userData,'belt',{get(){throw new Error('unrelated child scan');}});g.add(blocker);
 art.animate(2.5);
 for(const marker of marks){
  const origin=marker.userData.beltOrigin;
  const expect=-4+((origin+4+2.5*1.8)%8);
  assert.ok(Math.abs(marker.position.x-expect)<1e-10);
 }
});
