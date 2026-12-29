import assert from 'node:assert/strict';
import test from 'node:test';
import {islandTaxiFor,enterIslandHome,leaveIslandHome,isIslandHome,resolveBootDestination} from '../island-home.js';
import {liveAirportRegistry,airportSession} from '../airports/registry.js';
import {starterDestinations,readStarterProfile,startOnIsland} from '../starter-profile.js';
import {mapResumeDestination} from '../airport-map-jump.js';
import {loadOnboardingStage} from '../onboarding.js';
import {issueStarterKit} from '../paper-doll.js';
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
 const player={profilePhase:'settled',onboardingStage:'complete',starterPractice:127,
  appearance:'female-campus',journey:{flight:'boarded',errand:'new'},expedition:{stage:'hall',runs:1},
  outfit:{bag:'tide-satchel'},wardrobeOwned:['tide-satchel'],coins:100,lastGameZone:'khh-pickup',mapResumeZone:'khh-pickup'};
 Object.assign(player,readStarterProfile(player),airportSession.normalize(player));
 assert.ok(issueStarterKit(player));
 const before=structuredClone(player);
 assert.equal(enterIslandHome(player,'khh-arrival'),false);
 assert.equal(enterIslandHome({profilePhase:'training'},'khh-curb'),false);
 assert.ok(enterIslandHome(player,'khh-pickup'));
 assert.deepEqual(player,{...before,islandHome:true});
 const read=JSON.parse(JSON.stringify(player));
 Object.assign(read,readStarterProfile(read),{onboardingStage:loadOnboardingStage(read)},airportSession.normalize(read));
 assert.equal(issueStarterKit(read),false);
 assert.ok(isIslandHome(read));
 assert.deepEqual(read,{...before,islandHome:true});
 const restoredMapZone=mapResumeDestination(read.lastGameZone,read.mapResumeZone);
 assert.equal(restoredMapZone,'khh-pickup');
 const bootstrapIsland=isIslandHome(read)||startOnIsland(read,new URLSearchParams());
 assert.equal(resolveBootDestination({bootstrapIsland,restoredMapZone,route:()=>assert.fail('Home must not attempt airport routing')}),'starter-island');
 assert.deepEqual(read,{...before,islandHome:true});
 const airports=starterDestinations(liveAirportRegistry);
 assert.ok(airports.some(x=>x.id==='khh')&&airports.some(x=>x.id==='tpe'));
 assert.equal(leaveIslandHome(player,{id:'khh',zone:'khh-east'},airports),false);
 assert.ok(leaveIslandHome(player,airports.find(a=>a.id==='tpe'),airports));
 assert.deepEqual(player,before);
});

test('ordinary airport boot prefers valid map resume, ignores stale or non-playable markers, and preserves tutorial bootstrap',()=>{
 const player={profilePhase:'settled',islandHome:false};
 const bootstrapIsland=isIslandHome(player)||startOnIsland(player,new URLSearchParams());
 assert.equal(bootstrapIsland,false);
 const route=()=>({destination:'khh-checkin'});
 assert.equal(resolveBootDestination({bootstrapIsland,restoredMapZone:mapResumeDestination('gateWalk','gateWalk'),route:()=>assert.fail('Valid map resume must not attempt airport routing')}),'gateWalk');
 for(const [saved,marker] of [['t2hall','gateWalk'],['forest','forest'],['void','void'],['t2hall',null]]){
  let calls=0;
  assert.equal(resolveBootDestination({bootstrapIsland,restoredMapZone:mapResumeDestination(saved,marker),route:()=>{calls++;return route()}}),'khh-checkin');
  assert.equal(calls,1);
 }
 for(const phase of ['new','training']){
  const training={profilePhase:phase};
  const bootstrapIsland=isIslandHome(training)||startOnIsland(training,new URLSearchParams());
  assert.equal(resolveBootDestination({bootstrapIsland,restoredMapZone:'gateWalk',route:()=>assert.fail('Tutorial bootstrap must not attempt airport routing')}),'starter-island');
 }
});
