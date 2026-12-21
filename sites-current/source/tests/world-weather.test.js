import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three/webgpu';
import {createWorldWeather,forecastAt} from '../engine/world-weather.js';
import {newRainBatch,mountWeather,rainCaps} from '../engine/weather-renderer.js';
import {exposureFor,starterIslandWeather} from '../airports/weather-exposure.js';
import {starterIslandRoom} from '../starter-island.js';
import {liveAirportRegistry} from '../airports/registry.js';

test('auto forecast cycles, and manual switching does not snap or reset the global clock',()=>{
 assert.deepEqual([0,94.99,95,160,215,255].map(forecastAt),['clear','clear','cloudy','rain','cloudy','clear']);
 const w=createWorldWeather();
 assert.equal(w.tick(95).condition,'cloudy');
 assert.equal(w.set('rain'),true);
 assert.equal(w.get().rain,0);
 const half=w.tick(1.8);assert.ok(half.rain>.4&&half.rain<.6);
 w.set('clear');assert.equal(w.get().rain,half.rain);
 assert.equal(w.tick(3.6).cloud,0);
 assert.equal(w.set('thunder'),false);
 assert.equal(w.set('auto'),true);
 assert.equal(w.tick(3.6).condition,'cloudy');
 assert.ok(Math.abs(w.tick(0).elapsed-104)<1e-8);
});
test('every live scene receives an exposure; no interior or cabin receives rain',()=>{
 const exteriorIds=new Set(['plaza','tpe-t1-curb','tpe-observation-north-5f','observation','forest','khh-curb','khh-pickup','sea-breeze-island','hq-rooftop','hq-street']);
 for(const airport of liveAirportRegistry.values())for(const [id,room] of Object.entries(airport.rooms)){
  const exposure=exposureFor(room,airport,id);
  assert.equal(!!exposure.rain,exteriorIds.has(id),id);
  assert.ok(exposure.ambient>=0&&exposure.ambient<=1);
  if(exposure.rain){assert.ok(exposure.sky);assert.ok(exposure.rain.maxZ>exposure.rain.minZ);}
 }
 assert.equal(exposureFor(starterIslandRoom,undefined,'starter-island'),starterIslandWeather);
 assert.equal(exposureFor({style:{roof:false}},undefined,'future-indoor').rain,null);
 assert.ok(exposureFor(null,liveAirportRegistry.airport('tpe'),'plaza').rain.minZ>-1.30);
});
test('a pooled rain mesh stays above ground and outside dry roofs; mobile and reduced motion cap rendering',()=>{
 const {rain:area,shelters}=starterIslandWeather;
 const r=newRainBatch(T,area,0,shelters);const geo=r.group.geometry;
 assert.equal(r.group.visible,false);
 r.step(.01,1);assert.equal(geo.drawRange.count,rainCaps.desktop*2);
 let hidden=0;
 for(let f=0;f<12;f++){
  r.step(.06,1,{mobile:true});
  const position=geo.attributes.position.array;
  assert.equal(geo.drawRange.count,rainCaps.mobile*2);
  for(let i=0;i<geo.drawRange.count;i+=2){
   const k=i*3;
   const [x,y,z,tailX,tailY]=position.slice(k,k+6);
   assert.ok(x>=area.minX&&x<=area.maxX&&z>=area.minZ&&z<=area.maxZ&&y>0&&tailY<=6.18);
   if(shelters.some(b=>x>=b.minX&&tailX<=b.maxX&&z>=b.minZ&&z<=b.maxZ)){
    assert.equal(y,tailY);hidden++;
   }
  }
 }
 assert.ok(hidden>0);
 r.step(.04,1,{reduced:true});assert.equal(r.group.visible,false);
 assert.equal(geo.drawRange.count,0);
 let n=0;geo.addEventListener('dispose',()=>n++);
 r.dispose();assert.equal(n,1);
});
test('outdoor sky and backdrop share a tint, travel clears rain and never changes the forecast',()=>{
 const world=createWorldWeather();
 world.set('rain');const cur=world.tick(4);
 const stage=new T.Group(),scene=new T.Scene(),light=new T.HemisphereLight(0xffffff,0x227777,2),sun=new T.DirectionalLight(0xffe9c1,2);
 scene.background=new T.Color(0xb5dde5);
 const fog=scene.fog=new T.Fog(0xaaccdd,10,32),fogBase=fog.color.clone();
 const sea=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial());sea.userData.weatherTint=true;stage.add(sea);
 const clear=scene.background.clone(),a=mountWeather({T,stage,scene,light,sun,exposure:starterIslandWeather});
 a.apply(cur,.01,{mobile:false});
 assert.equal(stage.children.length,2);assert.equal(stage.children[1].visible,true);
 assert.equal(scene.background.equals(clear.clone().multiply(sea.material.color)),true);
 assert.ok(sun.intensity<2);
 a.dispose();
 assert.equal(stage.children.length,1);assert.ok(scene.background.equals(clear));assert.ok(fog.color.equals(fogBase));assert.equal(sun.intensity,2);
 const zone=liveAirportRegistry.owner('khh-baggage-claim');
 const b=mountWeather({T,stage,scene,light,sun,exposure:exposureFor(zone.room,zone.airport,'khh-baggage-claim')});
 b.apply(world.get(),.01);assert.equal(stage.children.length,1);assert.ok(scene.background.equals(clear));
 assert.equal(world.get().condition,'rain');assert.ok(sun.intensity>1.8);b.dispose();
});
