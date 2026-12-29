import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as T from 'three';
import {airportSession,liveAirportRegistry} from '../airports/registry.js';
import {airportMapJump} from '../airport-map-jump.js';
import {tpeCheckpoint,tpeCheckpointPoints,tpeCheckpointRoom} from '../airports/taoyuan-checkpoint.js';
import {tpePoints,tpeJourneyMarker} from '../airports/taoyuan-journey.js';
import {passageLanding,passagesFor,worldAt,passageCrossing} from '../walk-passages.js';
import {insideRect} from '../engine/room-movement.js';
import {dressTpeCheckpoint} from '../airports/taoyuan-checkpoint-art.js';
test('public check-in, checkpoint and airside atrium are distinct and walkable in sequence',()=>{
 assert.equal(liveAirportRegistry.owner(tpeCheckpoint).room,tpeCheckpointRoom);
 assert.equal(passagesFor('t2hall').find(p=>p.to==='atrium'),undefined);
 assert.deepEqual(passagesFor(tpeCheckpoint).map(p=>p.to),['t2hall','atrium']);
 for(const p of passagesFor(tpeCheckpoint)){
  assert.equal(passageCrossing(tpeCheckpoint,worldAt(p,-.5),worldAt(p,.1)),p);
  const q=passagesFor(p.to).find(x=>x.to===tpeCheckpoint);
  const land=passageLanding(q,q.center);
  assert.ok(insideRect(tpeCheckpointRoom.bounds,land.x,land.z));
  assert.ok(!tpeCheckpointRoom.blocks.some(b=>insideRect(b,land.x,land.z)));
 }
 assert.deepEqual(airportSession.points('t2hall',{},[]),[tpePoints.checkin]);
 assert.deepEqual(airportSession.points(tpeCheckpoint,{},[]),tpeCheckpointPoints);
});
test('formal mode requires pass, then security, then verification before the exit; debug still lets you explore',()=>{
 const state={gameplayMode:'formal',tpeJourney:'new'};
 const step=(from,to)=>airportSession.route({from,to,state,via:'walk'});
 assert.ok(!step('t2hall',tpeCheckpoint).allowed);
 assert.equal(airportSession.interaction('t2hall',tpePoints.screen,state),null);
 state.tpeJourney=airportSession.interaction('t2hall',tpePoints.checkin,state).action.patch.tpeJourney;
 assert.ok(step('t2hall',tpeCheckpoint).allowed);
 assert.equal(tpeJourneyMarker(tpeCheckpoint,state.tpeJourney).x,tpePoints.screen.x);
 assert.ok(!step(tpeCheckpoint,'atrium').allowed);
 assert.ok(airportMapJump({from:tpeCheckpoint,to:'gateWalk',state}).allowed);
 assert.equal(airportSession.interaction(tpeCheckpoint,tpePoints.passport,state).action,null);
 state.tpeJourney=airportSession.interaction(tpeCheckpoint,tpePoints.screen,state).action.patch.tpeJourney;
 assert.equal(tpeJourneyMarker(tpeCheckpoint,state.tpeJourney).x,tpePoints.passport.x);
 assert.ok(!step(tpeCheckpoint,'atrium').allowed);
 state.tpeJourney=airportSession.interaction(tpeCheckpoint,tpePoints.passport,state).action.patch.tpeJourney;
 assert.ok(step(tpeCheckpoint,'atrium').allowed);
 assert.ok(airportSession.route({from:tpeCheckpoint,to:'atrium',state:{gameplayMode:'debug',tpeJourney:'new'},via:'walk'}).allowed);
});
test('decorated game room contains no floor-level meshes inside the checkpoint circulation path',()=>{
 const root=new T.Group();
 const box=(g,_color,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d));m.position.set(x,y,z);g.add(m);return m;};
 const sign=(g,text,x,y,z,w)=>{const m=box(g,0xffffff,x,y,z,w,.24,.028);m.name=text;return m;};
 dressTpeCheckpoint({T,g:root,box,disc:box,sphere:box,sign});
 let count=0;
 root.updateMatrixWorld(true);
 const aisle=new T.Box3(new T.Vector3(-1.40,.10,-10.8),new T.Vector3(1.9,1.8,10.8));
 root.traverse(o=>{if(!o.isMesh)return;count++;assert.ok(!new T.Box3().setFromObject(o).intersectsBox(aisle),o.name);});
 assert.ok(count>=50);
});
