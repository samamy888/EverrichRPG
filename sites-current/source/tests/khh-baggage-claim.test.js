import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {liveAirportRegistry} from '../airports/registry.js';
import {khhBaggage,khhBaggageRoom} from '../airports/kaohsiung-baggage.js';
import {canMapTravel} from '../world-map.js';
import {floorOfKhh,khhFloors} from '../airports/kaohsiung-floorplan.js';
import {insideRect,moveInRoom} from '../engine/room-movement.js';
import {passageCrossing,passageLanding,limitAtPassageWalls} from '../engine/passages.js';

test('2F descends into 1F baggage before the one-way link to the existing public hall',()=>{
 const airport=liveAirportRegistry.airport('khh'),from='khh-arrival-corridor',end='khh-arrival';
 assert.deepEqual(liveAirportRegistry.links(from),[khhBaggage]);
 assert.deepEqual(liveAirportRegistry.links(khhBaggage),[end]);
 assert.ok(!liveAirportRegistry.links(end).includes(khhBaggage));
 assert.equal(canMapTravel(khhBaggage,{current:end,layout:airport.map}),false);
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
test('both original baggage carousels render and carry looping luggage independently',()=>{
 const g=new T.Group(),labels=[];
 const geo=(p,c,x,y,z,w,h,d)=>{
  const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c}));mesh.position.set(x,y,z);p.add(mesh);return mesh;
 };
 const sign=(p,s,...args)=>{labels.push(s);return geo(p,0x000000,...args,.3,.02);};
 const a=khhBaggageRoom.decorate({T,g,box:geo,disc:geo,sign,own:o=>o});
 assert.deepEqual(labels.slice(0,2),['A  行李轉盤','B  行李轉盤']);
 for(const side of ['A','B']){
  assert.ok(g.getObjectByName('Baggage '+side+' · silver bumper'));
  assert.ok(g.getObjectByName('Baggage '+side+' · red waiting line'));
  const luggage=g.getObjectsByProperty('name','Baggage '+side+' · moving suitcase');
  assert.equal(luggage.length,5);
  a.animate(0);const x=luggage[0].position.x;
  a.animate(4);assert.notEqual(luggage[0].position.x,x);
 }
});
