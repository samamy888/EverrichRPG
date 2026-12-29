import {extensionBlocked} from '../airports/taoyuan-long-wings.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {nearbyFixture} from '../engine/npc-interaction.js';
import {hudAction} from '../hud-actions.js';
import {c5StreetBlocked} from '../airports/taoyuan-c5-street.js';
import {tpePublicDining,tpeDiningShopPoint} from '../airports/taoyuan-public-upper.js';
import {shopDoorFor,shopDoorCrossing} from '../shop-doors.js';
import {insideRect,moveInRoom} from '../engine/room-movement.js';
import {bounds,isBlocked} from '../route.js';
import {entranceBlocked} from '../passage-entrance.js';
import {retailOffset} from '../airports/taoyuan-central-layout.js';
import {t2Islands,islandBounds} from '../t2-photo-architecture.js';
import {wardrobeStock} from '../paper-doll.js';
import {retailFixtures} from './support/retail-fixtures.mjs';
import {districtMapOptions,mapDistrictTrip} from '../district-travel.js';
import {taxiTrip} from '../island-home.js';

test('every registered retail counter has a walkable entry or interaction and catalog stock',()=>{
 const fixtures=retailFixtures();
 assert.ok(fixtures.length>=26,'both airports, including T1 and B2, must remain represented');
 for(const {mode,room,point,points:shops,key} of fixtures){
   const door=shopDoorFor(mode,point);
   if(mode==='tpe-t1-departure-control'&&key==='tpe-t1-travel'){
    // Open counter, not a shop with an enclosed doorway. Test its actual proximity interaction.
    assert.equal(door,null);
    const blocked=(x,z)=>room.blocks.some(b=>insideRect(b,x,z));
    const p={x:point.x,z:point.z+.9};
    assert.ok(!blocked(p.x,p.z)&&!blocked(point.x,point.z),key);
    moveInRoom(p,{x:0,y:-1},.08,room.bounds,4.2,null,blocked);
    assert.equal(nearbyFixture(shops,p,blocked),point,key);
    assert.ok(hudAction(point));assert.ok(wardrobeStock(key).length,key);
    continue;
   }
   assert.ok(door,key);
   const axis=door.axis??'z';
   const side=axis==='x'?'z':'x';
   const at=(f,lateral=0)=>({...{x:door.x,z:door.z},[axis]:door[axis]+door.dir*f,[side]:door[side]+lateral});
   const p=at(-.15),blocked=(x,z)=>extensionBlocked(mode,x,z)||(room.blocks??[]).some(b=>insideRect(b,x,z))||isBlocked(mode,x,z)||(['atrium','gateWalk'].includes(mode)&&entranceBlocked(mode,x,z,false))||(mode==='atrium'&&insideRect(islandBounds(t2Islands.terminal),x-retailOffset,z))||(mode==='gateWalk'&&c5StreetBlocked(x,z));
   assert.ok(!blocked(p.x,p.z)&&!blocked(point.x,point.z),key);
   moveInRoom(p,{x:axis==='x'?door.dir:0,y:axis==='z'?door.dir:0},.08,room.bounds??bounds[mode],4.2,null,blocked);
   assert.equal(shopDoorCrossing(mode,at(-.15),p,shops),point,key);
   assert.equal(shopDoorCrossing(mode,p,at(-.15),shops),null,key);
   // Repeated approach, standing, parallel motion and missed doorway must not open it.
   assert.equal(shopDoorCrossing(mode,p,at(.24),[point]),null,key);
   assert.equal(shopDoorCrossing(mode,p,p,[point]),null,key);
   assert.equal(shopDoorCrossing(mode,at(-.12,-.5),at(-.12,.5),[point]),null,key);
   assert.equal(shopDoorCrossing(mode,at(-.125,door.half+.08),at(.125,door.half+.08),[point]),null,key);
   assert.ok(wardrobeStock(key).length,key);
 }
 assert.ok(fixtures.some(f=>f.mode===tpePublicDining&&f.point===tpeDiningShopPoint));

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
