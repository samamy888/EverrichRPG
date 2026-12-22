import {t1Arrival,t1Bag,t1Meet} from '../airports/taoyuan-journey.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import {airportSession,liveAirportRegistry} from '../airports/registry.js';
import {tpeCheckpoint,tpeArrivalLounge,tpeBaggageHall,tpeMeetingHall,tpePoints} from '../airports/taoyuan-journey.js';
import {starterDestinations,prepareStarterProfile,departStarterProfile,readStarterProfile,settleStarterArrival} from '../starter-profile.js';
import {recordStarterPractice,starterPracticeStatus} from '../starter-practice.js';
import {starterDeparturePoint,starterIslandNpcMode,starterIslandRoom,starterTaskGuide,atStarterStop} from '../starter-island.js';
import {islandTaxiFor,isIslandHome,taxiChoices,taxiTrip} from '../island-home.js';
import {insideRect} from '../engine/room-movement.js';
import {passageCrossing,passageLanding,passagesFor,worldAt} from '../walk-passages.js';
import {airportMapJump} from '../airport-map-jump.js';
import {heldQuestItems} from '../quest-items.js';

// Exercise the same domain adapters as game.js in one persisted player journey.
// Not a browser, a GPU render check, nor a test of the keyboard/touch event bindings.
const serialized=state=>JSON.parse(JSON.stringify(state));
const walkable=(room,p)=>insideRect(room.bounds,p.x,p.z)&&!room.blocks.some(b=>insideRect(b,p.x,p.z));
function canWalkTo(room,from,to,radius=.22){
 assert.ok(walkable(room,from),room.title+' has a blocked starting position');
 const step=.1,visited=new Set(),queue=[[0,0]];
 for(let i=0;i<queue.length;i++){
  const [dx,dz]=queue[i],x=from.x+dx*step,z=from.z+dz*step;
  if(Math.hypot(x-to.x,z-to.z)<radius)return true;
  for(const [a,b] of [[dx+1,dz],[dx-1,dz],[dx,dz+1],[dx,dz-1]]){
   const key=a+','+b;
   if(!visited.has(key)&&walkable(room,{x:from.x+a*step,z:from.z+b*step})){visited.add(key);queue.push([a,b]);}
  }
 }
 return false;
}
function cross(zone,destination,state){
 const edge=passagesFor(zone).find(p=>p.to===destination);
 assert.ok(edge,zone+' → '+destination+' is missing a walk passage');
 assert.equal(passageCrossing(zone,worldAt(edge,-.07),worldAt(edge,.025)),edge);
 const route=airportSession.route({from:zone,to:destination,via:'walk',state});
 assert.equal(route.allowed,true,zone+' → '+destination+': '+route.notice);
 assert.equal(route.destination,destination);
 return passageLanding(edge,edge.center);
}
const room=zone=>liveAirportRegistry.owner(zone).room;
function perform(state,zone,point,key,expectedStage,field='tpeJourney'){
 const available=airportSession.points(zone,state,room(zone).points??[]);
 const target=available.find(p=>p.id===point.id);
 assert.ok(target,zone+' has no '+point.id);
 const {action}=airportSession.interaction(zone,target,state);
 assert.equal(action?.key,key);
 const next={...state,...action.patch};
 assert.equal(next[field],expectedStage);
 return {state:next,destination:action.destination};
}

test('new player completes the formal T2 round trip from onboarding to island home',()=>{
 let state={...readStarterProfile(null),gameplayMode:'formal'};
 const destinations=starterDestinations(liveAirportRegistry);
 assert.equal(prepareStarterProfile(state,{appearance:'male-city',name:''}),false);
 assert.equal(prepareStarterProfile(state,{appearance:'male',name:'旅人小測'}),true);
 const stepIds=['move','perspective','camera','third','bag','accept','turnin'];
 assert.equal(departStarterProfile(state,'tpe',destinations,{atStop:true}),null);
 assert.equal(recordStarterPractice(state,'camera'),false,'camera cannot skip moving');
 for(const id of stepIds){
  assert.equal(starterPracticeStatus(state.starterPractice).id,id);
  assert.equal(recordStarterPractice(state,id),true);
  state=serialized(state);
 }
 assert.ok(canWalkTo(starterIslandRoom,starterIslandRoom.spawn,starterTaskGuide,starterTaskGuide.radius));
 assert.ok(canWalkTo(starterIslandRoom,starterTaskGuide,starterDeparturePoint,starterDeparturePoint.radius));
 assert.equal(atStarterStop(starterIslandRoom.spawn),false);
 assert.equal(departStarterProfile(state,'tpe',destinations,{atStop:atStarterStop(starterIslandRoom.spawn)}),null);
 const shuttle=departStarterProfile(state,'tpe',destinations,{atStop:atStarterStop(starterDeparturePoint)});
 assert.equal(shuttle.zone,'plaza');
 assert.equal(settleStarterArrival(state),true);
 assert.equal(state.profilePhase,'settled');
 const held=id=>heldQuestItems(state).some(p=>p.id===id);
 const doAction=(zone,point,key,stage)=>{
  const out=perform(state,zone,point,key,stage);
  state=serialized(out.state);return out.destination;
 };

 cross(shuttle.zone,'t2hall',state);
 assert.equal(airportMapJump({from:'t2hall',to:'gateWalk',state}).allowed,true);
 assert.equal(airportSession.interaction('gateWalk',tpePoints.gate,state).action,null,'map access never grants boarding');
 assert.equal(airportSession.interaction(tpeArrivalLounge,tpePoints.admit,state)?.action??null,null,'map access never grants arrival clearance');
 doAction('t2hall',tpePoints.checkin,'checkin','pass');
 assert.ok(held('quest-tpe-pass'),'check-in issues the inspectable pass');
 cross('t2hall',tpeCheckpoint,state);
 assert.equal(airportSession.interaction(tpeCheckpoint,tpePoints.passport,state).action,null);
 doAction(tpeCheckpoint,tpePoints.screen,'screen','screened');
 assert.equal(airportSession.route({from:tpeCheckpoint,to:'atrium',state,via:'walk'}).allowed,false);
 doAction(tpeCheckpoint,tpePoints.passport,'passport','cleared');
 cross(tpeCheckpoint,'atrium',state);
 cross('atrium','terminal',state);
 cross('terminal','gateWalk',state);
 doAction('gateWalk',tpePoints.gate,'board','boarded');
 const arrival=doAction('gateWalk',tpePoints.gate,'return','arrived');
 assert.equal(arrival,tpeArrivalLounge);
 assert.equal(airportSession.resume(state),tpeArrivalLounge,'refresh resumes at arrivals');
 assert.ok(canWalkTo(room(arrival),room(arrival).spawn,tpePoints.admit,.4));
 doAction(arrival,tpePoints.admit,'admit','admitted');
 const bagSpawn=cross(arrival,tpeBaggageHall,state);
 assert.ok(canWalkTo(room(tpeBaggageHall),bagSpawn,tpePoints.bag,.4));
 assert.equal(airportSession.resume(state),tpeBaggageHall);
 assert.equal(airportSession.route({from:tpeBaggageHall,to:tpeMeetingHall,state,via:'walk'}).allowed,false);
 doAction(tpeBaggageHall,tpePoints.bag,'bag','claimed');
 assert.ok(held('quest-tpe-suitcase'));
 const hallSpawn=cross(tpeBaggageHall,tpeMeetingHall,state);
 assert.ok(canWalkTo(room(tpeMeetingHall),hallSpawn,tpePoints.meet,.4));
 doAction(tpeMeetingHall,tpePoints.meet,'meet','complete');
 assert.equal(held('quest-tpe-suitcase'),false,'returning the bag removes it from inventory');
 const taxi=islandTaxiFor(tpeMeetingHall);
 assert.ok(canWalkTo(room(tpeMeetingHall),tpePoints.meet,taxi,.4),'the taxi can be walked to from the meeting desk');
 assert.ok(taxiChoices(tpeMeetingHall).some(d=>d.id==='starter-island'));
 assert.equal(taxiTrip(state,tpeMeetingHall,'starter-island',hallSpawn),false,'must reach the taxi');
 assert.equal(taxiTrip(state,tpeMeetingHall,'starter-island',taxi),true);
 state=serialized(state);
 assert.ok(isIslandHome(state));
 assert.equal(starterIslandNpcMode(true,false,true),'butler');
});

test('formal T1 arrives from the 1F curb, screens on 3F, and reaches both gate wings',()=>{
 const state={profilePhase:'settled',startAirport:'tpe',gameplayMode:'formal',tpeJourney:'new'};
 const curb='tpe-t1-curb',hall='t1hall',control='tpe-t1-departure-control';
 const firstDoor=passagesFor(curb).find(p=>p.to===hall);
 assert.ok(firstDoor&&firstDoor.kind!=='lift','curb and T1 check-in must both be on 1F');
 cross(curb,hall,state);
 const lift=passagesFor(hall).find(p=>p.to===control);
 const down=passagesFor(control).find(p=>p.to===hall);
 assert.ok(lift&&lift.kind==='lift','walk to a lift from 1F check-in to the 3F checkpoints');
 assert.ok(down&&down.kind==='lift','the lift must be usable in the other direction');
 assert.deepEqual([lift.fromFloor,lift.toFloor],['1F','3F']);
 assert.deepEqual([down.fromFloor,down.toFloor],['3F','1F']);
 for(const wing of ['t1a','t1gates'])assert.equal(airportMapJump({from:hall,to:wing,state}).allowed,true);
 assert.equal(airportSession.route({from:hall,to:control,state,via:'walk'}).allowed,false);
 for(const [zone,id,key,next] of [
  [hall,'tpe-t1-checkin','checkin','pass'],
  [control,'tpe-t1-screen','screen','screened'],
  [control,'tpe-t1-passport','passport','cleared'],
 ]){
  const point=airportSession.points(zone,state,room(zone).points??[]).find(p=>p.id===id);
  assert.ok(point,zone+' has no '+id);
  const {action}=airportSession.interaction(zone,point,state);
  assert.equal(action?.key,key);
  Object.assign(state,serialized(action.patch));
  assert.equal(state.tpeT1Departure,next);
  assert.equal(state.tpeJourney,'new','T1 departure does not grant T2 progress');
  if(key==='checkin'){
   assert.ok(heldQuestItems(state).some(item=>item.id==='quest-tpe-t1-pass'));
   cross(hall,control,state);
  }
 }
 for(const [wing,id] of [['t1a','tpe-t1-board-a'],['t1gates','tpe-t1-board-b']]){
  cross(control,wing,state);
  let traveler=serialized(state);
  const action=(zone,point,key,stage)=>{
   const out=perform(traveler,zone,point,key,stage,'tpeT1Departure');
   traveler=serialized(out.state);
   assert.equal(traveler.tpeJourney,'new');
   return out.destination;
  };
  action(wing,{id},'board','boarded');
  assert.equal(action(wing,{id},'return','arrived'),t1Arrival);
  assert.equal(airportSession.resume(traveler),t1Arrival);
  action(t1Arrival,tpePoints.admit,'admit','admitted');
  cross(t1Arrival,t1Bag,traveler);
  assert.equal(airportSession.route({from:t1Bag,to:t1Meet,state:traveler,via:'walk'}).allowed,false);
  action(t1Bag,tpePoints.bag,'bag','claimed');
  assert.ok(heldQuestItems(traveler).some(item=>item.id==='quest-tpe-suitcase'));
  cross(t1Bag,t1Meet,traveler);
  action(t1Meet,tpePoints.meet,'meet','complete');
  assert.ok(!heldQuestItems(traveler).some(item=>item.id==='quest-tpe-suitcase'));
  cross(t1Meet,curb,traveler);
  assert.ok(taxiTrip(traveler,curb,'starter-island',islandTaxiFor(curb)));
  assert.ok(isIslandHome(traveler));
 }
});
