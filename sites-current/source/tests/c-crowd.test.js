import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three/webgpu';
import {createAirportCrowd,walk,wait,clerk} from '../engine/crowd-model.js';
test('instanced C travelers replace legacy figures in both airports with all staff on the same renderer',()=>{
 for(const khh of [false,true]){
  const g=new T.Group(),old=new T.Group();
  const list=[walk(0,0,0,3,1),wait(1,1,.9,2),clerk(-1,0,'airport')];
  const make=(group,style)=>createAirportCrowd({T,id:khh?'khh-checkin':'t2hall',g:group,list,khh,cFigurine:style});
  const c=make(g,true),prev=make(old,false);c.animate(0,0);prev.animate(0,0);
  assert.deepEqual(g.userData.counts,old.userData.counts);
  assert.deepEqual(g.userData.counts,{travelers:2,staff:1,travelerLooks:{male:1,female:1}});
  const x=g.getObjectByName('C travelers · carved short-neck heads');
  assert.equal(x.count,3);assert.equal(old.getObjectByName(x.name),undefined);
  const oldBoxes=g.getObjectByName('CROWD · outfits, luggage and badges');
  assert.equal(oldBoxes.count,0);assert.ok(old.getObjectByName(oldBoxes.name).count>0);
  const a=new T.Matrix4(),b=new T.Matrix4();x.getMatrixAt(0,a);
  c.animate(1,0);x.getMatrixAt(0,b);assert.notDeepEqual(a.elements,b.elements);
  for(const ob of g.children.filter(o=>o.isInstancedMesh))assert.ok(ob.count<=ob.instanceMatrix.count);
  c.dispose();prev.dispose();
 }
});
