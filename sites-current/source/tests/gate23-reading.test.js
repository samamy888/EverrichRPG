import assert from 'node:assert/strict';
import {test} from 'node:test';
import {gate23ReadingBlocks,dressGate23Reading,inlineKhhGateData,gateToWing,khhGatePoint} from '../airports/kaohsiung-gates.js';
const overlaps=(a,b)=>a.minX<b.maxX&&b.minX<a.maxX&&a.minZ<b.maxZ&&b.minZ<a.maxZ;
test('Gate 23 gets a curved bookcase behind the existing seat rows, not by the scanner',()=>{
 const shelves=gate23ReadingBlocks();
 assert.equal(shelves.length,11);
 for(const b of shelves){
  assert.ok(b.maxZ<-2.08);
  assert.ok(b.maxX<.815);
  assert.ok(b.minZ>-6.11);
 }
 const nodes=[];
 dressGate23Reading({},(_,color,x,y,z,w,h,d)=>{const n={color,x,y,z,w,h,d,rotation:{}};nodes.push(n);return n;});
 assert.equal(nodes.filter(n=>n.name?.includes('shelf')).length,44);
 assert.equal(nodes.filter(n=>n.name?.includes('collection')).length,99);
 assert.ok(new Set(nodes.filter(n=>n.name?.includes('shelf')).map(n=>n.rotation.y)).size>8);
 const east=inlineKhhGateData('khh-east');
 const gate=east.points.find(p=>p.id==='khh-boarding');
 assert.deepEqual(gate,gateToWing('khh-east',khhGatePoint(23)));
 const passage={minX:gate.x-.17,maxX:gate.x+.17,minZ:gate.z-.17,maxZ:gate.z+.17};
 assert.ok(!east.blocks.some(b=>overlaps(b,passage)));
 assert.equal(inlineKhhGateData('khh-lounge').blocks.length,37);
});
