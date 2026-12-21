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
test('every registered airport scene has a distinct noninteractive exterior profile or an intentionally closed shell',()=>{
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
  view.dispose();count++;
 }
 assert.equal(count,38);
 assert.equal(backdropFor(null,'starter-island'),null);
});
test('background never intersects a standing player in any existing movement envelope',()=>{
 for(const airport of airports.values().filter(a=>a.kind!=='landmark'))for(const [zone,room] of Object.entries(airport.rooms)){
  const b=zoneBounds(zone,room),view=render(zone,airport,room);view.root.updateMatrixWorld(true);
  for(const i of [.025,.20,.50,.80,.975])for(const j of [.05,.30,.53,.75,.95]){
   const x=b.minX+(b.maxX-b.minX)*i,z=b.minZ+(b.maxZ-b.minZ)*j;
   const ray=new T.Raycaster(new T.Vector3(x,2.3,z),new T.Vector3(0,-1,0),0,2.3);
   assert.equal(ray.intersectObject(view.root).length,0,zone+': '+x+', '+z);
  }
  view.dispose();
 }
});
test('north background extends along the full pier, culls by sector and restores shared weather color',()=>{
 const zone='north',{airport,room}=airports.owner(zone);
 const scene=new T.Scene(),stage=new T.Group(),view=render(zone,airport,room,scene,stage);
 assert.equal(view.root.children.length,Math.ceil(738.0/64));
 const original=view.root.children[0].material.color.clone();
 assert.ok(view.root.children.every(x=>x.material===view.root.children[0].material));
 assert.ok(view.root.children[0].geometry.boundingSphere.center.x<-320);
 assert.ok(view.root.children.at(-1).geometry.boundingSphere.center.x>330);
 const light=new T.HemisphereLight(),sun=new T.DirectionalLight();
 const w=mountWeather({T,scene,stage,light,sun,exposure:exposureFor(room,airport,zone)});
 w.apply({cloud:1,rain:1},1);
 assert.ok(!view.root.children[0].material.color.equals(original));
 assert.equal(stage.children.length,1);
 w.dispose();
 assert.ok(view.root.children[0].material.color.equals(original));
 let m=0,g=0;view.root.children[0].material.addEventListener('dispose',()=>m++);
 for(const obj of view.root.children)obj.geometry.addEventListener('dispose',()=>g++);
 view.dispose();assert.equal(m,1);assert.equal(g,12);assert.equal(stage.children.length,0);
});
