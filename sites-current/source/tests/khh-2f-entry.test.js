import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import * as T from 'three';
import {OrthographicCamera,Vector3} from 'three';
import {liveAirportRegistry} from '../airports/registry.js';
import {moveInRoom,insideRect} from '../engine/room-movement.js';
import {baseShopView} from '../airports/kaohsiung-shop-camera.js';
import {passageCrossing,passageLanding,limitAtPassageWalls} from '../engine/passages.js';
const id='khh-arrival-corridor';
test('the passenger walks the length of 2F, descends, and only then enters 1F baggage claim',()=>{
 const {room,airport}=liveAirportRegistry.owner(id);
 assert.equal(airport.status,'playable');
 const doors=liveAirportRegistry.doors(id),b=room.bounds,dt=1/60;
 const blocked=(x,z)=>room.blocks.some(r=>insideRect(r,x,z)), clip=p=>limitAtPassageWalls(doors,p);
 for(const x of [-.8,0,.8]){
  const p={...room.spawn,x};let n=0,hit=null,previousY=0;
  for(;!hit&&n<650;n++){
   const before={...p};
   moveInRoom(p,{x:0,y:-1},dt,b,4.35,clip,blocked);
   const y=room.walkHeight(p);
   assert.ok(y<=previousY);previousY=y;
   hit=passageCrossing(doors,before,p);
   if(p.z>-37.40)assert.equal(hit,null);
  }
  assert.equal(hit?.to,'khh-baggage-claim');assert.ok(previousY<-2.5);
  const landing=passageLanding(hit,x,[]);
  const dest=airport.rooms[hit.to];
  assert.ok(insideRect(dest.bounds,landing.x,landing.z));
  assert.ok(!dest.blocks.some(r=>insideRect(r,landing.x,landing.z)));
 }
 for(const x of [-2.5,2.5]){
  const p={x,z:-26};
  for(let k=0;k<180;k++){
   const before={...p};moveInRoom(p,{x:0,y:-1},dt,b,4.35,clip,blocked);
   assert.equal(passageCrossing(doors,before,p),null);
  }
  assert.ok(p.z>-28);
 }
 assert.ok(liveAirportRegistry.doors('khh-arrival').every(p=>p.to!==id));
});
test('2F real room art builds sixteen steps and continuous handrails',()=>{
 const room=liveAirportRegistry.owner(id).room, root=new T.Group(), labels=[];
 const box=(g,c,x,y,z,w,h,d)=>{
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c}));m.position.set(x,y,z);g.add(m);return m;
 };
 const texture=(w,h,paint)=>{
  paint(new Proxy({},{get(_target,key){return key==='createLinearGradient'?()=>({addColorStop(){}}):()=>{}},set(){return true}}),w,h);return new T.Texture();
 };
 const sign=(_g,s)=>labels.push(s);
 room.decorate({T,g:root,box,sign,own:o=>o,texture});
 const treads=root.getObjectsByProperty('name','down stair tread');
 assert.equal(treads.length,16);
 for(const m of treads)assert.ok(Math.abs(room.walkHeight({z:m.position.z})-m.position.y-.12)<1e-7);
 assert.equal(root.getObjectsByProperty('name','continuous sloped handrail').length,2);
 assert.ok(labels.some(s=>s.includes('1F')));
});
test('2F normal camera keeps the avatar centered at both corridor ends on desktop and portrait',()=>{
 const runtime=readFileSync(new URL('../game.js',import.meta.url),'utf8');
 assert.match(runtime,/const follow=.*corridorView\|\|mode==='khh-checkin'\?1:/);
 const {minX,maxX,minZ,maxZ}=liveAirportRegistry.owner(id).room.bounds;
 assert.match(runtime,/const cabinView=mode===expeditionCabin;/);
 assert.match(runtime,/const low=cabinView\?1:arrivalStairWeight/);
 assert.match(runtime,/corridorView\?playerY/);
 const preset=baseShopView(id);
 assert.deepEqual(preset,baseShopView('khh-baggage-claim'));
 assert.equal(preset.height,13);assert.ok(preset.yaw>.50&&preset.yaw<.55);
 assert.match(runtime,/arrivalLandingLook=arrivalStairCut\.hold\+arrivalStairCut\.ease/);
 for(const aspect of [.54,1.78]){
  const camera=new OrthographicCamera(-6.85*aspect,6.85*aspect,6.85,-6.85,.1,100);
  for(const x of [minX+.7,maxX-.7])for(const z of [minZ+.7,maxZ-.7]){
   const y=liveAirportRegistry.owner(id).room.walkHeight({x,z});
   camera.position.set(x+Math.sin(preset.yaw)*preset.radius,preset.height+y,z+Math.cos(preset.yaw)*preset.radius);
   camera.lookAt(x,.15+y,z);camera.updateMatrixWorld();
   const p=new Vector3(x,.95+y,z).project(camera);
   assert.ok(Math.abs(p.x)<.12&&Math.abs(p.y)<.18);
  }
 }
});
test('return flight uses the corridor spawn and resets the cabin camera to default',()=>{
 const runtime=readFileSync(new URL('../game.js',import.meta.url),'utf8');
 assert.match(runtime,/if\(f.back\)\{firstPerson=false;clearInput\(\);\}\s+start\(f.back\?'khh-arrival-corridor'/);
 const {room}=liveAirportRegistry.owner(id);
 assert.equal(room.spawn.yaw,Math.PI);
 assert.ok(room.spawn.z>liveAirportRegistry.doors(id)[0].edge+35);
});
