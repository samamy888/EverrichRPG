import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as T from 'three/webgpu';
import {createAirportCrowd,wait,clerk} from '../engine/crowd-model.js';

test('NPC batches keep role colors and share toon material and a mapped face guide',()=>{
 const g=new T.Group(),a=createAirportCrowd({T,g,id:'khh-departure',khh:true,cFigurine:true,
   list:[wait(-3,0),clerk(-1,0,'security'),clerk(1,0,'passport'),clerk(3,0,'beauty')]});
 a.animate(0,0);
 const h=g.getObjectByName('C travelers · carved short-neck heads');
 assert.equal(h.count,4);
 assert.ok(h.material.isMToonNodeMaterial&&h.material.shadingShiftTexture);
 assert.equal(h.geometry.attributes.uv.count,h.geometry.attributes.position.count);
 for(const batch of g.children.filter(x=>x.count>0)){assert.ok(batch.material.isMToonNodeMaterial,batch.name);assert.ok(batch.instanceColor);}
 const c=new T.Color();const colors=[];
 for(let i=0;i<h.count;i++){h.getColorAt(i,c);colors.push(c.getHex());}
 assert.ok(new Set(colors).size>1);
 a.dispose();
});
