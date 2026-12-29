import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as T from 'three/webgpu';
import {taoyuanAirport} from '../airports/registry.js';
import {createAirportCrowd,crowdFor} from '../airport-crowd.js';
import {createKaohsiungAirport} from '../airports/kaohsiung.js';
import {airportStaffFor,caseArmFit,skirtLegFit} from '../airports/c-airport-staff.js';
import {advanceKhhDeparture,checkpointBands} from '../airports/kaohsiung-departure.js';
test('all displayed humans in both airports use C geometry, including security and passport roles',()=>{
 const khh=createKaohsiungAirport();
 const scenes=[...Object.entries(taoyuanAirport.rooms).map(([id,room])=>[id,room.template?room:null]),...Object.entries(khh.rooms)];
 let seen=0;
 for(const [id,room] of scenes){
  const authored=room?.crowd??crowdFor(id);
  if(!authored?.length)continue;
  const g=new T.Group();const crowd=createAirportCrowd({T,id,g,room,cFigurine:true});
  for(const x of [-385,0,385]){
   crowd.animate(.8,x);const {travelers,staff}=g.userData.counts;
   const heads=g.getObjectByName('C travelers · carved short-neck heads');
   assert.equal(heads.count,travelers+staff,id);
   assert.equal(g.getObjectByName("C travelers · painted smile").count,heads.count,id+" entire visible cast");
   assert.ok(g.children.every(batch=>batch.count<=batch.instanceMatrix.count),id+' instance budget');
   assert.equal(g.getObjectByName('CROWD · outfits, luggage and badges').count,0,id+' no old block actors');
   assert.equal(Object.values(g.userData.cRoleCounts).reduce((a,b)=>a+b,0),staff,id);
  }
  if(id==='khh-departure'){
   crowd.animate(1.4,0);
   assert.deepEqual(g.userData.cRoleCounts,{security:1,passport:1,airport:0,retail:0});
   assert.deepEqual(authored.slice(0,2).map(o=>o.role),['security','passport']);
   assert.equal(advanceKhhDeparture(0,{x:0,z:checkpointBands[0]+.2},{x:0,z:checkpointBands[0]-.2}),1);
   assert.equal(advanceKhhDeparture(1,{x:0,z:checkpointBands[1]+.2},{x:0,z:checkpointBands[1]-.2}),2);
   assert.equal(advanceKhhDeparture(0,{x:0,z:checkpointBands[1]+.2},{x:0,z:checkpointBands[1]-.2}),0);
  }
  if(authored.some(p=>p.role==='traveler'&&p.toX!==undefined)){
   const heads=g.getObjectByName('C travelers · carved short-neck heads');
   crowd.animate(0,0);const before=Array.from(heads.instanceMatrix.array);
   crowd.animate(1,0);
   assert.notDeepEqual(Array.from(heads.instanceMatrix.array),before,id+' walking instances must animate');
  }
  seen++;crowd.dispose();
 }
 assert.ok(seen>=23);
 assert.notEqual(airportStaffFor({role:'security'}).jacket,airportStaffFor({role:'passport'}).jacket);
});
test('walking skirt legs and trolley arms use bounded proportions',()=>{
 for(const hem of [.14,.19,.275]){
  const leg=skirtLegFit(hem);
  assert.ok(leg.center+leg.height*.5<=hem+.04500001);
  assert.ok(leg.center-leg.height*.5>=.06799);
  assert.ok(leg.hip<.1 && leg.width<.13);
 }
 const ax=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
 const a=[.221,.748,-.008],grip=[.456,.624,-.175],e=caseArmFit(a,grip);
 assert.ok(ax(a,e)<.24&&ax(e,grip)<.24);
});
