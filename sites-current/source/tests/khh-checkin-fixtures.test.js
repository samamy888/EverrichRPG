import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createKaohsiungAirport} from '../airports/kaohsiung.js';
import {checkinExtrasBlocks} from '../airports/kaohsiung-checkin-extras.js';
import {checkinServiceReviewBlocks} from '../airports/kaohsiung-checkin-services.js';
import {worldAt} from '../engine/passages.js';
test('3F film-inspired edge fixtures do not encroach on the wide aisle or four passage approaches',()=>{
 const airport=createKaohsiungAirport(),r=airport.rooms['khh-checkin'],room=r.bounds;
 const newBlocks=[...checkinExtrasBlocks,...checkinServiceReviewBlocks];
 const overlaps=(a,b)=>a.minX<b.maxX&&a.maxX>b.minX&&a.minZ<b.maxZ&&a.maxZ>b.minZ;
 for(const f of newBlocks){
  assert.ok(r.blocks.includes(f));
  assert.ok(f.minX>room.minX&&f.maxX<room.maxX&&f.minZ>room.minZ&&f.maxZ<room.maxZ);
  assert.ok(Math.min(Math.abs(f.minX),Math.abs(f.maxX))>9);
  assert.ok(r.blocks.every(old=>old===f||!overlaps(old,f)));
  for(const door of airport.doors['khh-checkin'])for(const side of [-.84,0,.84]){
   const c=worldAt(door,-.82,side);
   assert.ok(!(c.x>f.minX-.15&&c.x<f.maxX+.15&&c.z>f.minZ-.15&&c.z<f.maxZ+.15));
  }
 }
 for(const name of ['khh-arrival','khh-departure','khh-curb'])assert.ok(airport.rooms[name].blocks?.every(f=>!newBlocks.includes(f))??true);
});
