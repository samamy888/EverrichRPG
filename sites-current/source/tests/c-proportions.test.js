import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three/webgpu';
import {cHeight,cHeightScale,cBeanFace} from '../c-proportions.js';
import {createAirportCrowd,wait,clerk,walk} from '../engine/crowd-model.js';
test('C study keeps the soles on the floor and scales limbs separately from the head',()=>{
 assert.equal(cHeight(0),0);
 assert.equal(cHeight(.087),.087);
 for(const p of [.11,.43,.86])assert.ok(Math.abs(cHeight(p-.00001)-cHeight(p+.00001))<.00005);
 assert.ok(cHeight(.4)<.31);
 assert.ok(cHeight(.8)<.62);
 assert.ok(cHeight(1.4)>1.23);
 assert.equal(cHeightScale(1),1.09);
});
test('oval painted eyes survive crowd animation and roles keep their distinct geometry',()=>{
 const g=new T.Group(),crowd=createAirportCrowd({T,g,id:'khh-departure',khh:true,cFigurine:true,list:[wait(0,0),clerk(0,1,'security'),clerk(0,2,'passport'),walk(0,3,0,4,1)]});
 const eyes=new T.Color(),m=new T.Matrix4();
 const faces=g.getObjectByName('CROWD · faces');
 const heads=g.getObjectByName('C travelers · carved short-neck heads');const hm=new T.Matrix4();
 for(let i=0;i<24;i++){
  crowd.animate(i*.13,0);
  let beans=0;
  for(let p=0;p<faces.count;p++){
   faces.getColorAt(p,eyes);
   if(eyes.getHex()!==cBeanFace.ink)continue;
   beans++;faces.getMatrixAt(p,m);
   const w=Math.hypot(...m.elements.slice(0,3)),h=Math.hypot(...m.elements.slice(4,7));
   assert.ok(h/w>1.7&&h/w<2.3);
   heads.getMatrixAt(Math.floor((beans-1)/2),hm);
   const headHeight=Math.hypot(...hm.elements.slice(4,7));
   assert.ok(h/headHeight>.175&&h/headHeight<.197);
  }
  assert.equal(beans,8);
  assert.equal(g.getObjectByName('C travelers · painted smile').count,4);
  assert.ok(g.children.every(batch=>batch.count<=batch.instanceMatrix.count));
 }
 crowd.dispose();
});
test('NPC nose is sculpted into its head, with a small point and no separate nose bead',async()=>{
 const {crowdFaceGeometry,crowdFaceFront}=await import('../engine/c-crowd-face.js');
 const g=crowdFaceGeometry(T);
 const p=g.attributes.position;
 assert.ok(p.array.every(Number.isFinite));
 assert.ok(g.attributes.normal.array.every(Number.isFinite));
 assert.ok(crowdFaceFront(0,1.063)>crowdFaceFront(0,1.11)+.022);
 const mid=p.count;assert.ok(mid>=1000&&mid<2400);
 g.dispose();
});
