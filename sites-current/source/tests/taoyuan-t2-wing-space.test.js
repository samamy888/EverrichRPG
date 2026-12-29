import assert from 'node:assert/strict';
import {test} from 'node:test';
import {buildT2WingWayfinding,t2WingBlocked,t2WingSpace,t2WingPlanFeatures} from '../airports/taoyuan-t2-wing-space.js';
import {dBelt,dRideAt} from '../airport-finish.js';
import {tpePoints} from '../airports/taoyuan-journey.js';
import {c5BrowsePoint} from '../airports/taoyuan-c5-street.js';

test('wing solids are in bounds, block the glazing and respect both unmodified main walking lanes',()=>{
 for(const zone of ['gateWalk','dPier']){
  const room=t2WingSpace[zone];
  for(const s of room.solids.filter(s=>s.collision)){
   assert.ok(room.contains(s.x-s.width/2,s.z-s.depth/2));
   assert.ok(room.contains(s.x+s.width/2,s.z+s.depth/2));
   assert.ok(t2WingBlocked(zone,s.x,s.z));
  }
  for(let x=room.bounds.minX;x<=room.bounds.maxX;x+=.1){
   for(const z of [-.85,.25,1.34])assert.equal(t2WingBlocked(zone,x,z),false);
  }
 }
});

test('C garden door, C5 shop, boarding NPC and D belt/bypass are unaffected',()=>{
 for(let z=0;z<7.15;z+=.05)for(const x of [1.6,2.1,2.6])assert.ok(!t2WingBlocked('gateWalk',x,z));
 for(const {x,z} of [tpePoints.gate,c5BrowsePoint,c5BrowsePoint.shop.door])assert.ok(!t2WingBlocked('gateWalk',x,z));
 const z=(dBelt.minZ+dBelt.maxZ)/2;
 assert.ok(dRideAt({x:0,z}));
 for(let x=-10.1;x<=10.1;x+=.05)for(const dz of [z,3.9,4.8,5.7])assert.ok(!t2WingBlocked('dPier',x,dz));
});

test('same fixture drives map position and in-world sign; plans include distinct seating and belt',()=>{
 for(const zone of ['gateWalk','dPier']){
  const room=t2WingSpace[zone],features=t2WingPlanFeatures(zone),notes=[];
  buildT2WingWayfinding(zone,{g:{},box:()=>({}),sign:(_g,label,x,_y,z)=>notes.push({label,x,z})});
  const tag=zone==='gateWalk'?'C5':'D5';
  const f=room.fixtures.find(f=>f.label===tag),m=features.fixtures.find(p=>p.label===tag);
  assert.ok(f&&m&&notes.some(e=>e.label===tag&&e.x===f.x&&Math.abs(e.z-f.z-.09)<1e-8));
  assert.deepEqual({x:m.x,y:m.y},room.project(f.x,f.z));
  assert.ok(features.fixtures.filter(p=>p.kind==='seats').length>=3);
  assert.ok(features.glazing.every(p=>p.width>0&&p.height>0));
 }
 assert.ok(t2WingPlanFeatures('dPier').paths.some(p=>p.id==='moving-walkway'));
});
