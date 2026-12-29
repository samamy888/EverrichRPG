import test from 'node:test';
import assert from 'node:assert/strict';
import {roofStations,roofY,vaultedCeiling,ceilingInSightline} from '../airports/kaohsiung-retail-ceiling.js';
import {liveAirportRegistry} from '../airports/registry.js';


test('arched ceiling yields only when between the game camera and the player',()=>{
 const player={x:0,y:0,z:.25};
 assert.equal(ceilingInSightline(player,{x:8,y:13,z:-12},-18,18),true);
 assert.equal(ceilingInSightline(player,{x:8,y:13,z:12},-18,18),false);
 assert.equal(ceilingInSightline({x:36,y:0,z:.25},{x:42,y:13,z:-12},-18,18),false);
});
