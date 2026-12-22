import test from 'node:test';
import assert from 'node:assert/strict';
import {taoyuanPublicUpperRooms,taoyuanT2PublicSpaces,t2PublicB1,t2PublicB2,tpePublicDining,tpeNorthDeck,tpeSouthDeck,tpeDiningShopPoint,tpeB2DiningShopPoint} from '../airports/taoyuan-public-upper.js';
import {insideRect,moveInRoom} from '../engine/room-movement.js';
import {passagesFor,passageCrossing,passageLanding,worldAt} from '../walk-passages.js';
import {liveAirportRegistry} from '../airports/registry.js';
import {shopDoorFor,shopDoorCrossing} from '../shop-doors.js';
import {wardrobeStock,buyWardrobe,ownsWardrobe} from '../paper-doll.js';
import {terminalPlanFor} from '../airports/taoyuan-floorplan.js';
import {drawT2PublicLevel,t2PublicMapAreas} from '../airports/taoyuan-t2-public-map.js';

const walkable=(s,x,z)=>s.contains(x,z)&&!s.blocked(x,z)&&s.solids.some(p=>p.kind==='floor'&&Math.abs(x-p.x)<=p.width/2&&Math.abs(z-p.z)<=p.depth/2);
const all=[t2PublicB1,t2PublicB2,tpePublicDining,tpeNorthDeck,tpeSouthDeck];
const node=(tag)=>({tag,attrs:{},children:[],setAttribute(key,value){this.attrs[key]=value},append(...nodes){this.children.push(...nodes)}});
const doc={createElementNS:(_ns,tag)=>node(tag)};
test('T2 public playable surfaces, spawn, enabled landmarks and clearance use the same space',()=>{
 for(const id of all){
  const room=taoyuanPublicUpperRooms[id],s=taoyuanT2PublicSpaces[id];
  assert.equal(room.terminalSpace,s);
  assert.equal(room.blocks,s.blocks);
  assert.ok(walkable(s,room.spawn.x,room.spawn.z),id);
  for(const {id:label,x,z} of s.fixtures)assert.ok(walkable(s,x,z),label);
  for(const p of s.paths){
   for(let i=0;i<=45;i++){
    const t=i/45;
    assert.ok(walkable(s,p.x+(p.toX-p.x)*t,p.z+(p.toZ-p.z)*t),id);
   }
  }
 }
 const s=taoyuanT2PublicSpaces[tpePublicDining];
 assert.ok(s.blocked(0,0),'atrium void is not walkable');
 assert.ok(walkable(s,tpeDiningShopPoint.x,tpeDiningShopPoint.z),'existing dining shop interaction');
 for(const id of [tpeNorthDeck,tpeSouthDeck])assert.ok(!walkable(taoyuanT2PublicSpaces[id],12.75,4),'terrace setback');
});

test('T2 public maps project only the actual selected public scene marker and keep decks separate',()=>{
 for(const id of all){
  const s=taoyuanT2PublicSpaces[id],position=taoyuanPublicUpperRooms[id].spawn;
  const svg=drawT2PublicLevel(doc,{level:s.floor,current:id,position});
  assert.ok(svg.children.some(p=>p.attrs['data-area']===id));
  const marks=svg.children.filter(p=>p.attrs['data-player-marker']);
  const q=s.project(position.x,position.z);
  assert.deepEqual(marks.map(p=>[p.attrs.cx,p.attrs.cy]),[[q.x,q.y]]);
 }
 const map=drawT2PublicLevel(doc,{level:'5F',current:tpePublicDining,position:{x:0,z:0}});
 assert.ok(!map.children.some(p=>p.attrs['data-player-marker']));
 assert.deepEqual(map.children.filter(p=>p.attrs['data-area']).map(p=>p.attrs['data-area']),[tpeNorthDeck,tpeSouthDeck]);
 assert.equal(drawT2PublicLevel(doc,{level:'invalid'}),null);
});


test('B1 and B2 portals connect public routes with clear landings',()=>{
 for(const id of [t2PublicB1,t2PublicB2]){
  const portals=passagesFor(id);
  assert.equal(portals.length,2,id);
  for(const p of portals){
   const source=taoyuanT2PublicSpaces[id],start=worldAt(p,-.12),end=worldAt(p,.12);
   assert.ok(walkable(source,start.x,start.z),id+' opening');
   assert.equal(passageCrossing(id,start,end),p);
   const room=liveAirportRegistry.owner(p.to).room,landing=passageLanding(p,p.center);
   assert.ok(insideRect(room.bounds,landing.x,landing.z),p.to+' bounds');
   assert.ok(!room.blocks?.some(o=>insideRect(o,landing.x,landing.z)),p.to+' landing');
  }
 }
});

test('B2 meals are reachable through the walking threshold and purchasable',()=>{
 const s=taoyuanT2PublicSpaces[t2PublicB2],point=tpeB2DiningShopPoint,door=shopDoorFor(t2PublicB2,point);
 const before={x:door.x,z:door.z+.1},after={...before};
 moveInRoom(after,{x:0,y:-1},.08,s.bounds,4.2,null,s.blocked);
 assert.equal(shopDoorCrossing(t2PublicB2,before,after,[point]),point);
 const product=wardrobeStock(point.shop.key)[0],state={coins:100};
 assert.ok(product);
 assert.equal(buyWardrobe(state,point.shop.key,product.id),'purchased');
 assert.ok(ownsWardrobe(state,product.id));
});

test('the atrium deck is a distinct part of T2 4F, not another floor or the public dining room',()=>{
 const position={x:0,z:0},bounds={minX:-10,maxX:10,minZ:-6,maxZ:6};
 assert.deepEqual(terminalPlanFor('atriumDeck'),{terminal:'T2',floor:'4F'});
 assert.deepEqual(terminalPlanFor('atrium'),{terminal:'T2',floor:'3F'});
 assert.deepEqual(t2PublicMapAreas('4F'),[tpePublicDining,'atriumDeck','garden']);
 const map=drawT2PublicLevel(doc,{level:'4F',current:'atriumDeck',position,bounds});
 assert.deepEqual(new Set(map.children.filter(n=>n.attrs['data-area']).map(n=>n.attrs['data-area'])),new Set(t2PublicMapAreas('4F')));
 const marks=map.children.filter(n=>n.attrs['data-player-marker']);
 assert.equal(marks.length,1);
 assert.ok(marks[0].attrs.cx>417&&marks[0].attrs.cy<140,'marker belongs to the upper atrium inset');
 assert.ok(!drawT2PublicLevel(doc,{level:'5F',current:'atriumDeck',position,bounds}).children.some(n=>n.attrs['data-player-marker']));
 assert.equal(drawT2PublicLevel(doc,{level:'deck',current:'atriumDeck',position,bounds}),null);
});
