import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three/webgpu';
import {backdropFor} from '../airports/backdrop-profiles.js';
import {liveAirportRegistry as airports} from '../airports/registry.js';
import {bounds} from '../route.js';
import {extraBounds} from '../airport-world.js';
import {northBounds} from '../north-layout.js';
import {aBounds} from '../a-layout.js';
import {bBounds} from '../b-concourse.js';
import {curbBounds} from '../departure-curb.js';
import {mountZoneBackdrop} from '../engine/zone-backdrop.js';
import {exposureFor} from '../airports/weather-exposure.js';
import {mountWeather} from '../engine/weather-renderer.js';

const zoneBounds=(zone,room)=>room.bounds??({north:northBounds,t1a:aBounds,t1gates:bBounds,plaza:curbBounds}[zone]??bounds[zone]??extraBounds[zone]);
const render=(zone,airport,room,scene=new T.Scene(),stage=new T.Group())=>{
 scene.background=new T.Color(0xaec7d5);
 return mountZoneBackdrop({T,scene,stage,bounds:zoneBounds(zone,room),profile:backdropFor(airport,zone),airportId:airport.id});
};
test('every registered airport backdrop is valid and never overlaps the whole playable envelope',()=>{
 let count=0;
 for(const airport of airports.values().filter(a=>a.kind!=='landmark'))for(const [zone,room] of Object.entries(airport.rooms)){
  const b=zoneBounds(zone,room),before=JSON.stringify({b,room}),view=render(zone,airport,room);
  assert.ok(view?.root.children.length,zone);
  assert.equal(JSON.stringify({b,room}),before,zone);
  assert.ok(view.root.children.length<14,zone);
  for(const m of view.root.children){
   assert.ok(m.userData.weatherTint&&m.geometry.attributes.position.count%3===0,zone);
   assert.ok(m.geometry.attributes.position.count<28000,zone);
   assert.ok(m.geometry.attributes.position.array.every(Number.isFinite),zone);
  }
  view.root.updateMatrixWorld(true);
  for(const i of Array.from({length:15},(_,n)=>(n+.5)/15))for(const j of Array.from({length:15},(_,n)=>(n+.5)/15)){
   const x=b.minX+(b.maxX-b.minX)*i,z=b.minZ+(b.maxZ-b.minZ)*j;
   const ray=new T.Raycaster(new T.Vector3(x,2.3,z),new T.Vector3(0,-1,0),0,2.3);
   assert.equal(ray.intersectObject(view.root).length,0,zone+': '+x+', '+z);
  }
  view.dispose();count++;
 }
 assert.equal(count,airports.values().filter(a=>a.kind!=='landmark').reduce((n,a)=>n+Object.keys(a.rooms).length,0));
 assert.equal(backdropFor(null,'starter-island'),null);
});
