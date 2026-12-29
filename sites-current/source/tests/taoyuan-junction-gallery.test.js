import {test} from 'node:test';
import assert from 'node:assert/strict';
import {galleryEntries,galleryShape} from '../airports/taoyuan-junction-gallery.js';
import {t1ControlSpace,t1StemSections,t1ControlOutline} from '../airports/taoyuan-t1-control-space.js';
import {worldAt} from '../engine/passages.js';
import {entranceBlocked} from '../passage-entrance.js';
test('T1 stem taper has an open corridor and real collision at the shoulders',()=>{
 for(const s of t1StemSections){
  assert.ok(!t1ControlSpace.blocked(5.8,s.z));
  assert.ok(!t1ControlSpace.blocked(s.left+.15,s.z));
  assert.ok(t1ControlSpace.blocked(s.left-.15,s.z));
  assert.ok(t1ControlSpace.blocked(s.right+.15,s.z));
 }
 assert.ok(t1StemSections[0].width>t1StemSections[7].width);
 assert.ok(t1ControlOutline.length>24);
});
test('T2 gallery shares portal plane and reciprocal width and maintains clear centreline',()=>{
 for(const id of ['atrium','dPier','gateWalk'])for(const e of galleryEntries(id)){
  const p=e.portal;
  assert.equal(p.width,1.35);
  assert.ok(e.slices.at(-1).half>e.slices[0].half);
  assert.ok(galleryShape(e,(x,z)=>({x,y:z})).endsWith('Z'));
  for(const off of [-.1,-.01,0])for(const lateral of [-1.1,0,1.1]){
   const q=worldAt(p,off,lateral);assert.ok(!entranceBlocked(id,q.x,q.z));
  }
 }
});
