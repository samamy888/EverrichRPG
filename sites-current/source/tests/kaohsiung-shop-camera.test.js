import test from 'node:test';
import assert from 'node:assert/strict';
import {baseShopView,frontShopView,isShopCameraZone,isOrbitCameraAvailable,blocksOrbitSight,dragShopView,cameraRelativeInput,behindShopCamera} from '../airports/kaohsiung-shop-camera.js';
import {liveAirportRegistry} from '../airports/registry.js';
import {moveInRoom} from '../engine/room-movement.js';
const near=(a,b)=>Math.abs(a-b)<1e-8;
test('only the two wings get the storefront shortcut; each baseline retains its own angle',()=>{
 assert.ok(isShopCameraZone('khh-east')&&isShopCameraZone('khh-lounge'));
 assert.ok(!isShopCameraZone('khh-airside-u')&&!isShopCameraZone('khh-checkin'));
 assert.ok(near(Math.abs(baseShopView('khh-east').yaw-baseShopView('khh-lounge').yaw),Math.PI));
});
test('front view points toward the selected storefront side and up follows the screen',()=>{
 const shops=[{shop:{dir:1},x:1,z:2},{shop:{dir:-1},x:1,z:-2}];
 const pos={x:1,z:1};
 const direct=frontShopView(shops,pos), opposite=frontShopView(shops,pos,-direct.facing);
 assert.equal(direct.facing,1);assert.equal(opposite.facing,-1);
 for(const v of [direct,opposite]){
  const {x,z}=cameraRelativeInput(0,-1,v.yaw);
  assert.ok(near(x,0)&&near(z,v.facing));
 }
});
test('manual yaw passes through a full circle, speed stays bounded, and pitch stays within the usable range',()=>{
 const v=baseShopView('khh-lounge');
 const a=dragShopView(v,1,1,10),b=dragShopView(v,-1,-1,10);
 assert.ok(a.yaw>=-Math.PI&&a.yaw<=Math.PI&&a.yaw!==v.yaw);
 assert.equal(a.height,5.8);assert.equal(b.height,17);
 const {x,z}=cameraRelativeInput(1,-1,1.24);
 assert.ok(near(Math.hypot(x,z),1));
});

test('cutaway is limited to whole scenery behind the avatar, and flips with the camera',()=>{
 const behind={min:{x:-2,z:-6},max:{x:4,z:-4}};
 const inFront={min:{x:-2,z:2.3},max:{x:4,z:6}};
 const p={x:0,z:0};
 assert.equal(behindShopCamera(behind,p,Math.PI,1.72),true);
 assert.equal(behindShopCamera(inFront,p,Math.PI,1.72),false);
 assert.equal(behindShopCamera(inFront,p,0,1.72),true);
 assert.equal(behindShopCamera({min:{x:-3,z:-6},max:{x:3,z:4}},p,Math.PI,1.72),false);
});


test('all zones in both airports can orbit; only temporary travel and menus pause input',()=>{
 for(const airport of ['khh','tpe']){
  const ids=Object.keys(liveAirportRegistry.airport(airport).rooms);
  assert.ok(ids.length>=10);
  for(const zone of ids){
   assert.ok(isOrbitCameraAvailable({}),zone);
   const start=baseShopView(zone);
   const left=dragShopView(start,-.53,-.7,.1);
   assert.equal(left.mode,'orbit');
   assert.ok(left.height>start.height&&left.yaw<start.yaw,zone);
   assert.equal(left.radius,start.radius);
   assert.deepEqual(baseShopView(zone),start,zone+' reset');
  }
 }
 for(const k of ['dialog','passage','ride'])assert.equal(isOrbitCameraAvailable({[k]:true}),false);
 assert.equal(baseShopView('north').height,20);
 assert.ok(dragShopView(baseShopView('north'),1,0,.5).height===20);
});

test('at 180° forward follows the screen without bypassing a wall',()=>{
 const v=cameraRelativeInput(0,-1,Math.PI), p={x:0,z:0};
 const out={x:v.x,y:v.z};
 const b={minX:-2,maxX:2,minZ:-2,maxZ:2};
 const block=(x,z)=>z>.15;
 assert.ok(moveInRoom(p,out,.03,b,4.35,null,block)>.12);
 assert.ok(near(moveInRoom(p,out,.03,b,4.35,null,block),0));
 assert.ok(p.z>0&&p.z<.15);
});

test('orbit hides a roof or wall only if it intersects the player sightline',()=>{
 const aim={x:0,y:.65,z:0},eye={x:0,y:13,z:18};
 const roof={min:{x:-6,y:3,z:2},max:{x:6,y:3.2,z:9}};
 const side={min:{x:6,y:0,z:2},max:{x:7,y:14,z:9}};
 const behind={min:{x:-2,y:0,z:-5},max:{x:2,y:8,z:-4}};
 const wall={min:{x:-1,y:0,z:2.9},max:{x:1,y:4,z:3.0}};
 const floor={min:{x:-10,y:-.15,z:-10},max:{x:10,y:.02,z:10}};
 assert.equal(blocksOrbitSight(roof,aim,eye),true);
 assert.equal(blocksOrbitSight(wall,aim,eye),true);
 for(const piece of [side,behind,floor])assert.equal(blocksOrbitSight(piece,aim,eye),false);
 assert.equal(blocksOrbitSight(roof,aim,{...eye,z:-18}),false);
});
