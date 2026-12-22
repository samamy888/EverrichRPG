import test from 'node:test';
import assert from 'node:assert/strict';
import {liveAirportRegistry} from '../airports/registry.js';
import {c5BrowsePoint,c5StreetBlocked} from '../airports/taoyuan-c5-street.js';
import {tpePublicDining,tpeDiningShopPoint} from '../airports/taoyuan-public-upper.js';
import {shopDoorFor,shopDoorCrossing} from '../shop-doors.js';
import {insideRect,moveInRoom} from '../engine/room-movement.js';
import {bounds,isBlocked} from '../route.js';
import {entranceBlocked} from '../passage-entrance.js';
import {t2Islands,islandBounds} from '../t2-photo-architecture.js';
import {buyWardrobe,wardrobeStock,ownsWardrobe,setWardrobeEquipped} from '../paper-doll.js';
import {characterStatus} from '../character-menu.js';
import {catalogVisual} from '../item-catalog-ui.js';
import {districtMapOptions,mapDistrictTrip} from '../district-travel.js';
import {taxiTrip} from '../island-home.js';

const modes=['khh-arrival-corridor','khh-airside-u','khh-east','khh-lounge',tpePublicDining,'terminal','gateWalk'];
const terminalPoint={id:'shop',x:-4,z:-2.5};
const shopsIn=(mode,room)=>mode==='terminal'?[terminalPoint]:mode==='gateWalk'?[c5BrowsePoint]:room.points.filter(p=>p.shop);

test('21 retail counters have a walkable entrance and sell virtual items that reach the backpack',()=>{
 let count=0;
 for(const mode of modes){
  const room=liveAirportRegistry.owner(mode).room;
  const shops=shopsIn(mode,room);
  for(const point of shops){
   count++;
   const key=point.shop?.key??'terminal',door=shopDoorFor(mode,point);
   assert.ok(door,key);
   const axis=door.axis??'z';
   const at=f=>({...{x:door.x,z:door.z},[axis]:door[axis]+door.dir*f});
   const p=at(-.15),blocked=(x,z)=>(room.blocks??[]).some(b=>insideRect(b,x,z))||isBlocked(mode,x,z)||(['terminal','gateWalk'].includes(mode)&&entranceBlocked(mode,x,z,false))||(mode==='terminal'&&insideRect(islandBounds(t2Islands.terminal),x,z))||(mode==='gateWalk'&&c5StreetBlocked(x,z));
   assert.ok(!blocked(p.x,p.z)&&!blocked(point.x,point.z),key);
   moveInRoom(p,{x:axis==='x'?door.dir:0,y:axis==='z'?door.dir:0},.08,room.bounds??bounds[mode],4.2,null,blocked);
   assert.equal(shopDoorCrossing(mode,at(-.15),p,shops),point,key);
   assert.equal(shopDoorCrossing(mode,p,at(-.15),shops),null,key);
   const items=wardrobeStock(key);
   assert.ok(items.length,key);
   const state={coins:500};
   for(const product of items){
    const before=state.coins;
    assert.ok(catalogVisual(product.id)?.thumb,key);
    assert.equal(buyWardrobe(state,key,product.id),'purchased',key);
    assert.equal(state.coins,before-product.price,key);
    assert.ok(ownsWardrobe(state,product.id),key);
    assert.ok(characterStatus(state).items.some(i=>i.id===product.id),key);
    assert.equal(buyWardrobe(state,key,product.id),'owned',key);
    assert.equal(state.coins,before-product.price,key);
    if(!product.slot)assert.equal(setWardrobeEquipped(state,product.id,true),false,key);
   }
  }
 }
 assert.equal(count,21);
 assert.ok(shopsIn(tpePublicDining,liveAirportRegistry.owner(tpePublicDining).room).includes(tpeDiningShopPoint));
});

test('world map travel is separate from physical taxis, leads to public entry zones, and never overrides locked travel',()=>{
 const state={profilePhase:'settled'};
 assert.deepEqual(districtMapOptions(state,'khh-checkin').map(d=>d.id),['plaza','hq-street','starter-island']);
 assert.ok(!taxiTrip(state,'khh-checkin','plaza',{x:0,z:0}));
 assert.ok(mapDistrictTrip(state,'khh-checkin','plaza'));
 assert.ok(!mapDistrictTrip(state,'plaza','khh-east'));
 assert.ok(!mapDistrictTrip(state,'plaza','tpe-baggage-1f'));
 assert.ok(mapDistrictTrip(state,'plaza','starter-island'));
 assert.equal(state.islandHome,true);
 assert.ok(!mapDistrictTrip(state,'starter-island','hq-street',{guest:true}));
 assert.ok(mapDistrictTrip(state,'starter-island','hq-street'));
 assert.equal(state.islandHome,undefined);
 for(const from of ['forest','khh-tidelight-realm'])assert.equal(districtMapOptions(state,from).length,0,from);
 assert.equal(districtMapOptions({profilePhase:'training'},'starter-island').length,0);
 for(const from of ['tpe-arrival-2f','tpe-baggage-1f','khh-arrival-corridor'])assert.ok(districtMapOptions(state,from).length,from);
 const returning={...state,expedition:{stage:'cabin-back'},tpeJourney:'admitted'};
 assert.ok(mapDistrictTrip(returning,'tpe-baggage-1f','khh-curb'));
 assert.equal(returning.tpeJourney,'admitted');
 assert.equal(returning.expedition.stage,'cabin-back');
});
