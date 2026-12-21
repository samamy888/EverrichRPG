import test from 'node:test';
import assert from 'node:assert/strict';
import {airportSession} from '../airports/registry.js';
import {t1Rooms,t1Arrival,t1Bag,t1Meet} from '../airports/taoyuan-journey.js';
import {t1Curb} from '../airports/taoyuan-t1-curb.js';
import {t1HallBlocked,t1Banks} from '../airports/taoyuan-t1-hall.js';
import {terminalPlanFor} from '../airports/taoyuan-floorplan.js';
import {airportMapJump} from '../airport-map-jump.js';

test('all six counter pairs issue the same pass exactly once',()=>{
 const state={gameplayMode:'formal',tpeT1Departure:'new',tpeJourney:'screened'};
 const desks=airportSession.points('t1hall',state,[]).filter(p=>p.id.startsWith('tpe-t1-checkin'));
 assert.deepEqual(t1Banks.map(b=>b.label),['1／2','3／4','5／6','7／8','9／10','11／12']);
 assert.equal(new Set(desks.map(p=>p.id)).size,6);
 for(const p of desks){
  assert.ok(!t1HallBlocked(p.x,p.z));
  const {patch}=airportSession.interaction('t1hall',p,state).action;
  assert.deepEqual(patch,{tpeT1Departure:'pass'});
  assert.equal(airportSession.interaction('t1hall',p,{...state,...patch}).action,null);
 }
});

test('legacy T1 returns migrate to T1 only and keep both journeys independent',()=>{
 for(const [stage,zone] of [['arrived',t1Arrival],['admitted',t1Bag],['claimed',t1Meet]]){
  const lastGameZone=Object.keys(t1Rooms).find(id=>t1Rooms[id]===zone);
  const state={lastGameZone,tpeT1Departure:stage,tpeJourney:'screened',gameplayMode:'formal'};
  const saved={...state,...airportSession.normalize(state)};
  assert.equal(saved.lastGameZone,zone);
  assert.equal(saved.tpeJourney,'screened');
  assert.equal(airportSession.resume(saved),zone);
  assert.equal(terminalPlanFor(zone).terminal,'T1');
  assert.equal(terminalPlanFor(lastGameZone).terminal,'T2');
  assert.equal(airportMapJump({from:zone,to:'t1hall',state:saved}).allowed,false);
  const other={lastGameZone,tpeT1Departure:'complete',tpeJourney:stage};
  assert.equal(({...other,...airportSession.normalize(other)}).lastGameZone,lastGameZone);
 }
 assert.equal(airportSession.route({from:t1Meet,to:t1Curb,via:'walk',state:{tpeT1Departure:'claimed',gameplayMode:'formal'}}).allowed,false);
});
