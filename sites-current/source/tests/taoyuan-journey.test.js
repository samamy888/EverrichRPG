import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceTpeJourney,tpeDestination,tpeJourneyMarker,tpeArrivalLounge,tpeBaggageHall,tpeMeetingHall} from '../airports/taoyuan-journey.js';
import {heldQuestItems} from '../quest-items.js';
import {liveAirportRegistry} from '../airports/registry.js';
import {passageLanding,passagesFor} from '../walk-passages.js';
test('Taoyuan simulated flight and return has separate in-order steps and real backpack items',()=>{
 let stage='new';
 assert.equal(advanceTpeJourney(stage,'board'),'new');
 assert.equal(advanceTpeJourney(stage,'passport'),'new');
 stage=advanceTpeJourney(stage,'checkin');
 assert.equal(heldQuestItems({tpeJourney:stage}).some(q=>q.id==='quest-tpe-pass'),true);
 assert.equal(tpeDestination('terminal','formal',stage),'t2hall');
 assert.equal(tpeDestination('terminal','debug',stage),'terminal');
 for(const event of ['screen','passport','board','return','admit','bag'])stage=advanceTpeJourney(stage,event);
 assert.equal(stage,'claimed');
 assert.equal(tpeJourneyMarker(tpeMeetingHall,stage).kind,'turnin');
 assert.ok(heldQuestItems({tpeJourney:stage}).some(q=>q.id==='quest-tpe-suitcase'));
 stage=advanceTpeJourney(stage,'meet');
 assert.equal(stage,'complete');
 assert.ok(!heldQuestItems({tpeJourney:stage}).some(q=>q.id==='quest-tpe-suitcase'));
 assert.equal(heldQuestItems({tpeJourney:stage}).some(q=>q.id==='quest-boarding-pass'),false);
});
test('arrivals passage landings exist in the appropriate Taoyuan playable rooms',()=>{
 for(const id of [tpeArrivalLounge,tpeBaggageHall]){
  const p=passagesFor(id)[0],landing=passageLanding(p,p.center);
  const bounds=liveAirportRegistry.owner(p.to).room.bounds;
  assert.ok(landing.x>bounds.minX&&landing.x<bounds.maxX&&landing.z>bounds.minZ&&landing.z<bounds.maxZ);
 }
 assert.equal(tpeDestination(tpeBaggageHall,'debug','arrived'),tpeArrivalLounge);
 assert.equal(tpeDestination(tpeBaggageHall,'debug','new'),tpeMeetingHall);
});
