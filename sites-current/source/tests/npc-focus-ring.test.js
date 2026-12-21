import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three/webgpu';
import {npcRingArc,npcRingAnchor,interactionRingAnchor,createNpcFocusRing} from '../engine/npc-focus-ring.js';
import {interactionTarget} from '../engine/npc-interaction.js';
import {newcomerGuide,taoyuanNewcomerGuide,tutorialCheckinStaff} from '../onboarding.js';
import {journeyPoints} from '../airports/khh-journey.js';
import {createKaohsiungAirport} from '../airports/kaohsiung.js';
import {departureStaff} from '../airports/kaohsiung-departure.js';
test('selected NPC ring sticks to the actual feet and not the fixture interaction point',()=>{
 const traveler={x:1.5,z:2,floorY:2.5,name:'旅客'};
 assert.equal(npcRingAnchor(interactionTarget(null,traveler,{x:1,z:1})),traveler);
 assert.equal(npcRingAnchor({id:'khh-npc-traveler'},traveler),traveler);
 assert.equal(npcRingAnchor(newcomerGuide),newcomerGuide);
 assert.equal(npcRingAnchor(taoyuanNewcomerGuide),taoyuanNewcomerGuide);
 assert.deepEqual(npcRingAnchor(journeyPoints.checkin),tutorialCheckinStaff);
 assert.deepEqual(npcRingAnchor(journeyPoints.guard),departureStaff.security);
 assert.deepEqual(npcRingAnchor(journeyPoints.passport),departureStaff.passport);
 const info=npcRingAnchor(journeyPoints.info);
 assert.ok(createKaohsiungAirport().rooms['khh-checkin'].crowd.some(p=>p.x===info.x&&p.z===info.z));
 assert.equal(npcRingAnchor({id:'khh-retail',x:1,z:1}),null);
 assert.equal(npcRingAnchor({id:'starter-task-guide',x:1,z:1}),null);
});
test('one ground marker follows its target, breathes smoothly, and respects reduced motion',()=>{
 const ring=createNpcFocusRing(T),{group}=ring,anchor={x:4,z:-2,floorY:3};
 assert.equal(group.visible,false);
 assert.equal(group.children.length,4);
 assert.ok(group.children.every(c=>c.geometry.parameters.thetaLength===npcRingArc&&c.material.depthTest));
 ring.update(anchor,0);const angle=group.rotation.y,initial=group.children.at(-1).material.opacity;
 assert.ok(group.visible);assert.deepEqual(group.position.toArray(),[4,3.025,-2]);
 ring.update({...anchor,x:3},1.5);assert.equal(group.position.x,3);
 assert.ok(group.children.at(-1).material.opacity>initial);
 assert.ok(Math.abs(group.rotation.y-angle-Math.PI/2)<1e-9);
 ring.update(anchor,6);assert.equal(group.rotation.y,angle);
 ring.update(anchor,4,true);const steady=group.children.at(-1).material.opacity;
 ring.update(anchor,3,true);assert.equal(group.rotation.y,angle);assert.equal(group.children.at(-1).material.opacity,steady);
 ring.update(null,9);assert.equal(group.visible,false);
});

test('selection ring marks the reachable seat or shop at the current floor, never plain decor',()=>{
 const point={id:'fixture-seat',x:1.2,z:-3,seat:{x:.4,z:-3,y:3.7}};
 assert.deepEqual(interactionRingAnchor(point,null,3),{x:1.2,z:-3,floorY:3});
 assert.deepEqual(interactionRingAnchor({id:'khh-retail',shop:{key:'arrivals'},x:1,z:2},null,0),{x:1,z:2,floorY:0});
 const peer={x:5,z:4,floorY:2};
 assert.equal(interactionRingAnchor({id:'online-player-card',peer},null,0),peer);
 assert.equal(interactionRingAnchor({id:'plant',x:3,z:2},null,0),null);
});
