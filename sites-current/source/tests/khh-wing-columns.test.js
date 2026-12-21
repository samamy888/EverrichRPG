import test from 'node:test';
import assert from 'node:assert/strict';
import {liveAirportRegistry} from '../airports/registry.js';
import {wingColumnPlan,wingColumnKeepouts,wingColumnBlocks} from '../airports/kaohsiung-wing-columns.js';
import {roofY} from '../airports/kaohsiung-retail-ceiling.js';
import {insideRect} from '../engine/room-movement.js';
import {retailFor} from '../airports/kaohsiung-retail.js';

test('both wings retain grounded column rows clear of the six gate pocket conflicts and shop walls',()=>{
 let formerConflicts=0;
 for(const id of ['khh-east','khh-lounge']){
  const room=liveAirportRegistry.owner(id).room,b=room.visualBounds;
  const keep=wingColumnKeepouts(id),gateBlocks=keep.filter(p=>p.gate);
  for(let x=b.minX+1.45;x<b.maxX;x+=6.52){
   if(retailFor(id).some(s=>s.dir<0&&Math.abs(x-s.x)<s.w*.5+.16))continue;
   if(gateBlocks.some(o=>x>o.min&&x<o.max))formerConflicts++;
  }
  const columns=wingColumnPlan(id,b);
  assert.ok(columns.length>=6,id+' has a real side row, not deleted poles');
  for(const {x,z} of columns){
   assert.ok(keep.every(o=>x<=o.min||x>=o.max),id+' pillar intrudes into opening '+x);
   assert.ok(z<b.minZ+1.0&&z>-7.1,'grounded at window-side edge');
   assert.ok(roofY(z)>4.9,'reaches the above-wall spring of vault');
   assert.ok(room.blocks.some(r=>insideRect(r,x,z)),'visible column has physical footprint');
  }
  for(const r of wingColumnBlocks(id,b))assert.ok(r.maxZ<-5.8,'clear of passenger aisle');
 }
 assert.equal(formerConflicts,6,'baseline reproduces six conflicts across both wings');
});
