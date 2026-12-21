import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {liveAirportRegistry} from '../airports/registry.js';
import {passageCrossing,passageLanding} from '../engine/passages.js';
import {khh2fStairs,arrivalStairCut,arrivalStairWeight,dressKhh2fCorridor} from '../airports/kaohsiung-2f-corridor.js';
import {khhBaggage,khhBaggageRoom} from '../airports/kaohsiung-baggage.js';

test('down stair cut preserves forward landing without changing the one-way route',()=>{
 const doors=liveAirportRegistry.doors('khh-arrival-corridor');
 const z=khh2fStairs.exit;
 const edge=passageCrossing(doors,{x:0,z:z+.16},{x:0,z:z-.16});
 assert.equal(edge.to,khhBaggage);
 const landing=passageLanding(edge,0,liveAirportRegistry.doors(khhBaggage));
 assert.deepEqual(landing,khhBaggageRoom.spawn);
 assert.equal(landing.yaw,Math.PI);
 assert.deepEqual(liveAirportRegistry.links(khhBaggage),['khh-arrival']);
 assert.ok(arrivalStairCut.swap<arrivalStairCut.finish);
 const total=arrivalStairCut.hold+arrivalStairCut.ease;
 assert.equal(arrivalStairWeight(total),1);
 assert.equal(arrivalStairWeight(arrivalStairCut.ease/2),.5);
 assert.equal(arrivalStairWeight(0),0);
});
test('the stair has a broad visible lower-hall preview with an uncovered central sightline',()=>{
 const g=new T.Group();
 const box=(p,c,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c}));m.position.set(x,y,z);p.add(m);return m;};
 const decorate=dressKhh2fCorridor({g,T,box,own:o=>o,texture:()=>null});
 const entry=g.getObjectByName('arrival landing · 1F approach');
 const floor=g.getObjectByName('1F continuous warm limestone');
 assert.ok(floor.geometry.parameters.width>20);
 assert.ok(floor.position.z-floor.geometry.parameters.depth/2<khh2fStairs.exit-8);
 assert.ok(entry.getObjectsByProperty('name','square lower-hall light').length>25);
 const head=g.getObjectByName('arrival landing · removable lower ceiling');
 decorate.view(null,{x:0,y:1.8,z:-27});assert.equal(head.visible,false);
 assert.equal(g.getObjectByName('arrival landing · distant ceiling beyond the opening').visible,true);
 decorate.view(null,{x:0,y:.02,z:-34});assert.equal(head.visible,true);
 g.updateMatrixWorld(true);
 const eye=new T.Vector3(0,1.43,khh2fStairs.top-.10),aim=new T.Vector3(0,-khh2fStairs.drop+.075,khh2fStairs.exit-5);
 const ray=new T.Raycaster(eye,aim.clone().sub(eye).normalize(),0,eye.distanceTo(aim)-.05);
 assert.ok(!ray.intersectObjects(entry.children,true).some(hit=>hit.object!==floor));
});
test('2F third-person cuts the roof while first-person keeps the actual white ceiling and sees through glazing',()=>{
 const g=new T.Group();
 const box=(p,c,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c}));m.position.set(x,y,z);p.add(m);return m;};
 const art=dressKhh2fCorridor({g,T,box,own:o=>o,texture:()=>null});
 const roof=g.getObjectByName('2F · low white ceiling');
 const head=g.getObjectByName('arrival landing · removable lower ceiling');
 const floorCamera=new T.Vector3(0,2.49,-2);
 art.view(null,floorCamera,0,false,new T.OrthographicCamera());assert.equal(roof.visible,false);assert.equal(head.visible,false);
 art.view(null,new T.Vector3(0,1.45,-2),0,false,new T.PerspectiveCamera());assert.equal(roof.visible,true);
 g.updateMatrixWorld(true);
 const windows=g.getObjectsByProperty('name','2F · translucent window');
 assert.ok(windows.some(m=>m.position.x<0)&&windows.some(m=>m.position.x>0));
 for(const m of windows){
  const ray=new T.Raycaster(new T.Vector3(0,1.54,m.position.z+.3),new T.Vector3(Math.sign(m.position.x),0,0),3.8,4.56);
  const hits=ray.intersectObject(m.parent,true).map(h=>h.object);
  assert.ok(hits.includes(m));
  assert.ok(hits.every(hit=>hit.name!=='matte white wall shell'),'glazing cannot have an opaque wall directly behind it');
 }
});
