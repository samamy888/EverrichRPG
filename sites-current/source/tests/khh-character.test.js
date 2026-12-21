import assert from 'node:assert/strict';
import {test} from 'node:test';
import {clerkMotion,crowdShoeLift,khhUniform,longSkirt,playerShoeLift,shortSkirt,skirtGait,trolleyPose,travelLook} from '../airports/kaohsiung-character.js';
import {crowdPose,walk} from '../engine/crowd-model.js';
test('KHH traveler wardrobe mixes trousers, denim, short and long skirts without changing heights',()=>{
 const clothes=Array.from({length:12},(_,i)=>travelLook(i%2?'female':'male',i));
 assert.deepEqual(new Set(clothes),new Set(['denim','short-skirt','trousers','long-skirt']));
 assert.ok(shortSkirt.h < longSkirt.h);
});
test('KHH shoe lift prevents toes and heels clipping at full stride',()=>{
 for(const skirt of [false,true])for(let i=-50;i<=50;i++){
  const angle=skirt?skirtGait(i*.009):i*.009;
  const bottom=(skirt?-.3965:-.396),tip=angle>=0?(skirt?.1695:.2155):(skirt?-.0795:-.1095);
  assert.ok(.40+playerShoeLift(angle,skirt)+bottom*Math.cos(angle)-tip*Math.sin(angle)>=.0069);
  assert.ok(.068+crowdShoeLift(angle,skirt)-.051*Math.cos(angle)-(skirt?.1165:.1525)*Math.abs(Math.sin(angle))>=.0059);
 }
});
test('luggage maintains clear separation from feet and rolls forward while traveler walks',()=>{
 const trip=walk(0,0,3,0,1);
 for(let t=0;t<10;t+=.023){
  const p=crowdPose(trip,0,t),next=crowdPose(trip,0,t+.023);
  assert.ok(next.distance+1e-7>=p.distance);
  const bag=trolleyPose(p.gait,p.bob,p.distance),[x,y,z]=bag.case,[hx,hy,hz]=bag.grip;
  assert.ok(x-.263/2>.18+.129+.10 && z<-.53 && y>.18);
  assert.ok(hx<x&&hz>z&&hy>y&&hy<.69);
  assert.ok(bag.wheelRoll>=0&&bag.wheelRoll<2*Math.PI);
 }
});
test('uniform roles differ and clerk motion offers greeting, restocking and reduced motion',()=>{
 assert.equal(new Set(['beauty','gifts','airport','coach'].map(k=>khhUniform(k).style)).size,4);
 assert.ok(clerkMotion(2.26,0,false).wave>.6);
 assert.ok(clerkMotion(6.8,0,false).stock>.98);
 assert.equal(clerkMotion(6.8,0,false,false).stock,0);
 assert.deepEqual(clerkMotion(2.15,0,true),{wave:0,stock:0});
});
