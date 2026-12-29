import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {liveAirportRegistry} from '../airports/registry.js';
import {khhBaggage,khhBaggageRoom} from '../airports/kaohsiung-baggage.js';
import {airportMapJump} from '../airport-map-jump.js';
import {floorOfKhh,khhFloors} from '../airports/kaohsiung-floorplan.js';
import {insideRect,moveInRoom} from '../engine/room-movement.js';
import {passageCrossing,passageLanding,limitAtPassageWalls} from '../engine/passages.js';

test('2F descends into 1F baggage before the one-way link to the existing public hall',()=>{
 const airport=liveAirportRegistry.airport('khh'),from='khh-arrival-corridor',end='khh-arrival';
 assert.deepEqual(liveAirportRegistry.links(from),[khhBaggage]);
 assert.deepEqual(liveAirportRegistry.links(khhBaggage),[end]);
 assert.ok(!liveAirportRegistry.links(end).includes(khhBaggage));
 assert.equal(airportMapJump({from:end,to:khhBaggage}).allowed,true);
 assert.equal(floorOfKhh(khhBaggage),'1F');
 assert.ok(khhFloors['1F'].areas.some(a=>a.id===end));
 const enter=liveAirportRegistry.doors(from)[0],leave=liveAirportRegistry.doors(khhBaggage);
 let p=passageLanding(enter,0,leave),hit=null;
 const b=khhBaggageRoom.bounds, blocked=(x,z)=>khhBaggageRoom.blocks.some(q=>insideRect(q,x,z));
 for(let i=0;!hit&&i<480;i++){
  const before={...p};
  moveInRoom(p,{x:0,y:-1},1/60,b,4.35,q=>limitAtPassageWalls(leave,q),blocked);
  hit=passageCrossing(leave,before,p);
 }
 assert.equal(hit?.to,end);
 const land=passageLanding(hit,0,liveAirportRegistry.doors(end));
 assert.ok(insideRect(airport.rooms[end].bounds,land.x,land.z));
 for(const x of [-6.05,6.05])assert.ok(!blocked(x,1.70)&&blocked(x,-.7));
});
