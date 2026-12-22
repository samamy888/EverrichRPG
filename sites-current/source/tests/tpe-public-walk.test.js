import test from 'node:test';
import assert from 'node:assert/strict';
import {taoyuanPublicUpperRooms,tpePublicDining,tpeNorthDeck,tpeSouthDeck,t2PublicB1,t2PublicB2,tpeDiningShopPoint,tpeDiningShopPoints,tpeB2DiningShopPoint} from '../airports/taoyuan-public-upper.js';
import {liveAirportRegistry} from '../airports/registry.js';
import {tpeHallSpace,tpeHallBlocked} from '../tpe-hall-layout.js';
import {extraArrival} from '../airport-world.js';
import {moveInRoom,insideRect} from '../engine/room-movement.js';
import {entranceBlocked} from '../passage-entrance.js';
import {passagesFor,passageCrossing,passageLanding,limitAtPassageWalls,worldAt} from '../walk-passages.js';
import {wardrobeStock,buyWardrobe,ownsWardrobe} from '../paper-doll.js';
import {characterStatus} from '../character-menu.js';
import {shopDoorFor,shopDoorCrossing} from '../shop-doors.js';

// Tests authored game rooms only. Simulate normal collision-limited movement,
// not browser/GPU input and not a real-world airport route.
const room=id=>id==='t2hall'?{bounds:tpeHallSpace.bounds,spawn:extraArrival}:liveAirportRegistry.owner(id).room;
const blocked=(id,x,z)=>entranceBlocked(id,x,z)||(id==='t2hall'?tpeHallBlocked(x,z):room(id).blocks?.some(b=>insideRect(b,x,z)));
const step=.145;
function advance(id,pos,dx,dz){
 const next={...pos},d=Math.hypot(dx,dz);
 if(d>0)moveInRoom(next,{x:dx/d,y:dz/d},d/4.35,room(id).bounds,4.35,p=>limitAtPassageWalls(id,p),(x,z)=>blocked(id,x,z));
 return next;
}
function approach(id,from,goal){
 assert.ok(!blocked(id,from.x,from.z),id+' blocked spawn');
 const q=[{i:0,j:0,p:from}], seen=new Set(['0,0']);
 for(let n=0;n<q.length;n++){
  const {i,j,p}=q[n];
  if(Math.hypot(p.x-goal.x,p.z-goal.z)<step*1.5){
   const next=advance(id,p,goal.x-p.x,goal.z-p.z);
   if(Math.hypot(next.x-goal.x,next.z-goal.z)<1e-6&&!passageCrossing(id,p,next))return next;
  }
  for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const a=i+di,b=j+dj,key=a+','+b;
   if(seen.has(key))continue;
   const target={x:from.x+a*step,z:from.z+b*step};
   if(!insideRect(room(id).bounds,target.x,target.z))continue;
   const next=advance(id,p,target.x-p.x,target.z-p.z);
   if(Math.hypot(next.x-target.x,next.z-target.z)>1e-6||passageCrossing(id,p,next))continue;
   seen.add(key);q.push({i:a,j:b,p:next});
  }
 }
 assert.fail(id+' no walkable public approach');
}
function walkThrough(id,from,edge){
 let p=approach(id,from,worldAt(edge,-.55));
 for(let n=0;n<7;n++){
  const next=advance(id,p,edge.axis==='x'?edge.dir*step:0,edge.axis==='z'?edge.dir*step:0);
  const cross=passageCrossing(id,p,next);
  if(cross){
   assert.equal(cross,edge,'wrong door');
   const landed=passageLanding(cross,cross.center);
   assert.ok(insideRect(room(cross.to).bounds,landed.x,landed.z));
   assert.ok(!blocked(cross.to,landed.x,landed.z),'blocked landing');
   return landed;
  }
  p=next;
 }
 assert.fail(id+' door could not be crossed through movement');
}
const publicLevels=['t2hall',tpePublicDining,tpeNorthDeck,tpeSouthDeck,t2PublicB1,t2PublicB2];
for(const id of publicLevels)test('public room can reach each adjacent public floor from spawn and returned landing: '+id,()=>{
 const edges=passagesFor(id).filter(edge=>publicLevels.includes(edge.to));
 for(const edge of edges){
  const landed=walkThrough(id,room(id).spawn,edge);
  const back=passagesFor(edge.to).find(p=>p.to===id&&Boolean(p.escalator)===Boolean(edge.escalator));
  assert.ok(back);
  const returned=walkThrough(edge.to,landed,back);
  for(const alternative of edges)walkThrough(id,returned,alternative);
 }
});

for(const [id,point] of [[tpePublicDining,tpeDiningShopPoint],[t2PublicB2,tpeB2DiningShopPoint]])test('public dining threshold opens from a walkable approach: '+id,()=>{
 const door=shopDoorFor(id,point);
 for(const x of [door.x-.4,door.x,door.x+.4]){
  const before=approach(id,taoyuanPublicUpperRooms[id].spawn,{x,z:door.z+.18});
  const after=advance(id,before,0,-.30);
  assert.equal(shopDoorCrossing(id,before,after,[point]),point);
 }
 if(id===tpePublicDining){
  const s=room(id).terminalSpace;
  assert.deepEqual([s.fixture('dining-retail').x,s.fixture('dining-retail').z],[point.x,point.z]);
  for(const x of [point.x-.5,point.x,point.x+.5])for(const z of [point.z-.45,point.z,point.z+.45])
   assert.ok(!blocked(id,x,z),'shop needs clearance from the atrium edge and fixtures');
 }
});

test('walk up public escalator, buy from each 4F shop, see inventory and walk back down',()=>{
 const up=passagesFor('t2hall').find(e=>e.escalator&&e.to===tpePublicDining);
 const down=passagesFor(tpePublicDining).find(e=>e.escalator&&e.to==='t2hall');
 let p=walkThrough('t2hall',room('t2hall').spawn,up);
 const state={coins:100};
 for(const point of tpeDiningShopPoints){
  const door=shopDoorFor(tpePublicDining,point);
  const before=approach(tpePublicDining,p,{x:door.x,z:door.z+.18});
  p=advance(tpePublicDining,before,0,-.30);
  assert.equal(shopDoorCrossing(tpePublicDining,before,p,tpeDiningShopPoints),point);
  const item=wardrobeStock(point.shop.key).find(i=>!ownsWardrobe(state,i.id));
  assert.ok(item,point.shop.key);
  const balance=state.coins;
  assert.equal(buyWardrobe(state,point.shop.key,item.id),'purchased');
  assert.equal(state.coins,balance-item.price);
  assert.ok(characterStatus(state).items.some(i=>i.id===item.id));
 }
 walkThrough(tpePublicDining,p,down);
});
