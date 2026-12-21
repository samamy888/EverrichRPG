import test from 'node:test';
import assert from 'node:assert/strict';
import {shopDoorFor,shopDoorCrossing} from '../shop-doors.js';
import {retailPoints,retailBlocks} from '../airports/kaohsiung-retail.js';
import {airsideU,uShopPoints,uBlocks} from '../airports/kaohsiung-u.js';
import {insideRect,moveInRoom} from '../engine/room-movement.js';

test('each of 18 shop entrances opens upon walking through its mouth, not when passing, leaving or standing inside',()=>{
 const wings=['khh-east','khh-lounge'];
 const lists=[...wings.map(mode=>[mode,retailPoints(mode),retailBlocks(mode)]),[airsideU,uShopPoints,uBlocks],['terminal',[{id:'shop'}],[]]];
 let count=0;
 for(const [mode,points,blocks] of lists)for(const p of points){
  const d=shopDoorFor(mode,p),at=(f,lateral=0)=>({x:d.x+lateral,z:d.z+d.dir*f});
  const pos=at(-.125),allowed=(x,z)=>blocks.some(b=>insideRect(b,x,z));
  assert.ok(!allowed(pos.x,pos.z),p.h);
  moveInRoom(pos,{x:0,y:d.dir},.05,{minX:-100,maxX:100,minZ:-100,maxZ:100},4.35,null,allowed);
  assert.equal(shopDoorCrossing(mode,at(-.125),pos,points),p,p.h);
  assert.equal(shopDoorCrossing(mode,pos,at(.24),[p]),null);
  assert.equal(shopDoorCrossing(mode,pos,at(-.3),[p]),null);
  assert.equal(shopDoorCrossing(mode,pos,pos,[p]),null);
  assert.equal(shopDoorCrossing(mode,at(-.12,-.5),at(-.12,.5),[p]),null);
  assert.equal(shopDoorCrossing(mode,at(-.125,d.half+.08),at(.125,d.half+.08),[p]),null);
  count++;
 }
 assert.equal(count,18);
});
