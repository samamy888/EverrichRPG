import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {buildAirportZone,extraBounds} from '../airport-world.js';
import {tpeHallBlocked,tpeHallSecurityDoors} from '../tpe-hall-layout.js';
import {tpeCheckpoint,tpeCheckpointRoom} from '../airports/taoyuan-checkpoint.js';
import {tpePoints} from '../airports/taoyuan-journey.js';
import {baseShopView,dragShopView,cameraRelativeInput} from '../airports/kaohsiung-shop-camera.js';
import {thirdPersonFrame,thirdPersonHalfHeight} from '../engine/third-person-camera.js';
import {t2NorthboundWalk} from '../airports/taoyuan-checkpoint-layout.js';
import {tpe3fPosition} from '../airports/taoyuan-floorplan.js';
import {passagesFor,worldAt,passageCrossing,passageLanding,limitAtPassageWalls} from '../walk-passages.js';
import {moveInRoom,insideRect} from '../engine/room-movement.js';
import {entranceBlocked} from '../passage-entrance.js';
import {airportSession} from '../airports/registry.js';

const blocked=(id,x,z)=>entranceBlocked(id,x,z)||(id==='t2hall'?tpeHallBlocked(x,z):tpeCheckpointRoom.blocks.some(b=>insideRect(b,x,z)));
const door=(id,to)=>passagesFor(id).find(d=>d.to===to);
const movement=(id,pos,axis,dir)=>{
 const before={...pos};
 moveInRoom(pos,{x:axis==='x'?dir:0,y:axis==='z'?dir:0},.025,extraBounds[id],4.35,n=>limitAtPassageWalls(id,n),(x,z)=>blocked(id,x,z));
 return passageCrossing(id,before,pos);
};
function along(id,pos,target,axis){
 const dir=Math.sign(target-pos[axis]);
 for(let i=0;i<600&&Math.abs(pos[axis]-target)>.12;i++)assert.equal(movement(id,pos,axis,dir),null);
 assert.ok(Math.abs(pos[axis]-target)<=.12,JSON.stringify({id,pos,target,axis}));
}
function crossNorth(id,pos,to){
 const d=passagesFor(id).find(d=>d.to===to&&Math.abs(d.center-pos.x)<.2);
 assert.equal(d.axis,'z');assert.equal(d.dir,-1);
 assert.ok(Math.abs(pos.x-d.center)<.2);
 let crossed;
 for(let i=0;i<600&&!crossed;i++)crossed=movement(id,pos,'z',-1);
 assert.equal(crossed,d);
 const landing=passageLanding(d,pos.x);
 assert.equal(landing.yaw,Math.PI);
 const reciprocal=passagesFor(to).find(q=>q.to===id&&(!d.pair||q.pair===d.pair));
 assert.equal(reciprocal.dir,1);assert.equal(reciprocal.axis,'z');
 return landing;
}
test('actual northbound world route from check-in to security, verification, and atrium matches map and stock W input',()=>{
 // The user wants the same three-quarter view as the curb, while the
 // map and stock northbound route must still lead toward negative world Z.
 for(const [id,curb] of [['t2hall','plaza'],[tpeCheckpoint,'plaza'],['t1hall','tpe-t1-curb'],['tpe-t1-departure-control','tpe-t1-curb']]){
  const preset=baseShopView(id),reference=baseShopView(curb);
  const rotated=id==='tpe-t1-departure-control';
  assert.deepEqual(preset,rotated?{...reference,yaw:reference.yaw-Math.PI/2}:reference,id+' diagonal curb view, rotated to match T1 map');
  assert.ok(Math.abs(preset.yaw)>Math.PI/8&&Math.abs(preset.yaw)<3*Math.PI/8,id);
  assert.equal(baseShopView(id).yaw,preset.yaw,id+' reset restores diagonal');
  assert.notEqual(dragShopView(preset,1,0,.3).yaw,preset.yaw);
  for(const aspect of [16/9,390/844]){
   const position={x:0,z:0};
   const frame=thirdPersonFrame({mode:id,position,renderY:0,shopCamera:preset,aspect});
   const hh=thirdPersonHalfHeight(aspect,{mode:id});
   const camera=new T.OrthographicCamera(-hh*aspect,hh*aspect,hh,-hh,.1,100);
   camera.position.set(frame.eye.x,frame.eye.y,frame.eye.z);
   camera.lookAt(frame.target.x,frame.target.y,frame.target.z);camera.updateMatrixWorld(true);
   const player=new T.Vector3(0,.95,0).project(camera);
   const north=new T.Vector3(0,.95,-3).project(camera);
   const east=new T.Vector3(3,.95,0).project(camera);
   assert.ok(Math.abs(player.x)<.15&&Math.abs(player.y)<.15,id+' player remains in view');
   assert.ok(north.y>player.y&&(rotated?north.x<player.x:north.x>player.x),id+' north projects diagonally');
   assert.ok(east.x>player.x&&(rotated?east.y>player.y:east.y<player.y),id+' lateral axis appears diagonal');
   assert.ok(frame.eye.y>frame.target.y&&(rotated?frame.offset.x<0:frame.offset.x>0)&&frame.offset.z>0,id);
  }
 }
 for(const id of ['t2hall',tpeCheckpoint]){
  assert.equal(t2NorthboundWalk(id),true);
  const input=cameraRelativeInput(0,-1,0);assert.equal(input.x,0);assert.equal(input.z,-1);
 }
 for(const entry of tpeHallSecurityDoors){
 const state={gameplayMode:'formal',tpeJourney:'new'};
 const initial=passageLanding(door('plaza','t2hall'),door('plaza','t2hall').center);
 along('t2hall',initial,0,'z');along('t2hall',initial,-4,'x');along('t2hall',initial,-5.9,'z');
 state.tpeJourney=airportSession.interaction('t2hall',tpePoints.checkin,state).action.patch.tpeJourney;
 along('t2hall',initial,0,'z');along('t2hall',initial,entry.x,'x');
 const marks=airportSession.markers('t2hall',state).filter(m=>m.kind==='route');
 assert.deepEqual(marks.map(m=>m.x),tpeHallSecurityDoors.map(d=>d.x));
 assert.ok(marks.every(m=>m.z<-13));
 const hallBefore=tpe3fPosition('t2hall',initial,extraBounds.t2hall);
 const checkpoint=crossNorth('t2hall',initial,tpeCheckpoint);
 assert.ok(Math.abs(checkpoint.x-entry.x)<.2,entry.pair+' matching arrival');
 assert.ok(tpe3fPosition(tpeCheckpoint,checkpoint,extraBounds[tpeCheckpoint]).y<hallBefore.y);
 // Both entrances have a clear entrance concourse to the same two mission points.
 along(tpeCheckpoint,checkpoint,tpePoints.screen.x,'x');
 along(tpeCheckpoint,checkpoint,tpePoints.screen.z,'z');
 assert.ok(Math.hypot(checkpoint.x-tpePoints.screen.x,checkpoint.z-tpePoints.screen.z)<.2);
 state.tpeJourney=airportSession.interaction(tpeCheckpoint,tpePoints.screen,state).action.patch.tpeJourney;
 along(tpeCheckpoint,checkpoint,tpePoints.passport.z,'z');
 state.tpeJourney=airportSession.interaction(tpeCheckpoint,tpePoints.passport,state).action.patch.tpeJourney;
 assert.equal(state.tpeJourney,'cleared');
 const checkBefore=tpe3fPosition(tpeCheckpoint,checkpoint,extraBounds[tpeCheckpoint]);
 const atrium=crossNorth(tpeCheckpoint,checkpoint,'atrium');
 assert.ok(tpe3fPosition('atrium',atrium,extraBounds.atrium).y<checkBefore.y);
 assert.ok(insideRect(extraBounds.atrium,atrium.x,atrium.z));
 }

});
test('check-in rear facade leaves both northbound openings physically clear',()=>{
 const g=new T.Group(),scene=new T.Scene(),box=(parent,_c,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d));m.position.set(x,y,z);parent.add(m);return m;};
 buildAirportZone('t2hall',{g,scene,T,box,disc:box,sign:(parent,_t,x,y,z,w)=>box(parent,0xffffff,x,y,z,w,.25,.025)});
 g.updateMatrixWorld(true);
 const openings=tpeHallSecurityDoors.map(({x,z,width})=>new T.Box3(new T.Vector3(x-width+.18,.10,z-.32),new T.Vector3(x+width-.18,2.1,z+.32)));
 let walls=0;g.traverse(o=>{if(o.name==='T2 · rear facade segment')walls++;if(o.isMesh)for(const opening of openings)assert.ok(!new T.Box3().setFromObject(o).intersectsBox(opening),o.name||JSON.stringify(o.position));});
 assert.equal(walls,tpeHallSecurityDoors.length+1);
});
