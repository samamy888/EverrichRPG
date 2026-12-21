import test from 'node:test';
import assert from 'node:assert/strict';
import {t2Islands,islandBounds} from '../t2-photo-architecture.js';
import {passagesFor} from '../walk-passages.js';
import {atriumRidePoint,escalatorBlocked} from '../escalators.js';
import {arrival,bounds} from '../route.js';

const within=(b,x,z)=>x>=b.minX&&x<=b.maxX&&z>=b.minZ&&z<=b.maxZ;
test('T2 display islands leave the doorway lanes, escalator and mirror spawn clear',()=>{
 for(const [zone,island] of Object.entries(t2Islands)){
  const b=islandBounds(island);
  for(const door of passagesFor(zone)){
   // Keep the crossing axis clear, not only the doorway threshold.
   if(door.axis==='x')assert.ok(b.maxZ<door.center-door.width || b.minZ>door.center+door.width);
   else assert.ok(b.maxX<door.center-door.width || b.minX>door.center+door.width);
  }
  assert.ok(!within(b,atriumRidePoint.atrium.x,atriumRidePoint.atrium.z));
  assert.ok(!escalatorBlocked(island.x,island.z));
 }
 const r=islandBounds(t2Islands.terminal);
 assert.ok(r.minX>bounds.terminal.minX&&r.maxX<bounds.terminal.maxX&&r.minZ>bounds.terminal.minZ&&r.maxZ<bounds.terminal.maxZ);
 for(const p of [arrival.firstVisit,arrival.fromForest,arrival.fromWalk])assert.ok(!within(r,p.x,p.z));
});
