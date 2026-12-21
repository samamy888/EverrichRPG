import test from 'node:test';
import assert from 'node:assert/strict';
import {createSharedWeather} from '../engine/shared-weather.js';
import {sharedForecastAt,sharedWeatherEpoch} from '../engine/world-weather.js';
import {handleSocial} from '../social-server/api.mjs';

test('world weather preserves cadence and smooth shared transitions from UTC',()=>{
 const t=s=>sharedForecastAt(sharedWeatherEpoch+s*1000);
 assert.equal(t(30).condition,'clear');
 assert.equal(t(100).condition,'cloudy');
 assert.equal(t(165).condition,'rain');
 assert.equal(t(220).condition,'cloudy');
 assert.equal(t(285).condition,'clear');
 assert.equal(t(-20).condition,'cloudy');
 assert.deepEqual([t(160).cloud,t(160).rain],[.63,0]);
 assert.ok(Math.abs(t(161.8).cloud-.815)<1e-10&&Math.abs(t(161.8).rain-.5)<1e-10);
 assert.deepEqual([t(170).cloud,t(170).rain],[1,1]);
});
test('weather endpoint is public, uncached, and needs no D1 binding',async t=>{
 const serverTime=sharedWeatherEpoch+165_000;
 t.mock.timers.enable({apis:['Date'],now:serverTime});
 const response=await handleSocial(new Request('https://airport-rpg.example.test/api/social/weather'),{});
 assert.equal(response.status,200);
 assert.equal(response.headers.get('cache-control'),'no-store');
 assert.deepEqual(await response.json(),{serverTime,...sharedForecastAt(serverTime)});
});
test('clients with opposite wall clock skew converge and advance while hidden',async()=>{
 const serverTime=sharedWeatherEpoch+165_000;
 let clock=5000,visible=true,hits=0;
 function client(skew,startingClock=0){
  return createSharedWeather({
   wallNow:()=>serverTime+skew,clockNow:()=>clock+startingClock,visible:()=>visible,
   fetchWeather:async()=>{hits++;return {ok:true,json:async()=>({serverTime})};},
  });
 }
 const one=client(-140_000),two=client(60_000,40_000);
 assert.notEqual(one.get().condition,two.get().condition);
 await Promise.all([one.sync(),one.sync(),two.sync()]);
 assert.equal(hits,2);
 assert.deepEqual(one.get(),two.get());
 assert.equal(one.get().condition,'rain');
 visible=false;clock+=60_001;
 assert.equal(one.tick(0).condition,'cloudy');
 assert.equal(hits,2);
 visible=true;
 one.tick();await one.sync();
 assert.equal(hits,3);
});
test('bad clock samples do not change phase; retries use a bounded schedule',async()=>{
 const serverTime=sharedWeatherEpoch+165_000;
 let clock=0,hits=0;
 const weather=createSharedWeather({
  wallNow:()=>serverTime-140_000,clockNow:()=>clock,
  fetchWeather:async()=>{
   hits++;
   if(hits===1){clock+=5100;return {ok:true,json:async()=>({serverTime})};}
   if(hits===2)return {ok:true,json:async()=>({serverTime:'unknown'})};
   return {ok:true,json:async()=>({serverTime})};
  },
 });
 assert.equal(await weather.sync(),false);
 assert.equal(weather.get().condition,'clear');
 weather.tick();await Promise.resolve();assert.equal(hits,1);
 clock=15_001;weather.tick();assert.equal(await weather.sync(),false);
 assert.equal(weather.get().condition,'clear');
 clock=30_002;weather.tick();assert.equal(await weather.sync(),true);
 assert.equal(weather.get().condition,'rain');
});
