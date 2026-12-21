import test from 'node:test';
import assert from 'node:assert/strict';
import {northBelts,northBeltSpeed,northTreadMarkCount,northTreadMarkX} from '../north-layout.js';

test('both tread animations move independently in the rider direction on every section',()=>{
 for(const b of northBelts){
  const x=northTreadMarkX(b,3,0),later=northTreadMarkX(b,3,.5);
  assert.ok(Math.abs(later-x-b.dir*northBeltSpeed*.5)<1e-9);
  for(const t of [0,.15,4,27,3600]){
   const positions=Array.from({length:northTreadMarkCount},(_,i)=>northTreadMarkX(b,i,t));
   assert.equal(new Set(positions).size,northTreadMarkCount);
   assert.ok(positions.every(p=>p>=b.minX+1&&p<=b.maxX-1));
  }
 }
});
