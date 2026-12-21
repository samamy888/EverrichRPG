import test from 'node:test';
import assert from 'node:assert/strict';
import {roofStations,roofY,vaultedCeiling,ceilingInSightline} from '../airports/kaohsiung-retail-ceiling.js';
import {liveAirportRegistry} from '../airports/registry.js';

test('both long rooflines count even bays and keep the aisle and shop mouths open',()=>{
 for(const id of ['khh-lounge','khh-east']){
  const {room}=liveAirportRegistry.owner(id);
  const {minX,maxX}=room.bounds,stations=roofStations(minX,maxX);
  assert.ok(stations.length>8);
  assert.ok(stations[0]>minX&&stations.at(-1)<maxX);
  const first=stations[1]-stations[0];
  assert.ok(stations.slice(1).every((v,i)=>Math.abs(v-stations[i]-first)<1e-7));
  const roof=vaultedCeiling;
  assert.ok(roof.springZ<roof.edgeZ&&roof.edgeZ<roof.ribTipZ);
  assert.ok(roof.ribTipZ>=2&&roofY(roof.edgeZ)>roofY(roof.springZ)+1.00);
  assert.ok(roofY(roof.edgeZ)>6.20&&roofY(roof.ribTipZ)>6.55&&roofY(roof.ribTipZ)<6.80);
  for(const p of room.points.filter(p=>p.shop)){
   assert.ok(p.shop.dir===1||(p.shop.z>roof.springZ&&roofY(p.shop.z)>5.35));
  }
 }
});
test('arched ceiling yields only when between the game camera and the player',()=>{
 const player={x:0,y:0,z:.25};
 assert.equal(ceilingInSightline(player,{x:8,y:13,z:-12},-18,18),true);
 assert.equal(ceilingInSightline(player,{x:8,y:13,z:12},-18,18),false);
 assert.equal(ceilingInSightline({x:36,y:0,z:.25},{x:42,y:13,z:-12},-18,18),false);
});
