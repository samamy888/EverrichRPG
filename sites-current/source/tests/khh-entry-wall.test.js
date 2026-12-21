import test from 'node:test';
import assert from 'node:assert/strict';
import {createKaohsiungAirport} from '../airports/kaohsiung.js';
import {khhEntryWallSpans} from '../airports/kaohsiung-entry-wall.js';

test('both faces of the departure partition leave true openings at the two existing thresholds',()=>{
 const airport=createKaohsiungAirport();
 for(const room of ['khh-checkin','khh-departure']){
  const doors=airport.doors[room].filter(p=>p.pair);
  assert.equal(doors.length,2);
  assert.equal(airport.rooms[room].style.rearWall,false);
  assert.ok(doors.every(p=>p.integrated));
  const {openings,piers}=khhEntryWallSpans(doors,airport.rooms[room].bounds);
  assert.equal(piers.length,3);
  for(const [i,door] of openings.entries()){
   assert.equal(piers[i][1],door.center-door.width);
   assert.equal(piers[i+1][0],door.center+door.width);
   assert.ok(piers.every(([lo,hi])=>hi>lo&&!((lo+hi)/2>door.center-door.width&&(lo+hi)/2<door.center+door.width)));
  }
 }
});
