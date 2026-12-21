import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three/webgpu';
import {taoyuanMapLayout} from '../airports/taoyuan-map.js';
import {createKaohsiungAirport} from '../airports/kaohsiung.js';
import {crowdFor,createAirportCrowd} from '../airport-crowd.js';
import {crowdLooks,crowdPose,wait,walk,clerk} from '../engine/crowd-model.js';
import {travelerProfile,nearestTraveler,tagTravelerName} from '../airports/traveler-dialogue.js';

test('every authored passerby in the two airports always gets a distinct name and selectable topics',()=>{
 const zones=[...taoyuanMapLayout.stations.map(([id])=>[id,crowdFor(id)]),...Object.entries(createKaohsiungAirport().rooms).map(([id,room])=>[id,room.crowd])];
 const names=new Set(),topics=new Set();
 for(const [id,roster] of zones){
  const list=roster??[],looks=crowdLooks(list);
  list.forEach((person,i)=>{
   const profile=travelerProfile(id,i,looks[i].form,person);
   if(person.role!=='traveler'){assert.equal(profile,null);return;}
   assert.ok(profile.name&&profile.question&&profile.answer&&profile.directions,id);
   assert.deepEqual(profile,travelerProfile(id,i,looks[i].form,person));
   assert.ok(!names.has(profile.name),id+': '+profile.name);
   if(person.quest)assert.equal(profile.name,tagTravelerName);
   names.add(profile.name);topics.add(profile.question);
  });
 }
 assert.ok(names.size>=175,names.size+' named travelers');
 assert.equal(topics.size,16);
});

test('talk targets follow the coordinates of the rendered walking traveler; a clerk stays a fixture',()=>{
 const g=new T.Group(),p=walk(-3,0,4,0,1);
 const c=createAirportCrowd({T,id:'khh-east',g,room:{crowd:[p,clerk(7,1),wait(9,1)]},cFigurine:true});
 for(const t of [0,1,2,3]){
  c.animate(t,0);
  const xy=crowdPose(p,0,t),visitor=c.travelerNear(xy);
  assert.ok(visitor&&visitor.x===xy.x&&visitor.z===xy.z);
  assert.equal(visitor.id,'khh-east:0');
  assert.equal(c.travelerNear({x:7,z:1}),null);
 }
 c.dispose();
});

test('the closest talk target must be within reach and not across an obstruction',()=>{
 const one={x:.50,z:.1},two={x:1.10,z:.20},far={x:1.55,z:.1},pos={x:0,z:0};
 assert.equal(nearestTraveler([far,two,one],pos),one);
 assert.equal(nearestTraveler([far,two,one],pos,{canTalk:p=>p!==one}),two);
 assert.equal(nearestTraveler([far],pos),null);
});
