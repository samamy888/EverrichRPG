import assert from 'node:assert/strict';
import {test} from 'node:test';
import {airportSession,liveAirportRegistry} from '../airports/registry.js';
import {t1Control,t1DepartPoints} from '../airports/tpe-t1-journey.js';
import {heldQuestItems} from '../quest-items.js';
import {questLogEntries} from '../quest-log.js';
import {airportMapJump} from '../airport-map-jump.js';
import {passagesFor,passageLanding} from '../walk-passages.js';
test('T1 hall connects to a distinct playable checkpoint before the A and B wings',()=>{
 assert.ok(liveAirportRegistry.owner(t1Control).room.template);
 assert.deepEqual(passagesFor('t1hall').map(p=>p.to),['tpe-mrt-a12',t1Control,'tpe-t1-curb']);
 assert.deepEqual(passagesFor(t1Control).map(p=>p.to),['t1hall','t1gates','t1a']);
 const up=passagesFor('t1hall').find(p=>p.to===t1Control);
 assert.deepEqual([up.kind,up.fromFloor,up.toFloor],['lift','1F','3F']);
 for(const door of passagesFor(t1Control)){
  const p=passageLanding(door,door.center);
  assert.ok(Number.isFinite(p.x)&&Number.isFinite(p.z));
 }
});
test('formal gameplay has independent T1 boarding pass, ordered stages and no map bypass',()=>{
 const state={gameplayMode:'formal',tpeJourney:'new'};
 const route=(from,to)=>airportSession.route({from,to,state,via:'walk'});
 assert.equal(route('t1hall',t1Control).allowed,false);
 assert.equal(airportMapJump({from:'t1hall',to:'t1a',state}).allowed,false);
 Object.assign(state,airportSession.interaction('t1hall',t1DepartPoints.checkin,state).action.patch);
 assert.ok(heldQuestItems(state).some(i=>i.id==='quest-tpe-t1-pass'));
 assert.ok(!heldQuestItems(state).some(i=>i.id==='quest-tpe-pass'));
 assert.ok(route('t1hall',t1Control).allowed);
 assert.equal(route(t1Control,'t1gates').allowed,false);
 assert.equal(airportSession.interaction(t1Control,t1DepartPoints.passport,state).action,null);
 for(const key of ['screen','passport'])Object.assign(state,airportSession.interaction(t1Control,t1DepartPoints[key],state).action.patch);
 assert.equal(state.tpeJourney,'new');
 assert.ok(route(t1Control,'t1a').allowed&&route(t1Control,'t1gates').allowed);
 assert.deepEqual(questLogEntries(state).active.find(x=>x.id==='tpe-t1-departure').progress,{done:3,total:8,step:4});
 assert.ok(airportSession.route({from:'t1hall',to:'t1gates',state:{gameplayMode:'debug'}}).allowed);
});
