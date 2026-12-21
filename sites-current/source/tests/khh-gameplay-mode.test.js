import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {departureHub,advanceKhhDeparture} from '../airports/kaohsiung-departure.js';
import {journeyEvent,blankJourney,advanceJourneyDeparture,savedDepartureProgress,progressText} from '../airports/khh-journey.js';
import {createKaohsiungAirport} from '../airports/kaohsiung.js';
import {playExpeditionAtGate,readExpedition} from '../airports/sea-expedition.js';
import {canEnterKhhAirside,khhGameplayModeChange,readGameplayMode,resolveKhhGameplayDestination,resolveKhhMainlineDestination} from '../airports/khh-gameplay-mode.js';

test('Debug is the default; both travel modes only affect airside access',()=>{
 assert.equal(readGameplayMode(undefined),'debug');
 assert.equal(readGameplayMode('formal'),'formal');
 assert.equal(readGameplayMode(true),'debug');
 for(const id of ['khh-airside-u','khh-lounge','khh-east']){
  assert.equal(resolveKhhGameplayDestination(id,'debug'),id);
  assert.equal(resolveKhhGameplayDestination(id,'formal'),departureHub);
  assert.equal(resolveKhhGameplayDestination(id,'formal',1),departureHub);
  assert.equal(resolveKhhGameplayDestination(id,'formal',2),id);
 }
 for(const id of ['khh-checkin','khh-departure','khh-arrival','khh-arrival-corridor','terminal']){
  assert.equal(resolveKhhGameplayDestination(id,'debug'),id);
  assert.equal(resolveKhhGameplayDestination(id,'formal'),id);
 }
 const {doors}=createKaohsiungAirport(),cross=doors[departureHub].find(d=>d.to==='khh-airside-u');
 assert.ok(cross,'A real gameplay door still connects the two rooms');
 assert.equal(resolveKhhGameplayDestination(cross.to,'debug',0),cross.to);
 assert.equal(resolveKhhGameplayDestination(cross.to,'formal',0),departureHub);
 assert.equal(resolveKhhGameplayDestination(cross.to,'formal',2),cross.to);
 assert.equal(canEnterKhhAirside('formal',0),false);
});
test('switching to formal mode restarts the course only if unverified and in a relevant area',()=>{
 for(const zone of ['khh-airside-u','khh-east','khh-lounge',departureHub])for(const p of [0,1]){
  assert.deepEqual(khhGameplayModeChange(zone,'debug','formal',p),{gameplayMode:'formal',changed:true,relocateTo:departureHub});
 }
 for(const zone of ['khh-checkin','khh-arrival','t2hall','expedition-cabin','expedition-island']){
  assert.equal(khhGameplayModeChange(zone,'debug','formal',0).relocateTo,null);
 }
 assert.equal(khhGameplayModeChange('khh-east','debug','formal',2).relocateTo,null);
 assert.equal(khhGameplayModeChange('khh-east','formal','debug',0).relocateTo,null);
 assert.equal(khhGameplayModeChange('khh-east','formal','formal',0).changed,false);
});
test('skipping does not clear boarding, but legitimate checkpoints can still be used in Debug',()=>{
 let j=journeyEvent(blankJourney(),'checkin').journey,p=0;
 const e=readExpedition(null);
 assert.equal(canEnterKhhAirside('debug',p),true);
 assert.equal(playExpeditionAtGate(p,j,e),false);
 p=advanceKhhDeparture(p,{x:0,z:3},{x:0,z:1});
 j=journeyEvent(j,'screen').journey;
 assert.equal(playExpeditionAtGate(p,j,e),false);
 p=advanceKhhDeparture(p,{x:0,z:-1},{x:0,z:-3});
 j=journeyEvent(j,'passport').journey;
 assert.equal(p,2);assert.equal(playExpeditionAtGate(p,j,e),true);
});
test('runtime funnels physical exits, map travel and URL launch through the mode-aware guard',()=>{
 const js=readFileSync(new URL('../game.js',import.meta.url),'utf8');
 assert.match(js,/resolveTravel\(edge.to,'walk'\)/);
 assert.match(js,/decision=resolveTravel\(id\),to=decision.destination/);
 assert.match(js,/airportSession.route\(\{to:resume,state,context:travelContext\(\),via:'url'\}\)/);
 assert.match(js,/airportSession.changeMode\(mode,state.gameplayMode,next,state,travelContext\(\)\)/);
 assert.match(js,/advanceJourneyDeparture\(state.journey,khhDepartureProgress,/);
 assert.match(js,/airsideReady:canEnterKhhAirside\(state.gameplayMode,khhDepartureProgress\)/);
 assert.match(js,/state.gameplayMode=readGameplayMode\(state.gameplayMode\)/);
 assert.match(js,/state.gameplayMode=setting.gameplayMode;save\(\)/);
 assert.match(js,/playExpeditionAtGate\(khhDepartureProgress,state.journey,state.expedition\)/);
 assert.match(js,/new URLSearchParams\(location.search\).has\('debug'\)/);
});

test('formal mainline recommends the earliest unfinished step while Debug remains explorable',()=>{
 for(const destination of [departureHub,'khh-east','khh-lounge','khh-airside-u']){
  assert.equal(resolveKhhMainlineDestination(destination,'formal',0,'new'),'khh-checkin');
  assert.equal(resolveKhhMainlineDestination(destination,'debug',0,'new'),destination);
 }
 assert.equal(resolveKhhMainlineDestination('khh-east','formal',0,'checked-in'),departureHub);
 assert.equal(resolveKhhMainlineDestination('khh-east','formal',1,'screened'),departureHub);
 assert.equal(resolveKhhMainlineDestination('khh-east','formal',2,'cleared'),'khh-east');
 assert.equal(resolveKhhMainlineDestination('khh-arrival','formal',0,'new'),'khh-arrival');
});
test('physical checkpoint cannot clear an unchecked traveler, and reload preserves authorized steps',()=>{
 const screen=[{x:0,z:3},{x:0,z:1}],passport=[{x:0,z:-1},{x:0,z:-3}];
 let journey=blankJourney();
 assert.deepEqual(advanceJourneyDeparture(journey,0,...screen),{progress:0,event:null,needsCheckin:true});
 assert.equal(advanceJourneyDeparture(journey,0,...passport).event,null);
 const expedition=readExpedition(null);
 assert.equal(playExpeditionAtGate(0,journey,expedition),false);
 assert.match(progressText(journey),/先到.*A 櫃/);
 journey=journeyEvent(journey,'checkin').journey;
 assert.match(progressText(journey),/安檢/);
 assert.equal(advanceJourneyDeparture(journey,0,...passport).event,null);
 const first=advanceJourneyDeparture(journey,0,...screen);
 assert.equal(first.event,'screen');
 journey=journeyEvent(journey,first.event).journey;
 let restored=JSON.parse(JSON.stringify(journey));
 assert.equal(savedDepartureProgress(restored),1);
 assert.match(progressText(restored),/證照查驗/);
 assert.equal(playExpeditionAtGate(1,restored,expedition),false);
 const last=advanceJourneyDeparture(restored,1,...passport);
 assert.equal(last.event,'passport');
 journey=journeyEvent(restored,last.event).journey;
 restored=JSON.parse(JSON.stringify(journey));
 assert.equal(savedDepartureProgress(restored),2);
 assert.match(progressText(restored),/23 號門/);
 assert.equal(playExpeditionAtGate(2,restored,expedition),true);
 assert.equal(journeyEvent(restored,'board').journey.flight,'boarded');
});
