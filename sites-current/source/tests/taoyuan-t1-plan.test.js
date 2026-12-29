import test from 'node:test';
import assert from 'node:assert/strict';
import {drawTpeT1Plan,tpeT1Position,usesTpeT1Plan} from '../airports/taoyuan-t1-plan.js';
import {drawT1CurbPlan} from '../airports/taoyuan-t1-curb-map.js';
import {terminalPlanFor} from '../airports/taoyuan-floorplan.js';
import {taoyuanDoors} from '../airports/taoyuan-doors.js';
const make=tag=>({tag,attrs:{},kids:[],append(...r){this.kids.push(...r);},setAttribute(k,v){this.attrs[k]=v;}});
const doc={createElementNS:(_,tag)=>make(tag)};
const bounds={minX:-10,maxX:10,minZ:-5,maxZ:5};
const areas=plan=>plan.kids.map(n=>n.attrs['data-area']).filter(Boolean);
test('T1 shows check-in only on 1F, control and gates on 3F, separate A12',()=>{
 const third=drawTpeT1Plan(doc);
 const first=drawT1CurbPlan(doc);
 const train=drawTpeT1Plan(doc,{level:'A12'});
 assert.equal(third.attrs.role,'img');
 assert.deepEqual(areas(third),['t1a','tpe-t1-departure-control','t1gates']);
 assert.deepEqual(areas(first),['t1hall','tpe-t1-curb','tpe-t1-meet','tpe-t1-baggage']);
 assert.deepEqual(areas(train),['tpe-mrt-a12']);
 assert.ok(taoyuanDoors['tpe-mrt-a12'].some(d=>d.to==='tpe-t1-public-b2'));
 assert.ok(first.kids.some(n=>n.textContent?.includes('手扶梯')));
 assert.ok(third.kids.some(n=>n.textContent?.includes('手扶梯至 1F')));
 assert.equal(terminalPlanFor('t1hall').floor,'1F');
 assert.equal(terminalPlanFor('tpe-mrt-a12').floor,'A12');
});
test('yellow marker follows the correct plan and is hidden on another floor',()=>{
 const position={x:4,z:1};
 for(const current of ['tpe-mrt-a12','t1a','t1gates']){
  const plan=drawTpeT1Plan(doc,{current,position,bounds});
  assert.equal(plan.kids.filter(n=>n.attrs['data-player-marker']).length,1);
  assert.equal(plan.kids.find(n=>n.attrs['aria-current']==='location').attrs['data-area'],current);
 }
 assert.ok(drawT1CurbPlan(doc,{current:'t1hall',position}).kids.some(n=>n.attrs['data-player-marker']));
 assert.ok(!drawTpeT1Plan(doc,{current:'t1hall',position}).kids.some(n=>n.attrs['data-player-marker']));
 assert.equal(usesTpeT1Plan('t2hall'),false);
 const up=tpeT1Position('t1a',{x:-9,z:0},bounds),down=tpeT1Position('t1a',{x:9,z:0},bounds);
 assert.equal(up.x,down.x);assert.ok(up.y<down.y);
});
