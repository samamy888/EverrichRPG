import {test} from 'node:test';
import assert from 'node:assert/strict';
import {verifiedGateLayout,gateInfoPoints} from '../airports/taoyuan-gate-layout.js';
import {calibratedWings} from '../airports/taoyuan-scale.js';
import {t2WingSpace,buildT2WingWayfinding,t2WingBlocked} from '../airports/taoyuan-t2-wing-space.js';
import {t1WingSpace,buildT1WingPanels} from '../airports/taoyuan-t1-wing-panels.js';
import {extensionBlocked} from '../airports/taoyuan-long-wings.js';

test('officially verified gate labels are unique and remain in the corresponding calibrated wing',()=>{
 const expected={dPier:['D10','D9','D8','D7','D6','D5','D4','D3','D2','D1'],gateWalk:['C10','C9','C8','C7','C6','C5','C4','C3','C2','C1'],t1a:['A9','A8','A7','A6','A5'],t1gates:['B7','B6','B5','B4']};
 const labels=new Set();
 for(const [id,layout] of Object.entries(verifiedGateLayout)){
  assert.deepEqual(layout.map(p=>p.label),expected[id]);
  const room=t2WingSpace[id]??t1WingSpace[id],w=calibratedWings[id];
  for(const [i,p] of layout.entries()){
   assert.ok(room.contains(p.x,p.z));
   assert.equal(room.fixture(p.id).label,p.label);
   assert.equal(p.terminal,w.terminal);
   assert.ok(!labels.has(p.label));labels.add(p.label);
   if(i)assert.ok(id==='dPier'?p.x<layout[i-1].x:p.x>layout[i-1].x);
  }
 }
 assert.equal(labels.size,29);
});

test('gate signs share game map positions, information action points do not block the aisle or replace C5 boarding',()=>{
 for(const [id,rows] of Object.entries(verifiedGateLayout)){
  const calls=[];
  const args={g:{},box:()=>({}),sign:(_g,label,x,_h,z)=>calls.push({label,x,z})};
  if(t2WingSpace[id])buildT2WingWayfinding(id,args);else buildT1WingPanels(id,args);
  for(const p of rows)assert.ok(calls.some(c=>c.label===p.label&&c.x===p.x&&Math.abs(c.z-p.z)<.1));
  for(const p of gateInfoPoints(id)){
   assert.equal(p.id,'fixture-tpe-gate');
   assert.notEqual(p.gateLabel,'C5');
   assert.ok(!extensionBlocked(id,p.x,p.z));
   assert.ok(!t2WingBlocked(id,p.x,p.z));
  }
 }
});
