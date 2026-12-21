import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

test('camera floor remains available to frame rendering outside the interaction block',()=>{
 const source=readFileSync(new URL('../game.js',import.meta.url),'utf8');
 const helper=source.match(/^function cameraFloorY\(\)\{[\s\S]*?^\}/m)?.[0];
 assert.ok(helper,'cameraFloorY must be declared at module scope, not inside the movement block');
 assert.match(source,/^ const playerY=cameraFloorY\(\);/m);
 const context={ride:null,sitting:null,mode:'ordinary',playerPos:{z:0},isA:()=>false,isB:()=>false,fullArt:false,customRoom:()=>null,beltAt:()=>null};
 assert.equal(runInNewContext(helper+'\ncameraFloorY()',context),0);
 assert.equal(runInNewContext(helper+'\ncameraFloorY()', {...context,ride:{y:1.5}}),1.5);
 assert.equal(runInNewContext(helper+'\ncameraFloorY()', {...context,customRoom:()=>({walkHeight:()=>.7})}),.7);
});
