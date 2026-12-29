import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as T from 'three';
import {airportSession,liveAirportRegistry} from '../airports/registry.js';
import {airportMapJump} from '../airport-map-jump.js';
import {tpeCheckpoint,tpeCheckpointPoints,tpeCheckpointRoom} from '../airports/taoyuan-checkpoint.js';
import {tpePoints,tpeJourneyMarker} from '../airports/taoyuan-journey.js';
import {passageLanding,passagesFor,worldAt,passageCrossing} from '../walk-passages.js';
import {insideRect} from '../engine/room-movement.js';
import {tpeCheckpointRows,tpeCheckpointPosts,tpeCheckpointEntries,tpeCheckpointBounds} from '../airports/taoyuan-checkpoint-layout.js';
import {tpeHallSecurityDoors,tpeHallLayout,tpeHallBlocked} from '../tpe-hall-layout.js';
import {dressTpeCheckpoint} from '../airports/taoyuan-checkpoint-art.js';
test('public check-in, checkpoint and airside atrium are distinct and walkable in sequence',()=>{
 assert.equal(liveAirportRegistry.owner(tpeCheckpoint).room,tpeCheckpointRoom);
 assert.equal(passagesFor('t2hall').find(p=>p.to==='atrium'),undefined);
 assert.deepEqual(passagesFor(tpeCheckpoint).map(p=>p.to),['t2hall','t2hall','atrium']);
 for(const p of passagesFor(tpeCheckpoint)){
  assert.equal(passageCrossing(tpeCheckpoint,worldAt(p,-.5),worldAt(p,.1)),p);
  const q=passagesFor(p.to).find(x=>x.to===tpeCheckpoint&&(!p.pair||p.pair===x.pair));
  const land=passageLanding(q,q.center);
  assert.ok(insideRect(tpeCheckpointRoom.bounds,land.x,land.z));
  assert.ok(!tpeCheckpointRoom.blocks.some(b=>insideRect(b,land.x,land.z)));
  if(p.to==='t2hall'){const returned=passageLanding(p,p.center);assert.equal(returned.x,q.center);assert.equal(land.x,p.center);assert.ok(!tpeHallBlocked(returned.x,returned.z));}
 }
 assert.equal(tpeCheckpointRoom.bounds.maxX-tpeCheckpointRoom.bounds.minX,tpeHallLayout.bounds.maxX-tpeHallLayout.bounds.minX);
 assert.deepEqual(tpeCheckpointEntries.map(x=>x.pair),tpeHallSecurityDoors.map(x=>x.pair));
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
 const lanes=tpeCheckpointRows[0].centers.map(x=>new T.Box3(new T.Vector3(x-1.28,.10,-10.5),new T.Vector3(x+1.28,1.8,10.5)));
 const openings=tpeCheckpointEntries.map(d=>new T.Box3(new T.Vector3(d.x-d.width+.15,.10,d.z-.4),new T.Vector3(d.x+d.width-.15,2.1,d.z+.4)));
 const posts=[];
 root.traverse(o=>{if(!o.isMesh)return;count++;const box=new T.Box3().setFromObject(o);for(const lane of [...lanes,...openings])assert.ok(!box.intersectsBox(lane),o.name);if(o.name==='T2 checkpoint · lane post')posts.push(o);});
 assert.equal(posts.length,tpeCheckpointPosts.length);assert.equal(tpeCheckpointRows.length,2);
 for(const row of tpeCheckpointRows)for(const x of row.centers)for(let z=row.z-.4;z<row.z+.4;z+=.05)assert.ok(!tpeCheckpointRoom.blocks.some(b=>insideRect(b,x,z)));
 assert.ok(count>=50);
});
