import assert from 'node:assert/strict';
import test from 'node:test';
import {TRAVEL_HAT,buyTravelHat,hasTravelHat,isTravelHatEquipped,setTravelHatEquipped} from '../travel-shop.js';

test('trying on the hat does not put it in the inventory',()=>{
 const state={coins:60,shopTrial:true,hatEquipped:true};
 assert.equal(hasTravelHat(state),false);
 assert.equal(isTravelHatEquipped(state),false);
 assert.equal(setTravelHatEquipped(state,true),false);
 assert.equal(state.coins,60);
});

test('buy spends exactly the advertised game currency once and equips the hat',()=>{
 const state={coins:TRAVEL_HAT.price,hat:false};
 assert.equal(buyTravelHat(state),'purchased');
 assert.deepEqual(state,{coins:0,hat:true,hatEquipped:true});
 assert.equal(buyTravelHat(state),'owned');
 assert.equal(setTravelHatEquipped(state,false),true);
 assert.equal(buyTravelHat(state),'owned');
 assert.deepEqual(state,{coins:0,hat:true,hatEquipped:false});
});

test('insufficient or invalid balances leave state untouched',()=>{
 for(const coins of [0,29,-20,'100',null,NaN,Infinity]){
  const state={coins,hat:false};const before={...state};
  assert.equal(buyTravelHat(state),'insufficient');
  assert.deepEqual(state,before);
 }
});

test('old ownership still means worn, and changing equipment survives JSON saves',()=>{
 let state={hat:true,coins:27};
 assert.equal(isTravelHatEquipped(state),true);
 assert.equal(setTravelHatEquipped(state,true),false);
 assert.equal(setTravelHatEquipped(state,false),true);
 state=JSON.parse(JSON.stringify(state));
 assert.equal(isTravelHatEquipped(state),false);
 assert.equal(hasTravelHat(state),true);
 assert.equal(setTravelHatEquipped(state,true),true);
 assert.equal(state.coins,27);
});

test('the whole simulated visit persists without duplicate payment or reward',async()=>{
 const {blankJourney,journeyEvent}=await import('../airports/khh-journey.js');
 let state={hat:false,coins:60,journey:blankJourney()};
 const event=e=>{
  const {changed,journey,reward}=journeyEvent(state.journey,e);
  state.journey=journey;state.coins+=reward;return changed;
 };
 for(const action of ['checkin','accept-tag','screen','passport'])assert.equal(event(action),true);
 assert.equal(buyTravelHat(state),'purchased');
 assert.equal(state.coins,30);
 assert.equal(setTravelHatEquipped(state,false),true);
 state=JSON.parse(JSON.stringify(state));
 assert.equal(hasTravelHat(state),true);
 assert.equal(isTravelHatEquipped(state),false);
 assert.equal(setTravelHatEquipped(state,true),true);
 assert.equal(buyTravelHat(state),'owned');
 assert.equal(event('return-tag'),true);
 assert.equal(event('return-tag'),false);
 assert.equal(event('board'),true);
 assert.equal(event('board'),false);
 assert.equal(state.coins,50);
 assert.deepEqual(state.journey,{flight:'boarded',errand:'delivered'});
});
