import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three/webgpu';
import {headquartersPack,headquartersFloors,headquartersEntry,isHeadquartersZone} from '../headquarters.js';
import {renderHeadquartersDirectory} from '../headquarters-ui.js';
import {liveAirportRegistry,airportSession} from '../airports/registry.js';
import {starterDestinations} from '../starter-profile.js';
import {renderAirportRoom} from '../engine/terminal-room.js';
import {nearbyFixture} from '../engine/npc-interaction.js';
import {headquartersStreetId,headquartersStreetRoom} from '../headquarters-street.js';
import {enterIslandHome} from '../island-home.js';
import {insideRect} from '../engine/room-movement.js';

test('there are seven numbered indoor floors and a separate outdoor rooftop',()=>{
 assert.deepEqual(headquartersFloors.map(f=>f.level),['1F','2F','3F','4F','5F','6F','7F','屋頂']);
 assert.equal(isHeadquartersZone('hq-8f'),false);
 assert.ok(headquartersFloors.slice(0,7).every(f=>f.name==='辦公室'));
 assert.equal(headquartersPack.rooms['hq-7f'].weather.rain,null);
 assert.ok(headquartersPack.rooms['hq-rooftop'].weather.rain);
 assert.deepEqual(starterDestinations(liveAirportRegistry).map(a=>a.id),['tpe','khh']);
});
test('entry, every elevator destination and exit are routable, and every lift landing is accessible',()=>{
 let from='khh-curb';
 for(const f of headquartersFloors){
  const room=headquartersPack.rooms[f.id],lift=room.points.find(p=>p.id==='hq-elevator');
  const blocked=(x,z)=>room.blocks.some(b=>insideRect(b,x,z));
  assert.ok(lift);
  for(let i=0;i<=12;i++){
   const x=room.spawn.x+(lift.x-room.spawn.x)*i/12,z=room.spawn.z+(lift.z-room.spawn.z)*i/12;
   assert.equal(blocked(x,z),false,f.id);
  }
  assert.equal(nearbyFixture(room.points,{x:lift.x,z:lift.z+.6},blocked).id,'hq-elevator');
  assert.deepEqual(airportSession.route({from,to:f.id}),{allowed:true,destination:f.id,notice:null});
  from=f.id;
 }
 assert.ok(headquartersPack.rooms[headquartersEntry].points.some(p=>p.id==='hq-street-out'));
 assert.equal(airportSession.route({from:headquartersEntry,to:'khh-curb'}).allowed,true);
});
test('all floor models assemble with distinct geometry, and the roof has a skyline',()=>{
 const shape=(g,c,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);g.add(m);return m;};
 const fingerprints=[];
 for(const f of headquartersFloors){
  const g=new T.Group(),scene=new T.Scene();
  const component=renderAirportRoom({id:f.id,room:headquartersPack.rooms[f.id],scene,T,g,box:shape,disc:shape,sphere:shape,sign(){}});
  assert.ok(g.children.length>16);
  fingerprints.push(g.children.map(n=>n.position.toArray().join('/')).join(','));
  assert.equal(g.children.some(n=>n.position.y<-3),f.id==='hq-rooftop');
  component.dispose();
 }
 assert.equal(new Set(fingerprints).size,8);
});
test('directory disables the current floor and offers a distinct rooftop button',()=>{
 const el=()=>({dataset:{},nodes:[],handlers:{},attrs:{},append(...nodes){this.nodes.push(...nodes)},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,v){this.handlers[k]=v}});
 const travel=[];
 const directory=renderHeadquartersDirectory({createElement:el},{current:'hq-7f',fromLift:true,onTravel:id=>travel.push(id)});
 assert.equal(directory.nodes.length,8);
 assert.equal(directory.nodes[6].disabled,true);
 assert.equal(directory.nodes[6].attrs['aria-current'],'location');
 assert.equal(directory.nodes[7].nodes[0].textContent,'屋頂');
 directory.nodes[7].handlers.click();
 assert.deepEqual(travel,['hq-rooftop']);
});

test('the 1F entrance is two-way, and the taxi is reachable from the pavement',()=>{
 const outside=headquartersStreetRoom;
 assert.equal(liveAirportRegistry.owner(headquartersStreetId).room,outside);
 assert.ok(isHeadquartersZone(headquartersStreetId));
 assert.ok(outside.weather.rain);
 assert.equal(headquartersPack.rooms[headquartersEntry].weather.rain,null);
 const blocked=(x,z)=>outside.blocks.some(b=>insideRect(b,x,z))||!insideRect(outside.bounds,x,z);
 const door=outside.points.find(p=>p.id==='hq-street-in'),taxi=outside.points.find(p=>p.id==='island-home-taxi');
 for(const target of [door,taxi]){
  for(let i=0;i<=20;i++){
   const x=outside.spawn.x+(target.x-outside.spawn.x)*i/20,z=outside.spawn.z+(target.z-outside.spawn.z)*i/20;
   assert.equal(blocked(x,z),false,target.id);
  }
  assert.equal(nearbyFixture(outside.points,{x:target.x,z:target.z},blocked).id,target.id);
 }
 for(const [from,to] of [[headquartersEntry,headquartersStreetId],[headquartersStreetId,headquartersEntry]])
  assert.deepEqual(airportSession.route({from,to}),{allowed:true,destination:to,notice:null});
 const state={profilePhase:'settled',coins:30};
 assert.equal(enterIslandHome(state,headquartersEntry),false);
 assert.equal(enterIslandHome(state,headquartersStreetId),true);
 assert.deepEqual(state,{profilePhase:'settled',coins:30,islandHome:true});
});
test('the street model includes its two parked cars and the taxi off the walkable pavement',()=>{
 const shape=(g,c,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);g.add(m);return m;};
 const g=new T.Group(),scene=new T.Scene(),room=headquartersStreetRoom;
 const component=renderAirportRoom({id:headquartersStreetId,room,scene,T,g,box:shape,disc:shape,sphere:shape,sign(){}});
 const cars=g.children.filter(n=>n.userData.curbModel);
 assert.equal(cars.length,3);
 assert.ok(cars.every(c=>c.position.z>room.bounds.maxZ+1.2));
 const taxi=cars.find(c=>c.userData.curbModel==='cross');
 assert.equal(taxi.position.x,room.points[1].x);
 assert.ok(taxi.children.length>20);
 component.dispose();
});
test('the level map distinguishes the 1F lobby and street without adding a ninth lift stop',()=>{
 const el=()=>({dataset:{},nodes:[],handlers:{},attrs:{},append(...nodes){this.nodes.push(...nodes)},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,v){this.handlers[k]=v}});
 const directory=renderHeadquartersDirectory({createElement:el},{current:headquartersStreetId,onTravel(){}});
 assert.equal(directory.nodes.length,9);
 assert.equal(directory.nodes[0].nodes[1].textContent,'室內 · 辦公室與接待處');
 assert.equal(directory.nodes[1].dataset.hqFloor,headquartersStreetId);
 assert.equal(directory.nodes[1].disabled,true);
 assert.ok(directory.nodes.filter(n=>n.dataset.hqFloor!==headquartersStreetId).every(n=>!n.disabled&&n.handlers.click));
 const readOnly=renderHeadquartersDirectory({createElement:el},{current:headquartersStreetId});
 assert.ok(readOnly.nodes.every(n=>n.disabled&&!n.handlers.click));
});
