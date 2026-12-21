import test from 'node:test';
import assert from 'node:assert/strict';
import {questMarkersFor,questSymbol} from '../quest-markers.js';
import {starterIslandId,starterTaskGuide,starterDeparturePoint} from '../starter-island.js';
import {starterPracticeStatus} from '../starter-practice.js';
import {questLogEntries} from '../quest-log.js';

test('old training records keep all four original lessons and still need the explicit third-person lesson',()=>{
 assert.equal(starterPracticeStatus(15).id,'third');
 assert.equal(starterPracticeStatus(2).id,'move');
 assert.equal(starterPracticeStatus(31).id,'accept');
});
test('station sign offers the first quest, shuttle receives it, and the log moves it to completed',()=>{
 const state={profilePhase:'training',starterPractice:31};
 const marker=()=>questMarkersFor(starterIslandId,state).map(m=>[m.id,questSymbol(m.kind)]);
 assert.deepEqual(marker(),[[starterTaskGuide.id,'!']]);
 assert.deepEqual(questLogEntries(state).active,[]);
 state.starterPractice=63;
 assert.deepEqual(marker(),[[starterDeparturePoint.id,'?']]);
 assert.match(questLogEntries(state).active[0].summary,/接駁車/);
 state.starterPractice=127;
 assert.deepEqual(marker(),[[starterDeparturePoint.id,'◆']]);
 assert.equal(questLogEntries(state).completed[0].id,'starter-practice');
});
test('existing airport quest offers and turn-ins share the same symbols, while transit uses a waypoint',()=>{
 const state={onboardingStage:'check-in',journey:{flight:'new',errand:'new'}};
 assert.deepEqual(questMarkersFor('khh-checkin',state).map(q=>q.kind),['turnin','offer']);
 state.journey={flight:'cleared',errand:'carrying'};
 assert.deepEqual(questMarkersFor('khh-east',state).map(q=>q.kind),['route','turnin']);
 state.expedition={stage:'hall',runs:0};
 assert.deepEqual(questMarkersFor('khh-arrival',state).map(q=>q.kind),['turnin']);
});
