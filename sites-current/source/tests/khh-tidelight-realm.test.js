import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {liveAirportRegistry} from '../airports/registry.js';
import {arrivalMirror,arrivalMirrorBlock,arrivalMirrorReturn,khhTidelightRealm,grantKhhTidelight,newKhhMirrorMob} from '../airports/khh-tidelight-realm.js';
import {resolveKhhGameplayDestination} from '../airports/khh-gameplay-mode.js';
import {passageLanding} from '../engine/passages.js';
import {canMapTravel} from '../world-map.js';
import {hudAction} from '../hud-actions.js';
import {debugRequestedZone} from '../airports/debug-zone.js';
import {airportMapJump,mapResumeDestination} from '../airport-map-jump.js';

test('mirror is an invitation in KHH public 1F, not a door, boarding route or map shortcut',()=>{
 const {airport:a,room:r}=liveAirportRegistry.owner(khhTidelightRealm);
 assert.equal(a.id,'khh');
 assert.equal(r.title,'高雄潮光秘境');
 assert.equal(hudAction(arrivalMirror),'看潮光鏡');assert.equal(hudAction(r.points[0]),'回迎客大廳');
 assert.ok(a.map.hiddenStations.includes(khhTidelightRealm));
 assert.equal(canMapTravel(khhTidelightRealm,{current:'khh-arrival',layout:a.map}),false);
 assert.equal(airportMapJump({from:'khh-arrival',to:khhTidelightRealm}).allowed,false);
 assert.equal(airportMapJump({from:khhTidelightRealm,to:'khh-arrival'}).allowed,false);
 assert.equal(mapResumeDestination(khhTidelightRealm,khhTidelightRealm),null);
 assert.deepEqual(liveAirportRegistry.doors(khhTidelightRealm),[]);
 assert.ok(Object.values(a.doors).flat().every(p=>p.to!==khhTidelightRealm&&p.source!==khhTidelightRealm));
 assert.ok(a.rooms['khh-arrival'].points.includes(arrivalMirror));
 for(const mode of ['debug','formal'])assert.equal(resolveKhhGameplayDestination('khh-arrival',mode),'khh-arrival');
 assert.ok(Math.hypot(r.spawn.x-r.points[0].x,r.spawn.z-r.points[0].z)<r.points[0].radius);
 const runtime=readFileSync(new URL('../game.js',import.meta.url),'utf8');
 assert.match(runtime,/start\('khh-arrival',false,arrivalMirrorReturn\)/);
});
test('production ignores URL room overrides, while local debug supports legacy gate and MRT aliases',()=>{
 for(const [zone,expected] of [[khhTidelightRealm,khhTidelightRealm],['khh-east-gates','khh-east'],['khh-west-gates','khh-lounge'],['transfer','tpe-mrt-a13'],['tpe-mrt-a12','tpe-mrt-a12'],['khh-arrival','khh-arrival']]){
  const flags=new URLSearchParams({zone});
  for(const production of [false,undefined,'true',1])assert.equal(debugRequestedZone(production,flags),null);
  assert.equal(debugRequestedZone(true,flags),expected);
 }
 assert.equal(debugRequestedZone(true,new URLSearchParams()),null);
});
test('existing baggage and pickup hall landings can approach the new mirror without blocked steps',()=>{
 const {airport:a,room:r}=liveAirportRegistry.owner('khh-arrival');
 const b=r.bounds;
 const free=({x,z})=>x>b.minX+.15&&x<b.maxX-.15&&z>b.minZ+.15&&z<b.maxZ-.15&&
  !r.blocks.some(p=>x>p.minX-.115&&x<p.maxX+.115&&z>p.minZ-.115&&z<p.maxZ+.115);
 assert.ok(r.blocks.includes(arrivalMirrorBlock));
 assert.ok(free(arrivalMirrorReturn));
 assert.ok(free(arrivalMirror));
 for(const origin of ['khh-pickup','khh-baggage-claim','khh-checkin']){
  const door=liveAirportRegistry.doors(origin).find(d=>d.to==='khh-arrival');
  assert.ok(door,origin);
  const p=passageLanding(door,door.center,liveAirportRegistry.doors('khh-arrival'));
  const stack=[[0,0]],seen=new Set();let reached=false;
  while(stack.length&&!reached){
   const [u,v]=stack.pop(),key=u+','+v;
   if(seen.has(key))continue;
   seen.add(key);
   const pos={x:p.x+u*.16,z:p.z+v*.16};
   if(!free(pos))continue;
   reached=Math.hypot(pos.x-arrivalMirror.x,pos.z-arrivalMirror.z)<=.24;
   stack.push([u-1,v],[u+1,v],[u,v-1],[u,v+1]);
  }
  assert.ok(reached,origin+' → mirror action');
 }
});
test('KHH mirror reward is one-time; collected save revisits a calm realm',()=>{
 assert.equal(newKhhMirrorMob().hp,3);
 assert.deepEqual(grantKhhTidelight(false),{changed:true,coins:30});
 assert.deepEqual(grantKhhTidelight(true),{changed:false,coins:0});
 assert.equal(newKhhMirrorMob(true).hp,0);
});
