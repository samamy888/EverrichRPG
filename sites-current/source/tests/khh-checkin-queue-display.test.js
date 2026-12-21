import assert from 'node:assert/strict';
import test from 'node:test';
import {createKaohsiungAirport} from '../airports/kaohsiung.js';
import {checkinColumns,checkinFlightBoard,checkinIslands,checkinRails,publicBlock} from '../airports/kaohsiung-halls.js';
import {worldAt} from '../engine/passages.js';

test('large raised departure display fits between columns without closing the public hall centerline',()=>{
 const a=createKaohsiungAirport(),room=a.rooms['khh-checkin'];
 const [west,east]=checkinColumns,board=checkinFlightBoard;
 assert.ok(east.x-west.x>=8);
 assert.ok(board.x-board.w/2>=west.x&&board.x+board.w/2<=east.x);
 assert.ok(board.y-board.h/2>4.60&&board.y+board.h/2<room.style.clearHeight);
 for(const {x,z,diameter} of checkinColumns)assert.ok(room.blocks.some(b=>{
  const p=publicBlock(x,z,diameter,diameter);return b.minX===p.minX&&b.maxX===p.maxX&&b.minZ===p.minZ&&b.maxZ===p.maxZ;
 }));
 for(const p of room.blocks)assert.ok(!(p.minX<.90&&p.maxX>-.90&&p.minZ<1.45&&p.maxZ>-.30),'unbroken cross-hall access axis');
});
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
