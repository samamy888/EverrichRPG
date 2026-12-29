import test from 'node:test';
import assert from 'node:assert/strict';
import {tpeDiscoveryAt,tpeDiscoveryCatalog,collectTpeDiscovery,readTpeDiscovery,tpeDiscoveryReward} from '../airports/taoyuan-discovery.js';
import {extensionPublicPoints} from '../airports/taoyuan-long-wings.js';
import {characterStatus} from '../character-menu.js';
import {catalogVisual} from '../item-catalog-ui.js';
import {questLogEntries} from '../quest-log.js';
test('four wing discoveries are optional, collect in any order, and grant one completion reward after reload',()=>{
 let state={coins:60,tpeJourney:'pass',tpeT1Departure:'new'};
 assert.equal(questLogEntries(state,{airportId:'tpe'}).active.find(p=>p.id==='tpe-discovery').progress.done,0);
 for(const p of [...tpeDiscoveryCatalog].reverse()){
  const points=extensionPublicPoints(p.zone),point=points[0];assert.ok(point);
  assert.equal(tpeDiscoveryAt(p.zone,point).id,p.id);
  assert.equal(collectTpeDiscovery(state,'plaza',point).changed,false);
  const grant=collectTpeDiscovery(state,p.zone,point);assert.ok(grant.changed);
  state=JSON.parse(JSON.stringify(state));
  for(const duplicate of points)assert.equal(collectTpeDiscovery(state,p.zone,duplicate).changed,false);
  assert.ok(characterStatus(state).items.some(x=>x.id===p.id&&x.qty===1));assert.ok(catalogVisual(p.id)?.thumb);
  if(p.letter==='D')assert.deepEqual(questLogEntries(state).active.find(q=>q.id==='tpe-discovery').stepDone,[false,false,false,true]);
 }
 assert.equal(state.coins,60+tpeDiscoveryReward);assert.equal(readTpeDiscovery(state).length,4);
 assert.equal(state.tpeJourney,'pass');assert.equal(state.tpeT1Departure,'new');
 const complete=questLogEntries(state).completed.find(q=>q.id==='tpe-discovery');assert.equal(complete.progress.done,4);
 assert.equal(complete.progress.step,null);assert.deepEqual(readTpeDiscovery({tpeDiscovery:['bad','tpe-discovery-A','tpe-discovery-A']}),['tpe-discovery-A']);
});
