import {test} from 'node:test';
import assert from 'node:assert/strict';
import {tpeMrtStops,tpeRoadBranches,tpeA12,tpeA13} from '../airports/taoyuan-transport.js';
import {dressTpeMrt,tpeMrtRooms} from '../airports/taoyuan-mrt-art.js';

import {passagesFor,passageLanding} from '../walk-passages.js';
test('each station renders its own name and only its opposite direction',()=>{
 for(const here of tpeMrtStops){
  const labels=[],geo=[];
  dressTpeMrt({id:here.target,g:{},box:()=>{const n={};geo.push(n);return n;},sign:(_g,label)=>labels.push(label)});
  const other=tpeMrtStops.find(s=>s!==here);
  assert.ok(labels.includes(here.station+'　'+here.name));
  assert.ok(!labels.includes(other.station+'　'+other.name));
  assert.ok(labels.includes('往 '+other.station));
  assert.ok(!labels.includes('往 '+here.station));
  assert.ok(geo.some(m=>m.name==='TPE · Airport MRT body'));
  assert.ok(tpeMrtRooms[here.target].points.every(p=>p.h.endsWith(other.station)));
  const exit=passagesFor(here.target).find(p=>p.to===(here.target===tpeA12?'tpe-t1-public-b2':here.hall));
  assert.ok(Number.isFinite(passageLanding(exit,exit.center).x));
  assert.ok(passagesFor(here.target).every(p=>p.to!==other.hall&&p.to!==other.target));
 }
 assert.deepEqual(tpeMrtStops.map(x=>x.target),[tpeA12,tpeA13]);
 assert.deepEqual(tpeRoadBranches.map(x=>x.stops),[['T2 3F','P4','T1 1F'],['T2 3F','航站北路']]);
});
