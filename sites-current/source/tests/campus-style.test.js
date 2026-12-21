import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {makeCampus} from '../chibi-campus.js';

test('campus uses its own smooth head, continuous pleated geometry and articulated clothes',()=>{
 const root=new T.Group(),upper=new T.Group();root.add(upper);
 const limbs=[-1,1].map(side=>({side,leg:new T.Group(),arm:new T.Group()}));
 for(const {arm,leg} of limbs){root.add(leg);upper.add(arm);}
 const look=makeCampus({T,root,upper,limbs});
 assert.equal(look.top.parent,upper);
 assert.equal(look.skirt.parent,root);
 assert.ok(look.top.getObjectByName('Campus B · soft face')?.isMesh);
 assert.ok(look.skirt.children[0].geometry.attributes.normal.count>=192);
 assert.ok(look.skirt.children[0].geometry.index.count>=864);
 for(let i=0;i<2;i++){
  assert.equal(look.feet[i].parent,limbs[i].leg);
  assert.equal(look.arms[i].parent,limbs[i].arm);
 }
 assert.ok([look.top,look.skirt,...look.arms,...look.feet].every(part=>!part.visible));
});

test('the JRPG face draws both eyes on the head surface, not as forward eyeballs',()=>{
 const root=new T.Group(),upper=new T.Group();root.add(upper);
 const {top}=makeCampus({T,root,upper,limbs:[]});
 const head=top.getObjectByName('Campus B · soft face');
 head.geometry.computeBoundingBox();
 const eyes=top.children.filter(x=>x.name==='Campus eye · warm sclera');
 assert.equal(eyes.length,2);
 for(const eye of eyes){
  assert.ok(eye.geometry.attributes.position.count>100);
  eye.geometry.computeBoundingBox();
  assert.ok(eye.geometry.boundingBox.max.z<head.geometry.boundingBox.max.z+.003);
 }
});

test('campus side-part combines a continuous sculpted cap with lightweight colored locks',()=>{
 const root=new T.Group(),upper=new T.Group();root.add(upper);
 const {top}=makeCampus({T,root,upper,limbs:[]});
 const hairs=top.children.filter(x=>x.name.startsWith('Campus hair'));
 assert.equal(hairs.filter(x=>x.name==='Campus hair · swept short bob').length,1);
 assert.equal(hairs.length,11);
 let indices=0;
 for(const {geometry,material} of hairs){
  assert.equal(material.vertexColors,true);
  assert.equal(geometry.attributes.position.count,geometry.attributes.color.count);
  assert.ok(geometry.attributes.normal.array.every(Number.isFinite));
  indices+=geometry.index.count;
 }
 assert.ok(indices<60000);
});
