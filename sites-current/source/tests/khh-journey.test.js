import {test} from 'node:test';
import assert from 'node:assert/strict';
import {blankJourney,readJourney,journeyEvent,journeyPoints} from '../airports/khh-journey.js';
import {advanceKhhDeparture,checkpointBands,departureExitEdge} from '../airports/kaohsiung-departure.js';
import {createKaohsiungAirport} from '../airports/kaohsiung.js';
import {hudAction} from '../hud-actions.js';

test('mock boarding cannot skip check-in, physical screening or passport control',()=>{
 let data=blankJourney();
 const doEvent=e=>{const outcome=journeyEvent(data,e);data=outcome.journey;return outcome;};
 for(const e of ['board','passport','screen','accept-invalid'])assert.equal(doEvent(e).changed,false);
 assert.equal(doEvent('checkin').changed,true);
 assert.equal(doEvent('board').changed,false);
 assert.equal(doEvent('passport').changed,false);
 assert.equal(advanceKhhDeparture(0,{x:0,z:checkpointBands[0]+.2},{x:0,z:checkpointBands[0]-.2}),1);
 assert.equal(doEvent('screen').changed,true);
 assert.equal(doEvent('board').changed,false);
 assert.equal(advanceKhhDeparture(1,{x:0,z:checkpointBands[1]+.2},{x:0,z:checkpointBands[1]-.2}),2);
 assert.equal(doEvent('passport').changed,true);
 assert.equal(doEvent('board').changed,true);
 assert.equal(doEvent('board').changed,false);
 assert.equal(readJourney(JSON.parse(JSON.stringify(data))).flight,'boarded');
});

test('NPC luggage tag quest is optional and the reward cannot be claimed twice',()=>{
 let data=readJourney({flight:'nonsense',errand:null});
 assert.deepEqual(data,blankJourney());
 assert.equal(journeyEvent(data,'return-tag').reward,0);
 data=journeyEvent(data,'accept-tag').journey;
 assert.equal(journeyEvent(data,'accept-tag').changed,false);
 let result=journeyEvent(data,'return-tag');
 assert.equal(result.reward,20);
 assert.equal(result.journey.flight,'new');
 assert.equal(journeyEvent(result.journey,'return-tag').reward,0);
});

test('check-in, service, guards, traveler and boarding have reachable interaction points outside furniture',()=>{
 const {rooms}=createKaohsiungAirport();
 for(const [name,p] of Object.entries(journeyPoints)){
  const room=Object.values(rooms).find(r=>r.points.includes(p));
  assert.ok(room,name+' must exist in a playable room');
  const {minX,maxX,minZ,maxZ}=room.bounds;
  assert.ok(p.x>minX&&p.x<maxX&&p.z>minZ&&p.z<maxZ,name);
  assert.ok(!room.blocks.some(b=>p.x>b.minX&&p.x<b.maxX&&p.z>b.minZ&&p.z<b.maxZ),name);
  assert.ok(hudAction(p),name);
 }
});

test('a traveler can reach the quest, checkout and boarding interactions by walking the open aisles',()=>{
 const {rooms,doors}=createKaohsiungAirport();
 const u='khh-airside-u',mid='khh-checkin',hub='khh-departure',east='khh-east';
 function reachable(id,from,to){
  const {bounds,blocks}=rooms[id],step=.17;
  const open=(x,z)=>x>=bounds.minX&&x<=bounds.maxX&&z>=bounds.minZ&&z<=bounds.maxZ
   &&!blocks.some(b=>x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ);
  assert.ok(open(from.x,from.z),id+' start is walkable');
  const queue=[[0,0]],seen=new Set(['0,0']);
  for(let i=0;i<queue.length;i++){
   const [dx,dz]=queue[i],x=from.x+step*dx,z=from.z+step*dz;
   if(Math.hypot(x-to.x,z-to.z)<(to.radius??.25))return;
   for(const [nx,nz] of [[dx+1,dz],[dx-1,dz],[dx,dz+1],[dx,dz-1]]){
    const key=nx+','+nz;
    if(!seen.has(key)&&open(from.x+step*nx,from.z+step*nz)){queue.push([nx,nz]);seen.add(key);}
   }
  }
  assert.fail(id+' cannot reach '+JSON.stringify(to));
 }
 reachable(mid,rooms[mid].spawn,journeyPoints.checkin);
 reachable(mid,journeyPoints.checkin,journeyPoints.info);
 for(const door of doors[mid].filter(d=>d.to===hub))reachable(mid,journeyPoints.info,{x:door.center,z:door.edge+.40});
 reachable(hub,rooms[hub].spawn,{x:0,z:departureExitEdge+.41});
 const gift=rooms[u].points.find(p=>p.shop?.key==='central-gifts');
 assert.ok(gift);
 reachable(u,rooms[u].spawn,gift);
 const bend=doors[u].find(d=>d.to===east);
 reachable(u,gift,{x:bend.center,z:bend.edge+.46});
 reachable(east,rooms[east].spawn,journeyPoints.traveler);
 reachable(east,journeyPoints.traveler,journeyPoints.gate);
});
