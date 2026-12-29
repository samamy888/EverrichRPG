import assert from 'node:assert/strict';
import test from 'node:test';
import {createKaohsiungAirport} from '../airports/kaohsiung.js';
import {checkinColumns,checkinFlightBoard,checkinIslands,checkinRails,publicBlock} from '../airports/kaohsiung-halls.js';
import {worldAt} from '../engine/passages.js';


test('each counter receives two deeper open-ended lanes and no approach to a game exit intersects a belt',()=>{
 const a=createKaohsiungAirport(), scene=a.rooms['khh-checkin'];
 assert.equal(checkinRails.length,16);
 for(const island of checkinIslands){
  const rails=checkinRails.filter(r=>Math.abs(r.x-island.x)<2.4);
  assert.equal(rails.length,4);
  assert.ok(rails.every(r=>r.d>=3.5&&r.z+r.d/2<-.3));
  const sorted=rails.sort((a,b)=>a.x-b.x);
  assert.ok(sorted[1].x-sorted[0].x>1&&sorted[3].x-sorted[2].x>1);
 }
 for(const door of a.doors['khh-checkin'])for(const side of [-.70,0,.70]){
  const {x,z}=worldAt(door,-.70,side);
  assert.ok(!scene.blocks.some(p=>x>p.minX-.12&&x<p.maxX+.12&&z>p.minZ-.12&&z<p.maxZ+.12));
 }
});
