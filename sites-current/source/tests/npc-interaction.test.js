import test from 'node:test';
import assert from 'node:assert/strict';
import {travelerTalkReach,travelerCanTalk,nearbyFixture,nearbyQuestFixture,interactionTarget} from '../engine/npc-interaction.js';
import {nearestTraveler} from '../airports/traveler-dialogue.js';
import {newcomerGuide} from '../onboarding.js';
import {journeyPoints} from '../airports/khh-journey.js';

const origin={x:0,z:0},open=()=>false;
const wall=(x,z)=>x>.81&&x<1.13&&Math.abs(z)<.35;
test('walkers can chat at the longer distance, but not through a barrier',()=>{
 const guest={x:1.78,z:0,name:'旅客'},outer={x:2.04,z:0,name:'較遠的旅客'};
 assert.equal(nearestTraveler([guest],origin),null);
 assert.equal(nearestTraveler([outer,guest],origin,{radius:travelerTalkReach,canTalk:p=>travelerCanTalk(origin,p,open)}),guest);
 assert.equal(nearestTraveler([outer,guest],origin,{radius:travelerTalkReach,canTalk:p=>travelerCanTalk(origin,p,wall)}),null);
 assert.equal(nearestTraveler([outer],origin,{radius:travelerTalkReach}),null);
});
test('service staff and guides receive a boost, but not shops or passage triggers',()=>{
 assert.equal(nearbyFixture([newcomerGuide],{x:.55,z:1.13},open),newcomerGuide);
 for(const desk of [journeyPoints.checkin,journeyPoints.guard,journeyPoints.passport,journeyPoints.info]){
  assert.equal(nearbyFixture([desk],{x:desk.x,z:desk.z+1.42},open),desk);
 }
 const counter={...journeyPoints.checkin,x:1.55,z:0};
 assert.equal(nearbyFixture([counter],origin,wall),null);
 assert.equal(nearbyFixture([{id:'khh-retail',x:1.55,z:0,radius:.7}],origin,open),null);
 assert.equal(nearbyFixture([{id:'passage',x:.25,z:0,radius:2}],origin,open),null);
});
test('nearby NPC competition respects distance and keeps the correct quest traveler',()=>{
 const quest={id:'khh-npc-traveler',x:.95,z:0},ordinary={x:1.05,z:0,name:'普通旅客'},named={x:1.22,z:0,quest:'luggage-tag',name:'林映禾'};
 assert.equal(interactionTarget(quest,ordinary,origin),quest);
 assert.equal(interactionTarget(quest,named,origin).traveler,named);
 assert.equal(interactionTarget({...quest,x:1.9},ordinary,origin).traveler,ordinary);
 assert.equal(interactionTarget(null,ordinary,origin).traveler,ordinary);
});

test('reachable yellow task point wins without letting unrelated fixtures or walls steal it',()=>{
 const task={id:'tpe-t1-board-b',x:1.6,z:0,radius:1.63},visitor={id:'fixture-tpe-gate',x:.26,z:0,radius:1};
 assert.equal(nearbyQuestFixture([visitor,task],[{...task,kind:'route'}],origin,open),task);
 assert.equal(nearbyQuestFixture([visitor,task],[{...task,kind:'route'}],origin,wall),null);
 assert.equal(nearbyQuestFixture([visitor,task],[{...task,x:9}],origin,open),null);
 assert.equal(nearbyQuestFixture([visitor,task],[],origin,open),null);
 const moved={id:'khh-npc-traveler',x:1.6,z:0,radius:2};
 assert.equal(nearbyQuestFixture([moved],[moved],origin,open),null);
});
