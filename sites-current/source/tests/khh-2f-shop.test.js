import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {liveAirportRegistry} from '../airports/registry.js';
import {khh2fShop as shop,khh2fShopPoint as point,khh2fShopBlocks} from '../airports/kaohsiung-2f-shop.js';
import {shopDoorCrossing} from '../shop-doors.js';
import {insideRect,moveInRoom} from '../engine/room-movement.js';
import {buyWardrobe,wardrobeStock,ownsWardrobe} from '../paper-doll.js';

const zone='khh-arrival-corridor',room=liveAirportRegistry.owner(zone).room;
const block=(x,z)=>room.blocks.some(b=>insideRect(b,x,z));
test('open 2F shop is reachable only from the side recess and never intercepts through traffic',()=>{
 assert.ok(room.points.includes(point));
 const x=shop.thresholdX,z=point.z;
 assert.equal(shopDoorCrossing(zone,{x:x-.09,z},{x:x+.15,z},room.points),point);
 assert.equal(shopDoorCrossing(zone,{x:x+.15,z},{x:x-.09,z},room.points),null,'going back does not reopen');
 assert.equal(shopDoorCrossing(zone,{x:x-.09,z:z+1},{x:x-.09,z:z-1},room.points),null,'walking the corridor does not stop');
 const p={x:0,z};
 for(let i=0;i<100;i++)moveInRoom(p,{x:1,y:0},1/60,room.bounds,4.2,null,block);
 assert.ok(p.x>point.x,'can step inside the shop, not merely see it');
 for(const zz of [6,-5.8,-15.3,-20,-26,-33,-36]){
  assert.ok(block(5.7,zz),'east wing must not allow a shortcut around the playable stairs');
 }
 for(let zz=5.2;zz>-37.4;zz-=.12)assert.ok(!block(0,zz),'shop must not affect the center walkway');
 for(const b of khh2fShopBlocks)assert.ok(b.minX>shop.thresholdX&&b.maxX<=room.bounds.maxX);
});
test('shop uses the existing catalog, wallet, and backpack ownership',()=>{
 const stock=wardrobeStock(shop.key),state={coins:60};
 assert.equal(stock.length,3);
 const item=stock[0];
 assert.equal(buyWardrobe(state,shop.key,item.id),'purchased');
 assert.ok(ownsWardrobe(state,item.id));assert.equal(state.coins,60-item.price);
 assert.equal(buyWardrobe(state,shop.key,item.id),'owned');
 assert.equal(state.coins,60-item.price);
});
test('east wall does not span the shop opening; shop cuts away its roof from high camera',()=>{
 const g=new T.Group();
 const box=(p,c,x,y,z,w,h,d)=>{const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c}));mesh.position.set(x,y,z);p.add(mesh);return mesh;};
 const sign=(p,title,x,y,z)=>{const m=new T.Object3D();m.position.set(x,y,z);p.add(m);return m;};
 const texture=(w,h,paint)=>{const fake=new Proxy({},{get:()=>()=>({addColorStop(){}}),set:()=>true});paint(fake,w,h);return new T.Texture();};
 const a=room.decorate({T,g,box,sign,own:x=>x,texture});
 g.updateMatrixWorld(true);
 const cut=g.getObjectByName('KHH 2F shop · removable soffit'),east=g.getObjectByName('2F · east scenic wall');
 assert.ok(cut&&east);
 for(const child of east.children.filter(o=>o.isMesh)){
  const b=new T.Box3().setFromObject(child);
  assert.ok(b.max.z<=shop.minZ+.03||b.min.z>=shop.maxZ-.03,child.name+' blocks storefront');
 }
 a.view({x:0,y:0,z:point.z},{x:0,y:1.29,z:point.z});assert.equal(cut.visible,true);
 a.view({x:0,y:0,z:point.z},{x:9,y:7.3,z:point.z});assert.equal(cut.visible,false);
});
