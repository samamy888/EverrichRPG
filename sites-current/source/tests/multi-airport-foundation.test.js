import test from 'node:test';
import assert from 'node:assert/strict';
import {createAirportRegistry} from '../engine/airport-registry.js';
import {passageCrossing,passageLanding,worldAt} from '../engine/passages.js';
import {beltAt,walkBelt,moveInRoom,insideRect} from '../engine/room-movement.js';
import {taoyuanAirport} from '../airports/registry.js';
import {makeSampleChapter} from '../airports/chapter-template.js';
import {createKaohsiungAirport} from '../airports/kaohsiung.js';
import {canMapTravel} from '../world-map.js';
const buildKaohsiungPlan=()=>({...createKaohsiungAirport(),status:'planned',entryZone:null,rooms:{},doors:{},map:null});
test('second airport registers from data without changing TPE or unlocking planned KHH',()=>{
 const sample=makeSampleChapter(),r=createAirportRegistry([taoyuanAirport,buildKaohsiungPlan(),sample]);
 assert.deepEqual(r.resolve('khh','tpe'),{kind:'locked'});
 assert.deepEqual(r.resolve(sample.id,'tpe'),{kind:'enter-airport',airport:sample.id,zone:sample.entryZone});
 assert.equal(r.owner('plaza').airport,taoyuanAirport);
 assert.equal(r.owner('sample-concourse').airport,sample);
 assert.deepEqual(r.links(sample.entryZone),['sample-concourse']);
 assert.ok(canMapTravel('sample-concourse',{current:sample.entryZone,layout:sample.map}));
 assert.equal(canMapTravel('plaza',{current:sample.entryZone,layout:sample.map}),false);
});
test('shared walking, door landing and moving walkway apply to another chapter',()=>{
 const a=makeSampleChapter(),r=createAirportRegistry([a]),room=a.rooms[a.entryZone],routes=r.doors(a.entryZone);
 const p=routes[0],start=worldAt(p,-.2),end={...start};
 assert.ok(moveInRoom(end,{x:1,y:0},.11,room.bounds,4.35,null,(x,z)=>room.blocks.some(b=>insideRect(b,x,z)))>.2);
 const crossed=passageCrossing(routes,start,end);assert.equal(crossed,p);
 const landing=passageLanding(p,.25,r.doors(p.to));assert.ok(landing.x>-7.84);assert.equal(landing.z,.25);assert.equal(landing.yaw,Math.PI/2);
 const point={x:0,z:2.75},belt=beltAt(a.rooms[p.to].belts,point);
 assert.equal(walkBelt(belt,point,.5),.9);
});
test('validation rejects hidden cross-airport doors, duplicate IDs and invalid entry',()=>{
 const a=makeSampleChapter();
 assert.throws(()=>createAirportRegistry([a,a]),/Invalid airport/);
 assert.throws(()=>createAirportRegistry([{...a,entryZone:'invalid'}]),/no playable entry/);
 assert.throws(()=>createAirportRegistry([{...a,doors:{...a.doors,[a.entryZone]:[{source:a.entryZone,to:'plaza'}]}}]),/leaves its chapter/);
 assert.throws(()=>createAirportRegistry([{...buildKaohsiungPlan(),entryZone:'fake'}]),/cannot expose an entry/);
});
