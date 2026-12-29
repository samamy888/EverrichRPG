import assert from 'node:assert/strict';
import test from 'node:test';
import {crowdFor,crowdPose,crowdFloor} from '../airport-crowd.js';
import {taoyuanAirport} from '../airports/registry.js';
import {tpeA12,tpeA13} from '../airports/taoyuan-transport.js';
import {passagesFor,worldAt} from '../walk-passages.js';
import {atriumUpper} from '../atrium.js';
import {liveAirportRegistry} from '../airports/registry.js';
import {tpePublicUpperIds} from '../airports/taoyuan-public-upper.js';
const travelersFor=id=>liveAirportRegistry.owner(id)?.room?.crowd??crowdFor(id);

const zones=Object.keys(taoyuanAirport.rooms);
const compactZones=new Set([...tpePublicUpperIds,'tpe-t2-public-b1','tpe-t2-public-b2','tpe-t1-public-b1','tpe-t1-public-b2','tpe-t1-public-4f','tpe-t1-curb','tpe-t1-arrival','tpe-t1-meet','tpe-arrival-2f']);

test('passenger areas populated; retail has staff, forest stays unchanged',()=>{
 for(const id of zones.filter(id=>id!=='forest'))assert.ok(travelersFor(id).filter(p=>p.role==='traveler').length>=(compactZones.has(id)?2:4),id);
 for(const id of ['terminal','gateWalk','dPier'])assert.ok(crowdFor(id).some(p=>p.role==='shop'||p.role==='beauty'),id);
 assert.equal(crowdFor('terminal').filter(p=>p.role==='traveler').length,12);
 assert.equal(crowdFor('forest').length,0);
 assert.equal(crowdFloor('atriumDeck',-4),atriumUpper.y);
 assert.ok(crowdFloor('t1a',8)<0);
});
test('travelers walk and turn inside authored segments; staff stay at the counter',()=>{
 for(const id of zones)for(const [i,p] of travelersFor(id).entries()){
  const positions=[];
  for(let t=0;t<86;t+=1.7){
   const {x,z,yaw}=crowdPose(p,i,t);assert.ok(Number.isFinite(yaw));
   assert.ok(x>=Math.min(p.x,p.toX??p.x)-.001&&x<=Math.max(p.x,p.toX??p.x)+.001);
   assert.ok(z>=Math.min(p.z,p.toZ??p.z)-.001&&z<=Math.max(p.z,p.toZ??p.z)+.001);
   positions.push(x+'/'+z);
  }
  assert.equal(new Set(positions).size===1,p.toX===undefined,id);
 }
});

import {crowdLooks} from '../engine/crowd-model.js';
import {createKaohsiungAirport} from '../airports/kaohsiung.js';
test('every populated scene is balanced by traveler, not by random chance or staff count',()=>{
 const groups=[...zones.map(id=>travelersFor(id)),...Object.values(createKaohsiungAirport().rooms).map(r=>r.crowd)];
 for(const list of groups){
  const looks=crowdLooks(list).filter((_,i)=>list[i].role==='traveler');
  assert.ok(Math.abs(looks.filter(r=>r.form==='female').length-looks.filter(r=>r.form==='male').length)<=1);
 }
 assert.equal(new Set(crowdLooks(crowdFor('terminal')).filter(r=>r.form==='female').map(r=>r.hair)).size,3);
});

test('both station rosters render inside platform bounds and clear of boarding and passage approaches',()=>{
 for(const id of [tpeA12,tpeA13]){
  const room=taoyuanAirport.rooms[id],{bounds,spawn,points}=room;
  assert.ok(room.crowd.length>=4,id+' runtime custom room roster');
  const anchors=[spawn,{x:0,z:.32},...passagesFor(id).map(door=>worldAt(door,-.36))];
  for(const [i,p] of room.crowd.entries())for(let t=0;t<120;t+=.1){
   const {x,z}=crowdPose(p,i,t);
   assert.ok(x>=bounds.minX+.5&&x<=bounds.maxX-.5&&z>=bounds.minZ+.5&&z<=bounds.maxZ-.5,id);
   for(const q of points)assert.ok(Math.hypot(x-q.x,z-q.z)>q.radius+.4,id+' boarding marker');
   for(const q of anchors)assert.ok(Math.hypot(x-q.x,z-q.z)>.95,id+' arrival/exit');
  }
 }
});
