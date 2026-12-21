import test from 'node:test';
import assert from 'node:assert/strict';
import {c5StreetLinks,c5StreetBlocked,c5StreetBlocks,c5Bay,c5BrowsePoint} from '../airports/taoyuan-c5-street.js';
import {blockedAreas,isBlocked} from '../route.js';
test('surveyed C5-style bay preserves both directions of the playable main aisle',()=>{
 assert.equal(c5StreetLinks.length,4);
 assert.equal(new Set(c5StreetLinks).size,4);
 for(let x=c5Bay.minX;x<c5Bay.maxX;x+=.10)for(const z of [-.80,0,.25,.80]){
  assert.equal(c5StreetBlocked(x,z)||isBlocked('gateWalk',x,z),false);
 }
 for(const b of c5StreetBlocks){
  assert.ok(c5StreetBlocked((b.minX+b.maxX)/2,(b.minZ+b.maxZ)/2));
  assert.ok(b.minX>=c5Bay.minX&&b.maxX<=c5Bay.maxX);
 }
 assert.equal(c5StreetBlocked(c5BrowsePoint.x,c5BrowsePoint.z),false);
 assert.ok(blockedAreas('gateWalk').every(b=>b.maxX<=c5Bay.minX||b.minX>=c5Bay.maxX||(b.minZ??-Infinity)>=c5Bay.maxZ||b.maxZ<=c5Bay.minZ));
});
