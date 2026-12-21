import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {islandTaxiFor,enterIslandHome,leaveIslandHome,isIslandHome} from '../island-home.js';
import {liveAirportRegistry} from '../airports/registry.js';
import {starterDestinations,readStarterProfile} from '../starter-profile.js';
import {nearbyFixture} from '../engine/npc-interaction.js';
import {insideRect} from '../engine/room-movement.js';
import {hudAction} from '../hud-actions.js';

test('yellow taxis on the public 1F and 3F curb can be used without crossing into vehicle geometry',()=>{
 for(const zone of ['khh-curb','khh-pickup']){
  const {room}=liveAirportRegistry.owner(zone),point=islandTaxiFor(zone),player={x:point.x,z:point.z-.28};
  assert.ok(room.points.includes(point),zone);
  assert.ok(insideRect(room.bounds,player.x,player.z),zone);
  const blocked=(x,z)=>room.blocks?.some(b=>insideRect(b,x,z))??false;
  assert.ok(!blocked(player.x,player.z),zone);
  assert.equal(nearbyFixture(room.points,player,blocked),point);
  assert.equal(hudAction(point),'搭計程車');
 }
 assert.equal(islandTaxiFor('khh-arrival-corridor'),null);
});
test('returning and resuming at home leaves tutorial, tasks, coins and outfit unchanged',()=>{
 const player={profilePhase:'settled',onboardingStage:'check-in',starterPractice:127,
  journey:{flight:'boarded'},expedition:{stage:'hall',runs:1},outfit:{bag:'tide-satchel'},coins:100};
 const before=structuredClone(player);
 assert.equal(enterIslandHome(player,'khh-arrival'),false);
 assert.equal(enterIslandHome({profilePhase:'training'},'khh-curb'),false);
 assert.ok(enterIslandHome(player,'khh-pickup'));
 assert.deepEqual(player,{...before,islandHome:true});
 const read=JSON.parse(JSON.stringify(player));
 Object.assign(read,readStarterProfile(read));
 assert.ok(isIslandHome(read));
 const airports=starterDestinations(liveAirportRegistry);
 assert.ok(airports.some(x=>x.id==='khh')&&airports.some(x=>x.id==='tpe'));
 assert.equal(leaveIslandHome(player,{id:'khh',zone:'khh-east'},airports),false);
 assert.ok(leaveIslandHome(player,airports.find(a=>a.id==='tpe'),airports));
 assert.deepEqual(player,before);
 const runtime=readFileSync(new URL('../game.js',import.meta.url),'utf8');
 assert.match(runtime,/const homeResume=isIslandHome\(state\);/);
 assert.match(runtime,/bootstrapIsland\?starterIslandId:airportSession/);
});
