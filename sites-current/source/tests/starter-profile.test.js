import test from 'node:test';
import assert from 'node:assert/strict';
import {liveAirportRegistry} from '../airports/registry.js';
import {cleanPlayerName,readStarterProfile,starterDestinations,startOnIsland,prepareStarterProfile,departStarterProfile,settleStarterArrival} from '../starter-profile.js';
import {questLogEntries} from '../quest-log.js';

test('new travelers choose either playable airport; a returner keeps existing gear and appearance',()=>{
 const list=starterDestinations(liveAirportRegistry);
 assert.deepEqual(Object.fromEntries(list.map(x=>[x.id,x.zone])),{tpe:'plaza',khh:'khh-curb'});
 const old={appearance:'female-city',coins:278,outfit:{bag:'navy-camera-bag'}};
 const before=structuredClone(old);
 assert.equal(readStarterProfile(old).profilePhase,'settled');
 assert.deepEqual(old,before);
 assert.ok(startOnIsland(readStarterProfile(null),new URLSearchParams()));
 assert.equal(startOnIsland(readStarterProfile(null),new URLSearchParams('zone=khh-curb')),false);
 assert.equal(startOnIsland(readStarterProfile(old),new URLSearchParams()),false);
});

test('name and outfit are committed before practice; only the station action boards a shuttle',()=>{
 assert.equal(cleanPlayerName('  小文 '),'小文');assert.equal(cleanPlayerName(' '),null);
 assert.equal(cleanPlayerName('人'.repeat(13)),null);assert.equal(cleanPlayerName('貓'+String.fromCharCode(0)+'咪'),null);
 const profile={...readStarterProfile(null),coins:60};
 const airports=starterDestinations(liveAirportRegistry),draft={appearance:'female-trip',name:' 小文 '};
 assert.equal(departStarterProfile(profile,'tpe',airports,{atStop:true}),null);
 assert.equal(prepareStarterProfile(profile,draft),true);
 assert.equal(profile.profilePhase,'training');
 assert.equal(profile.startAirport,null);
 assert.ok(profile.outfit.top.startsWith('starter:female-trip:'));
 assert.equal(profile.coins,60);
 assert.ok(startOnIsland(readStarterProfile(JSON.parse(JSON.stringify(profile))),new URLSearchParams('zone=khh-curb')));
 assert.equal(departStarterProfile(profile,'tpe',airports),null);
 assert.equal(departStarterProfile(profile,'made-up',airports,{atStop:true}),null);
 assert.equal(departStarterProfile(profile,'tpe',airports,{atStop:true}),null);
 profile.starterPractice=127;
 assert.equal(departStarterProfile(profile,'tpe',airports,{atStop:true}).zone,'plaza');
 assert.equal(profile.onboardingStage,'guide');
 const restored=JSON.parse(JSON.stringify(profile));
 assert.equal(readStarterProfile(restored).startAirport,'tpe');
 assert.equal(prepareStarterProfile(restored,{...draft,name:'另一個'}),false);
 assert.equal(settleStarterArrival(restored),true);
 assert.equal(restored.playerName,'小文');
 assert.equal(restored.appearance,'female-trip');
 assert.equal(settleStarterArrival(restored),false);
});

test('quest tabs separate accepted work from history and keep repeat runs distinct',()=>{
 const ids=(items)=>items.map(x=>x.id);
 assert.deepEqual(questLogEntries({journey:{errand:'new'}}),{active:[],completed:[]});
 let rows=questLogEntries({journey:{errand:'carrying'},expedition:{stage:'hall',runs:1}});
 assert.deepEqual(ids(rows.active),['luggage-tag','sea-breeze-run-2']);
 assert.deepEqual(ids(rows.completed),['sea-breeze-history']);
 rows=questLogEntries({journey:{errand:'delivered'},expedition:{stage:'ready',runs:2}});
 assert.deepEqual(ids(rows.active),[]);
 assert.deepEqual(ids(rows.completed),['luggage-tag','sea-breeze-history']);
});
