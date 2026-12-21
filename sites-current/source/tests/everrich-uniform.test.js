import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three/webgpu';
import {everrichUniformFor,everrichNavy,everrichCoral} from '../airports/everrich-uniform.js';
import {createKaohsiungAirport} from '../airports/kaohsiung.js';
import {createAirportCrowd,crowdFor} from '../airport-crowd.js';
test('EVERRICH uniform variants apply to retail staff only',()=>{
 assert.equal(everrichUniformFor({role:'airport'},true),null);
 assert.equal(everrichUniformFor({role:'traveler'},false),null);
 assert.equal(everrichUniformFor({role:'beauty'},true).jacket,everrichCoral);
 assert.equal(everrichUniformFor({role:'shop'},false).jacket,everrichNavy);
 assert.equal(everrichUniformFor({role:'store',kind:'watch'},true).variant,'boutique');
 const khh=createKaohsiungAirport();
 const cases=['khh-checkin','khh-lounge','khh-east','terminal','gateWalk','dPier','t2hall'];
 for(const id of cases){
  const g=new T.Group(),room=khh.rooms[id];
  const group=createAirportCrowd({T,id,g,room,cFigurine:true});
  group.animate(0,0);
  const staff=(room?.crowd??crowdFor(id)).filter(p=>everrichUniformFor(p,true)).length;
  assert.equal(g.userData.everrichUniforms,staff,id);
  const fig=g.getObjectByName('C travelers · carved short-neck heads');
  assert.equal(fig.count,g.userData.counts.travelers+g.userData.counts.staff,id);
  group.dispose();
 }
});
