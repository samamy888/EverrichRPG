import test from 'node:test';
import assert from 'node:assert/strict';
import {airportWorld} from '../airport-world.js';
import {advanceDBelt,dArtBlocked,dBelt,dRideAt,finishLabels} from '../airport-finish.js';
import {airportAtlas} from '../atlas.js';
import {passagesFor,worldAt} from '../walk-passages.js';

test('every public stop and the fictional forest have their own art brief',()=>{
 const expected=[...Object.keys(airportWorld),'terminal','gateWalk','forest'].sort();
 assert.equal(expected.length,19);
 assert.deepEqual(Object.keys(finishLabels).sort(),expected);
 assert.deepEqual(airportAtlas.zones.map(z=>z.id).sort(),expected);
 assert.equal(new Set(Object.values(finishLabels)).size,expected.length);
});
test('D connecting walk and its doors stay open beside the moving belt',()=>{
 for(let x=-10.19;x<=10.19;x+=.07)for(const z of [-.843,.25,1.34])assert.equal(dArtBlocked(x,z),false);
 for(const door of passagesFor('dPier')){
  const {x,z}=worldAt(door,-.36);
  assert.equal(dArtBlocked(x,z),false);
 }
 const z=(dBelt.minZ+dBelt.maxZ)*.5;
 assert.equal(dArtBlocked(-7.45,dBelt.minZ),false);
 assert.equal(dArtBlocked(0,dBelt.minZ),true);
 assert.equal(dArtBlocked(0,z),false);
 assert.equal(dRideAt({x:0,z}),true);
 assert.equal(advanceDBelt({x:0,z},.5),dBelt.speed*.5);
 assert.equal(advanceDBelt({x:dBelt.maxX-.01,z},.5),dBelt.maxX);
 assert.equal(advanceDBelt({x:0,z:.25},.5),0);
});
