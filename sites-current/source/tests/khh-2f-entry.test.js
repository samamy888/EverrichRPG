import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import * as T from 'three';
import {OrthographicCamera,Vector3} from 'three';
import {liveAirportRegistry} from '../airports/registry.js';
import {moveInRoom,insideRect} from '../engine/room-movement.js';
import {baseShopView} from '../airports/kaohsiung-shop-camera.js';
import {avatarRenderY,thirdPersonFrame,thirdPersonHalfHeight} from '../engine/third-person-camera.js';
import {expeditionCabin} from '../airports/sea-expedition.js';
import {arrivalStairCut} from '../airports/kaohsiung-2f-corridor.js';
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
 const {minX,maxX,minZ,maxZ}=liveAirportRegistry.owner(id).room.bounds;
 const preset=baseShopView(id);
 assert.deepEqual(preset,baseShopView('khh-baggage-claim'));
 assert.equal(preset.height,13);assert.ok(preset.yaw>.50&&preset.yaw<.55);
 for(const aspect of [.54,1.78]){
  const half=thirdPersonHalfHeight(aspect,{mode:id});
  const camera=new OrthographicCamera(-half*aspect,half*aspect,half,-half,.1,100);
  for(const x of [minX+.7,maxX-.7])for(const z of [minZ+.7,maxZ-.7]){
   const floorY=liveAirportRegistry.owner(id).room.walkHeight({x,z});
   // Exercise the same renderY contract as the game for walking and a
   // seated avatar (the latter uses a seat height rather than the floor).
   for(const sitting of [null,{seat:{y:floorY+.5}}]){
    const y=avatarRenderY(floorY,sitting);
    assert.equal(y,sitting?sitting.seat.y-.3412:floorY);
    const frame=thirdPersonFrame({mode:id,position:{x,z},renderY:y,shopCamera:preset,aspect});
    assert.equal(frame.zoom,1);assert.equal(frame.eye.y,y+preset.height);
    camera.zoom=frame.zoom;camera.updateProjectionMatrix();
    camera.position.set(frame.eye.x,frame.eye.y,frame.eye.z);
    camera.lookAt(frame.target.x,frame.target.y,frame.target.z);camera.updateMatrixWorld();
    const p=new Vector3(x,.95+y,z).project(camera);
    assert.ok(Math.abs(p.x)<.12&&Math.abs(p.y)<.18,`aspect=${aspect}, x=${x}, z=${z}, y=${y}: ${p.toArray()}`);
   }
  }
 }
});
test('the cabin retains its close camera without leaking into the corridor and landing zoom eases out',()=>{
 const position={x:.2,z:4},aspect=.54,renderY=0;
 const frame=(mode,landingLook=0,touch=false)=>thirdPersonFrame({mode,position,renderY,shopCamera:baseShopView(mode),aspect,landingLook,touch});
 assert.equal(frame(expeditionCabin).zoom,1.62);
 assert.equal(frame(expeditionCabin).eye.y,5.18);
 assert.equal(frame(id).zoom,1);
 assert.equal(frame(id).eye.y,13);
 assert.equal(frame('khh-baggage-claim',arrivalStairCut.hold+arrivalStairCut.ease,true).zoom,1.22);
 assert.equal(frame('khh-baggage-claim',arrivalStairCut.ease/2,true).zoom,1.11);
 assert.equal(frame('khh-baggage-claim').zoom,1);
});
test('return flight uses the corridor spawn and resets the cabin camera to default',()=>{
 const runtime=readFileSync(new URL('../game.js',import.meta.url),'utf8');
 assert.match(runtime,/if\(f.back\)\{firstPerson=false;clearInput\(\);\}\s+start\(f.back\?'khh-arrival-corridor'/);
 const {room}=liveAirportRegistry.owner(id);
 assert.equal(room.spawn.yaw,Math.PI);
 assert.ok(room.spawn.z>liveAirportRegistry.doors(id)[0].edge+35);
});
