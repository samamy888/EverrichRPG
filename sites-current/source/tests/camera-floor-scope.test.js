import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {publicEscalatorPose,publicEscalatorRide} from '../engine/escalator-motion.js';

test('camera floor remains available to frame rendering outside the interaction block',()=>{
 const source=readFileSync(new URL('../game.js',import.meta.url),'utf8');
 const helper=source.match(/^function cameraFloorY\(\)\{[\s\S]*?^\}/m)?.[0];
 assert.ok(helper,'cameraFloorY must be declared at module scope, not inside the movement block');
 assert.match(source,/^ const playerY=cameraFloorY\(\);/m);
 const context={ride:null,passage:null,publicEscalatorPose,sitting:null,mode:'ordinary',playerPos:{z:0},extensionHeight:()=>0,isA:()=>false,isB:()=>false,fullArt:false,customRoom:()=>null,beltAt:()=>null};
 assert.equal(runInNewContext(helper+'\ncameraFloorY()',context),0);
 assert.equal(runInNewContext(helper+'\ncameraFloorY()', {...context,ride:{y:1.5}}),1.5);
 assert.equal(runInNewContext(helper+'\ncameraFloorY()', {...context,customRoom:()=>({walkHeight:()=>.7})}),.7);
 const ride={publicRide:true,swapped:false,edge:{axis:'z',center:-8,dir:-1,edge:-2.9,fromFloor:'3F',toFloor:'4F'},elapsed:publicEscalatorRide.swap/2};
 assert.equal(runInNewContext(helper+'\ncameraFloorY()', {...context,passage:ride}),publicEscalatorRide.rise/2);
 assert.equal(runInNewContext(helper+'\ncameraFloorY()', {...context,passage:{...ride,swapped:true}}),0);
});
