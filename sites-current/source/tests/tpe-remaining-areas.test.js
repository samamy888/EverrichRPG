import {longWing,extensionBlocked,buildLongWing,disposeLongWing} from '../airports/taoyuan-long-wings.js';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as T from 'three';
import {bounds,arrival,isBlocked} from '../route.js';
import {extraBounds} from '../airport-world.js';
import {dArtBlocked,dBelt,dRideAt,advanceDBelt} from '../airport-finish.js';
import {passagesFor,passageLanding,passageCrossing,worldAt} from '../walk-passages.js';
import {c5StreetBlocked} from '../airports/taoyuan-c5-street.js';
import {dressCorridorExpansion,t2SeatBays} from '../airports/taoyuan-corridor-layout.js';
import {dPierLayout,dPierAdditions} from '../airports/taoyuan-d-pier.js';
import {curbRampPoint,dressCurbRoadEnds,tpeCurbRoadEnds} from '../tpe-curb-roads.js';
import {curbBounds} from '../departure-curb.js';

test('larger duty-free and C rooms keep aisle, garden doors and original arrivals clear',()=>{
 for(const [id,w] of [['terminal',26.2],['gateWalk',longWing.gateWalk.range[1]-longWing.gateWalk.range[0]]]){
  const area=bounds[id];
  assert.equal(area.maxX-area.minX,w);
  const blocked=(x,z)=>extensionBlocked(id,x,z)||isBlocked(id,x,z)||(id==='gateWalk'&&c5StreetBlocked(x,z));
  for(let x=area.minX+.25;x<area.maxX;x+=.25)for(const z of [-.65,.25,1.15])
   assert.ok(!blocked(x,z),id+':'+x+':'+z);
  for(const [x,z] of t2SeatBays[id])assert.ok(blocked(x,z)&&!blocked(x,z-.8));
  for(const doorway of passagesFor(id)){
   assert.equal(passageCrossing(id,worldAt(doorway,-.5),worldAt(doorway,.1)),doorway);
   const back=passagesFor(doorway.to).find(d=>d.to===id),p=passageLanding(back,back.center);
   assert.ok(p.x>area.minX&&p.x<area.maxX&&p.z>area.minZ&&p.z<area.maxZ);
   assert.ok(!blocked(p.x,p.z));
  }
 }
 assert.ok(!isBlocked('terminal',arrival.fromForest.x,arrival.fromForest.z));
});
test('seat rows and new landings sit on actual rendered corridor flooring',()=>{
 for(const id of Object.keys(t2SeatBays)){
  const g=new T.Group(),box=(g,_c,x,y,z,w,h,d)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d));o.position.set(x,y,z);g.add(o);return o;};
  const sign=()=>{};
  dressCorridorExpansion(id,{g,box,sign});
  const extensions=buildLongWing(id,{T,g,box,sign});
  const floor=[];g.traverse(o=>{if(o.isMesh&&(o.position.y===-.053||o.userData.staticAirportFloor))floor.push(new T.Box3().setFromObject(o));});

  for(const p of [...t2SeatBays[id].map(([x,z])=>({x,z})),...passagesFor(id).map(p=>worldAt(p,-1.08))]){
   assert.ok(floor.some(b=>p.x>=b.min.x-.018&&p.x<=b.max.x+.018&&p.z>=b.min.z-.018&&p.z<=b.max.z+.018));
  }
  assert.equal(g.children.filter(o=>o.name==='TPE · inset waiting seat').length,t2SeatBays[id].length*4);
  disposeLongWing(extensions);
 }
});
test('D new waiting bays do not close the bypass or touch the old moving belt',()=>{
 assert.equal(extraBounds.dPier,dPierLayout.bounds);
 for(let x=-10;x<=10;x+=.125)for(const z of [4,4.8,5.6]){
  assert.ok(!dArtBlocked(x,z));assert.equal(advanceDBelt({x,z},.2),x);
 }
 for(const b of dPierAdditions)assert.ok(dArtBlocked((b.minX+b.maxX)/2,(b.minZ+b.maxZ)/2));
 const z=(dBelt.minZ+dBelt.maxZ)/2;
 assert.ok(dRideAt({x:0,z})&&advanceDBelt({x:0,z},.2)>0);
});
test('3F approach and exit stay apart and never enter the playable curb',()=>{
 const g=new T.Group(),owned=new Set(),own=o=>(owned.add(o),o);
 const root=dressCurbRoadEnds({T,g,own});
 const roads=root.children.filter(o=>o.name.endsWith('asphalt'));
 assert.equal(roads.length,2);
 for(const [i,end] of tpeCurbRoadEnds.entries()){
  const start=curbRampPoint(end,0),last=curbRampPoint(end,1),road=roads[i];
  assert.ok(last.x*end.side>start.x*end.side&&last.z>start.z+5&&last.y<start.y);
  const b=new T.Box3().setFromObject(road);
  assert.ok(b.max.x<curbBounds.minX||b.min.x>curbBounds.maxX);
  assert.ok(b.min.z>curbBounds.maxZ);
  assert.ok(owned.has(road.geometry)&&owned.has(road.material));
 }
 assert.ok(curbRampPoint(tpeCurbRoadEnds[0],1).x<0&&curbRampPoint(tpeCurbRoadEnds[1],1).x>0);
 for(const item of owned)item.dispose();
});
