import test from 'node:test';
import assert from 'node:assert/strict';
import {advanceDBelt,dArtBlocked,dBelt,dRideAt} from '../airport-finish.js';
import {passagesFor,worldAt} from '../walk-passages.js';
import {dPierAdditions} from '../airports/taoyuan-d-pier.js';


test('D connecting walk and its doors stay open beside the moving belt',()=>{
 for(let x=-10.19;x<=10.19;x+=.07)for(const z of [-.843,.25,1.34])assert.equal(dArtBlocked(x,z),false);
 for(const door of passagesFor('dPier')){
  const {x,z}=worldAt(door,-.36);
  assert.equal(dArtBlocked(x,z),false);
 }
 for(let x=-10;x<=10;x+=.125)for(const z of [4,4.8,5.6]){assert.ok(!dArtBlocked(x,z));assert.equal(advanceDBelt({x,z},.2),x);}
 for(const b of dPierAdditions)assert.ok(dArtBlocked((b.minX+b.maxX)/2,(b.minZ+b.maxZ)/2));
 const z=(dBelt.minZ+dBelt.maxZ)*.5;
 assert.equal(dArtBlocked(-7.45,dBelt.minZ),false);
 assert.equal(dArtBlocked(0,dBelt.minZ),true);
 assert.equal(dArtBlocked(0,z),false);
 assert.equal(dRideAt({x:0,z}),true);
 assert.equal(advanceDBelt({x:0,z},.5),dBelt.speed*.5);
 assert.equal(advanceDBelt({x:dBelt.maxX-.01,z},.5),dBelt.maxX);
 assert.equal(advanceDBelt({x:0,z:.25},.5),0);
});
