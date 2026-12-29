import test from 'node:test';
import assert from 'node:assert/strict';
import {OrthographicCamera,Vector3} from 'three';
import {thirdPersonFrame,thirdPersonHalfHeight} from '../engine/third-person-camera.js';
import {baseShopView} from '../airports/kaohsiung-shop-camera.js';
import {taoyuanT1PublicRooms,taoyuanT1PublicSpaces} from '../airports/taoyuan-t1-public-levels.js';
import {taoyuanPublicUpperRooms,taoyuanT2PublicSpaces,t2PublicB2,tpeNorthDeck,tpeSouthDeck} from '../airports/taoyuan-public-upper.js';
import {t1ArrivalGallery} from '../airports/t1-arrival-space.js';
import {t2ArrivalGallery} from '../airports/taoyuan-arrivals.js';
import {publicInfoPoints} from '../engine/public-terminal-fixtures.js';

test('wide 2F galleries and public levels keep walking avatar centered on desktop and portrait',()=>{
 const spaces=[t1ArrivalGallery.space,t2ArrivalGallery.space,...Object.values(taoyuanT1PublicSpaces),...Object.values(taoyuanT2PublicSpaces)];
 for(const space of spaces)for(const aspect of [.54,1.78]){
  const mode=space.id,half=thirdPersonHalfHeight(aspect,{mode});
  const camera=new OrthographicCamera(-half*aspect,half*aspect,half,-half,.1,100);
  for(const p of space.solids.filter(p=>p.kind==='floor')){
   for(const x of [p.x-p.width/2+.31,p.x,p.x+p.width/2-.31])for(const z of [p.z-p.depth/2+.31,p.z,p.z+p.depth/2-.31]){
    if(space.blocked(x,z))continue;
    const frame=thirdPersonFrame({mode,position:{x,z},renderY:0,shopCamera:baseShopView(mode),aspect});
    camera.zoom=frame.zoom;camera.updateProjectionMatrix();camera.position.set(frame.eye.x,frame.eye.y,frame.eye.z);
    camera.lookAt(frame.target.x,frame.target.y,frame.target.z);camera.updateMatrixWorld();
    const proj=new Vector3(x,.95,z).project(camera);
    assert.ok(Math.abs(proj.x)<.12&&Math.abs(proj.y)<.18,mode+' '+aspect+' '+proj.toArray());
   }
  }
 }
});
test('public information uses shared floor fixture and real standable approach',()=>{
 for(const [id,room] of Object.entries({...taoyuanT1PublicRooms,...taoyuanPublicUpperRooms})){
  const space=room.terminalSpace,pts=publicInfoPoints(space);
  assert.ok(pts.length>0,id);
  for(const point of pts){
   const p=space.fixture(point.fixtureId);
   assert.ok(room.points.some(x=>x.fixtureId===p.id&&x.x===p.x&&x.z===p.z&&x.info===p.info),id);
   assert.ok(space.solids.some(s=>s.kind==='floor'&&Math.abs(p.x-s.x)<s.width/2&&Math.abs(p.z-s.z)<s.depth/2)&&!space.blocked(p.x,p.z),id+' '+p.id);
  }
 }
});
test('T2 basement blank central shoulders are not opened and observation decks are vertically separated',()=>{
 const b2=taoyuanT2PublicSpaces[t2PublicB2];
 assert.ok(b2.blocked(5.2,-8)&&b2.blocked(-5.2,8));
 assert.ok(!b2.blocked(0,-8)&&!b2.blocked(5.2,0));
 assert.ok(taoyuanT2PublicSpaces[tpeNorthDeck].project(0,0).y<taoyuanT2PublicSpaces[tpeSouthDeck].project(0,0).y-100);
});
