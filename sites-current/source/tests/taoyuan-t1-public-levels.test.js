import test from 'node:test';
import assert from 'node:assert/strict';
import {taoyuanT1PublicSpaces,taoyuanT1PublicRooms,t1PublicAnchors,t1PublicB1,t1PublicB2,t1Public4F} from '../airports/taoyuan-t1-public-levels.js';
const standsOnFloor=(space,x,z)=>space.solids.some(p=>p.kind==='floor'&&Math.abs(x-p.x)<=p.width/2&&Math.abs(z-p.z)<=p.depth/2);
test('T1 public landing points use actual floor and shared collision',()=>{
 for(const [id,space] of Object.entries(taoyuanT1PublicSpaces)){
  assert.equal(taoyuanT1PublicRooms[id].blocks,space.blocks);
  for(const {x,z} of Object.values(t1PublicAnchors[id])){
   assert.ok(space.contains(x,z)&&standsOnFloor(space,x,z)&&!space.blocked(x,z),id);
   const point=space.project(x,z);
   assert.ok(point.x>0&&point.y>0);
  }
 }
});
test('B1 south connection, B2 offset connection and 4F spine remain clear',()=>{
 const straight=(room,a,b)=>{
  const s=taoyuanT1PublicSpaces[room];
  for(let i=0;i<=60;i++){
   const t=i/60,x=a[0]*(1-t)+b[0]*t,z=a[1]*(1-t)+b[1]*t;
   assert.ok(standsOnFloor(s,x,z)&&!s.blocked(x,z),`${room} ${x} ${z}`);
  }
 };
 straight(t1PublicB1,[-22,-13],[-22,13]);straight(t1PublicB1,[-22,13],[23,13]);straight(t1PublicB1,[23,13],[23,-12]);
 straight(t1PublicB2,[0,13],[5,1]);straight(t1PublicB2,[5,1],[5,-10]);straight(t1PublicB2,[5,-10],[8,-10]);
 straight(t1Public4F,[0,12],[0,-16]);
 assert.ok(taoyuanT1PublicSpaces[t1PublicB1].blocked(0,0));
 assert.ok(taoyuanT1PublicSpaces[t1PublicB2].blocked(-2,-12));
 assert.ok(taoyuanT1PublicSpaces[t1Public4F].blocked(6,5));
});
