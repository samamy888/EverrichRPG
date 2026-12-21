import assert from 'node:assert/strict';
import test from 'node:test';
import {crowdFor,crowdPose,crowdFloor} from '../airport-crowd.js';
import {airportAtlas} from '../atlas.js';
import {atriumUpper} from '../atrium.js';
import {liveAirportRegistry} from '../airports/registry.js';
import {tpePublicUpperIds} from '../airports/taoyuan-public-upper.js';
const travelersFor=id=>liveAirportRegistry.owner(id)?.room?.crowd??crowdFor(id);

test('passenger areas populated; retail has staff, forest stays unchanged',()=>{
 for(const {id} of airportAtlas.zones.filter(p=>p.id!=='forest'))assert.ok(travelersFor(id).filter(p=>p.role==='traveler').length>=(tpePublicUpperIds.includes(id)?2:4),id);
 for(const id of ['terminal','gateWalk','dPier'])assert.ok(crowdFor(id).some(p=>p.role==='shop'||p.role==='beauty'),id);
 assert.equal(crowdFor('terminal').filter(p=>p.role==='traveler').length,12);
 assert.equal(crowdFor('forest').length,0);
 assert.equal(crowdFloor('atriumDeck',-4),atriumUpper.y);
 assert.ok(crowdFloor('t1a',8)<0);
});
test('travelers walk and turn inside authored segments; staff stay at the counter',()=>{
 for(const {id} of airportAtlas.zones)for(const [i,p] of travelersFor(id).entries()){
  const positions=[];
  for(let t=0;t<86;t+=1.7){
   const {x,z,yaw}=crowdPose(p,i,t);assert.ok(Number.isFinite(yaw));
   assert.ok(x>=Math.min(p.x,p.toX??p.x)-.001&&x<=Math.max(p.x,p.toX??p.x)+.001);
   assert.ok(z>=Math.min(p.z,p.toZ??p.z)-.001&&z<=Math.max(p.z,p.toZ??p.z)+.001);
   positions.push(x+'/'+z);
  }
  assert.equal(new Set(positions).size===1,p.toX===undefined,id);
 }
});

import {crowdLooks} from '../engine/crowd-model.js';
import {createKaohsiungAirport} from '../airports/kaohsiung.js';
test('every populated scene is balanced by traveler, not by random chance or staff count',()=>{
 const groups=[...airportAtlas.zones.map(({id})=>travelersFor(id)),...Object.values(createKaohsiungAirport().rooms).map(r=>r.crowd)];
 for(const list of groups){
  const looks=crowdLooks(list).filter((_,i)=>list[i].role==='traveler');
  assert.ok(Math.abs(looks.filter(r=>r.form==='female').length-looks.filter(r=>r.form==='male').length)<=1);
 }
 assert.equal(new Set(crowdLooks(crowdFor('terminal')).filter(r=>r.form==='female').map(r=>r.hair)).size,3);
});
