import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {expeditionCabin,expeditionIsland,expeditionRooms,expeditionDesk,expeditionEvent,expeditionResume,expeditionCoins,expeditionPrize,playExpeditionAtGate,readExpedition} from '../airports/sea-expedition.js';
import {insideRect,moveInRoom} from '../engine/room-movement.js';
import {liveAirportRegistry} from '../airports/registry.js';
import {airportMapJump} from '../airport-map-jump.js';
import {renderAirportRoom} from '../engine/terminal-room.js';
import {newTideGuard,tickTideGuard,strikeTideGuard,tideRadius,tideHP} from '../engine/tide-combat.js';
import {combatPose,attackTiming,newMagicBolt,advanceMagicBolt} from '../engine/combat-motion.js';
import {wardrobeItem,setWardrobeEquipped,equippedOutfit,wardrobeStock} from '../paper-doll.js';

test('gate 23 into cabin, island, return cabin, real KHH arrivals and one redemption',()=>{
 const path=[['board',expeditionCabin],['landIsland',expeditionIsland],['defeat',expeditionIsland],['boardReturn',expeditionCabin],['landKhh','khh-arrival-corridor'],['descend','khh-baggage-claim'],['exitClaim','khh-arrival'],['redeem',null]];
 let state=readExpedition(null);
 assert.equal(playExpeditionAtGate(1,{flight:'cleared'},state),false);
 assert.equal(playExpeditionAtGate(2,{flight:'screened'},state),false);
 assert.equal(playExpeditionAtGate(2,{flight:'cleared'},state),true);
 for(const completed of [0,1])for(const [next,destination] of path){
  if(next!=='redeem')assert.equal(expeditionEvent(state,'redeem').changed,false);
  const copy=JSON.parse(JSON.stringify(state)),out=expeditionEvent(copy,next);
  assert.equal(out.changed,true,next);state=out.value;
  assert.equal(expeditionResume(state),destination);
  assert.equal(out.coins,next==='redeem'?expeditionCoins:0);
  assert.equal(out.prize,!completed&&next==='redeem'?expeditionPrize:null);
  if(next==='redeem')assert.equal(expeditionEvent(state,'redeem').coins,0);
 }
 assert.equal(state.runs,2);
 assert.equal(playExpeditionAtGate(2,{flight:'boarded'},state),true);
});

test('cabin aisle reaches row 12, island travel points and arena are walkable; no map teleport',()=>{
 const a=liveAirportRegistry.airport('khh');
 const reachable=(room,x,z)=>insideRect(room.bounds,x,z)&&!room.blocks.some(b=>insideRect(b,x,z));
 const cabin=expeditionRooms[expeditionCabin],island=expeditionRooms[expeditionIsland];
 for(const [id,room] of Object.entries(expeditionRooms)){
  assert.equal(liveAirportRegistry.owner(id).room,room);
  assert.equal(airportMapJump({from:'khh-arrival',to:id}).allowed,false);
  for(const p of room.points)assert.ok(reachable(room,p.x,p.z),p.h);
 }
 const c={...cabin.spawn};
 for(let i=0;i<200;i++)moveInRoom(c,{x:0,y:-1},1/60,cabin.bounds,3.0,null,(x,z)=>!reachable(cabin,x,z));
 assert.ok(c.z<cabin.points[0].z);
 for(let z=-7;z<=9;z+=.1)assert.ok(reachable(island,0,z));
 assert.ok(reachable(a.rooms['khh-arrival'],expeditionDesk.x,expeditionDesk.z));
 assert.equal(wardrobeItem(expeditionPrize).slot,'bag');
 assert.ok(!wardrobeStock('west-coach').some(p=>p.id===expeditionPrize));
 const owner={wardrobeOwned:[expeditionPrize]};
 assert.equal(setWardrobeEquipped(owner,expeditionPrize,true),true);assert.equal(equippedOutfit(owner).bag,expeditionPrize);
});
test('telegraph hits once, can be evaded, and five attacks beat the boss',()=>{
 const m=newTideGuard(),p={x:0,z:m.z+1.67};
 assert.equal(tickTideGuard(m,p,.5).cue,'windup');
 assert.equal(tickTideGuard(m,p,.4).damage,0);
 assert.equal(tickTideGuard(m,{x:tideRadius+.4,z:m.z},.5).damage,0);
 assert.equal(tickTideGuard(m,p,.03).damage,0);
 tickTideGuard(m,p,1);tickTideGuard(m,p,.5);
 assert.equal(tickTideGuard(m,p,1).damage,1);
 assert.equal(tickTideGuard(m,p,.04).damage,0);
 assert.equal(strikeTideGuard(m,{x:5,z:m.z}),false);
 for(let i=0;i<tideHP;i++)assert.equal(strikeTideGuard(m,p),true);
 assert.equal(strikeTideGuard(m,p),false);
 assert.equal(m.phase,'down');
});
test('slash anticipates then follows through; magic charges then collides before passing the target',()=>{
 for(const [k,interval] of Object.entries(attackTiming)){
  assert.equal(combatPose(k,0).armX,0);
  assert.notEqual(combatPose(k,interval.impact).armX,0);
  assert.equal(combatPose(k,interval.duration).armX,0);
 }
 assert.ok(combatPose('slash',.207).sweep>.2);
 const bolt=newMagicBolt({x:0,z:0},Math.PI);
 assert.equal(advanceMagicBolt(bolt,.10,{x:0,z:-5,hp:5}).hit,false);
 assert.deepEqual(advanceMagicBolt(bolt,.49,{x:0,z:-5,hp:5}),{bolt:null,hit:true});
 assert.deepEqual(advanceMagicBolt(bolt,.49,{x:0,z:-5,hp:5},(_x,z)=>z<-2),{bolt:null,hit:false});
 assert.equal(advanceMagicBolt(bolt,.90,{x:0,z:-20,hp:5}).bolt,null);
});
test('both expedition scenes build with the real terminal facade and original primitives',()=>{
 const old=globalThis.document;globalThis.document={createElement(){return {getContext:()=>new Proxy({},{get:(_o,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set(){return true;}})}}};
 try{
  const box=(into,color,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color}));m.position.set(x,y,z);into.add(m);return m};
  const sign=(into,_label,x,y,z,w)=>box(into,0,x,y,z,w,.4,.05);
  for(const [id,room] of Object.entries(expeditionRooms)){
   const g=new T.Group(),scene=new T.Scene();scene.add(g);
   const r=renderAirportRoom({id,room,scene,T,g,box,disc:box,sphere:box,sign});
   let count=0;g.traverse(o=>{if(o.isMesh)count++;});assert.ok(count>70,id);
   r.view({x:0,y:0,z:0},{x:0,y:2.4,z:4},1,false);r.dispose();
  }
 }finally{globalThis.document=old;}
});
