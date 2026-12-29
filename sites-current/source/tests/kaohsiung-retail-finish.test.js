import test from 'node:test';
import assert from 'node:assert/strict';
import {facadeInSightline,finishFor} from '../airports/kaohsiung-retail-finish.js';
import {retailFor,retailBlocks} from '../airports/kaohsiung-retail.js';
test('cutaway only dims a foreground facade that screens the player',()=>{
 const plane={x:6,w:5,h:3.1,z:2};
 assert.equal(facadeInSightline({x:5.2,z:1.1},{x:12,y:12,z:16},plane),true);
 assert.equal(facadeInSightline({x:-6,z:1.1},{x:3,y:12,z:16},plane),false);
 assert.equal(facadeInSightline({x:6,z:3},{x:15,y:12,z:18},plane),false);
 assert.equal(facadeInSightline({x:6,z:-4},{x:15,y:12,z:18},plane),false);
});
