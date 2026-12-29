import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three/webgpu';
import {buildAtrium,photoAtriumFurnishings} from '../atrium.js';
import {dressCorridorExpansion} from '../airports/taoyuan-corridor-layout.js';
import {centralBounds,centralWingDoors,retailOffset} from '../airports/taoyuan-central-layout.js';
import {extraBounds} from '../airport-world.js';
import {upLane,downLane,atriumBoardingLane,escalatorBlocked,riderPose} from '../escalators.js';
import {insideRect,moveInRoom} from '../engine/room-movement.js';
import {isBlocked} from '../route.js';
import {passagesFor,limitAtPassageWalls,passageCrossing,passageLanding} from '../walk-passages.js';
import {entranceBlocked} from '../passage-entrance.js';

test('expanded atrium model floor and underlying slab cover the wider playable lane',t=>{
 const noop=()=>{};
 const gradient={addColorStop:noop};
 const ctx={fillRect:noop,fillText:noop,beginPath:noop,moveTo:noop,lineTo:noop,closePath:noop,fill:noop,bezierCurveTo:noop,stroke:noop,createLinearGradient:()=>gradient,createRadialGradient:()=>gradient};
 globalThis.document={createElement:()=>({getContext:()=>ctx})};
 t.after(()=>{delete globalThis.document;});
 const group=new T.Group(),scene=new T.Scene();
 const box=(g,color,x,y,z,w,h,d)=>{
  const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color}));
  mesh.position.set(x,y,z);g.add(mesh);return mesh;
 };
 const sign=()=>new T.Object3D();
 const atrium=buildAtrium({T,g:group,scene,box,disc:box,sphere:box,sign,refined:true,photoT2:true});
 group.updateMatrixWorld();
 const floor=group.getObjectByName('T2 atrium · continuous lower floor');
 const slab=group.getObjectByName('T2 atrium · lower slab');
 const aisle=group.getObjectByName('T2 atrium · clear foreground walk');
 assert.ok(floor&&slab&&aisle);
 const bounds={...extraBounds.atrium,maxX:11.5};
 assert.ok(bounds.maxZ>8);
 for(const layer of [floor,slab]){
  const extent=new T.Box3().setFromObject(layer);
  assert.ok(extent.max.z>bounds.maxZ&&extent.min.z<bounds.minZ);
  assert.ok(extent.min.x<bounds.minX&&extent.max.x>bounds.maxX);
 }
 const strip=new T.Box3().setFromObject(aisle);
 assert.ok(strip.min.z<5.65&&strip.max.z>7.5);
 // The actual ground modules share a translated world seam, not a portal.
 const retail=new T.Group();retail.position.x=retailOffset;
 dressCorridorExpansion('terminal',{g:retail,box,sign});
 retail.updateMatrixWorld(true);
 const retailSlab=new T.Box3().setFromObject(retail.getObjectByName('T2 · retail expanded slab'));
 const atriumSlab=new T.Box3().setFromObject(slab);
 assert.ok(retailSlab.min.x<atriumSlab.max.x&&retailSlab.max.x>=centralBounds.maxX);
 assert.ok(retailSlab.min.z<=centralBounds.minZ);
 atrium.dispose();
});

test('expanded lower walkway fits player movement with the south checkpoint doorway and existing stair landings',()=>{
 const b=extraBounds.atrium;
 const blocked=(x,z)=>isBlocked('atrium',x,z)||entranceBlocked('atrium',x,z)||
  escalatorBlocked(x,z)||photoAtriumFurnishings.some(f=>insideRect(f,x,z));
 const p={x:0,z:4.6};
 for(let i=0;i<25;i++)moveInRoom(p,{x:0,y:1},.025,b,4.35,n=>limitAtPassageWalls('atrium',n),blocked);
 assert.ok(p.z>7&&p.z<7.5);
 for(let i=0;i<100;i++)moveInRoom(p,{x:1,y:0},.025,b,4.35,n=>limitAtPassageWalls('atrium',n),blocked);
 assert.ok(p.x>10,'forecourt supports lateral travel');
 for(const d of passagesFor('atrium')){
  if(centralWingDoors[d.to]){assert.equal(d.edge,centralWingDoors[d.to].edge);assert.equal(d.axis,'x');}
  else{assert.equal(d.edge,centralBounds.maxZ-.16);assert.equal(d.axis,'z');}
  const from=d.axis==='x'?{x:d.edge-.1*d.dir,z:d.center}:{x:d.center,z:d.edge-.1*d.dir};
  const to=d.axis==='x'?{x:d.edge,z:d.center}:{x:d.center,z:d.edge};
  assert.equal(passageCrossing('atrium',from,to),d);
  const back=passagesFor(d.to).find(returnDoor=>returnDoor.to==='atrium');
  const l=passageLanding(back,back.center);
  assert.ok(insideRect(b,l.x,l.z)&&!blocked(l.x,l.z));
 }
 assert.deepEqual(extraBounds.atriumDeck,{minX:-2.02,maxX:9.62,minZ:-5.49,maxZ:-2.92});
 assert.equal(atriumBoardingLane('atrium',upLane.approachLower)?.lane,upLane);
 assert.equal(atriumBoardingLane('atriumDeck',downLane.approachUpper)?.lane,downLane);
 const lowerLanding=riderPose(5,downLane.approachUpper,downLane);
 assert.ok(lowerLanding.done&&insideRect(b,lowerLanding.x,lowerLanding.z));
});
