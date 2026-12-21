import assert from 'node:assert/strict';
import test from 'node:test';
import {curbCarProfiles} from '../engine/curb-sedan.js';
test('Cross has its own taller cabin, upright hatch and larger wheels',()=>{
 const {altis,cross}=curbCarProfiles;
 assert.ok(cross.roof-altis.roof>.27);
 assert.ok(cross.rearBase<altis.rearBase-.55);
 assert.ok(cross.rearRoof-cross.rearBase<altis.rearRoof-altis.rearBase);
 assert.ok(cross.wheel>altis.wheel);
});

test('2026 game taxis fit inside distinct off-walkway stops and are both interactable', async()=>{
 const T=await import('three');
 const {dressKaohsiung}=await import('../airports/kaohsiung-art.js');
 const {liveAirportRegistry}=await import('../airports/registry.js');
 const {khhDepartureTaxiBays,islandTaxiStopsFor}=await import('../island-home.js');
 const {nearbyFixture}=await import('../engine/npc-interaction.js');
 const {room}=liveAirportRegistry.owner('khh-curb');
 const root=new T.Group(),make=(g,geo,color,x,y,z)=>{
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color}));mesh.position.set(x,y,z);g.add(mesh);return mesh;
 };
 const box=(g,c,x,y,z,w,h,d)=>make(g,new T.BoxGeometry(w,h,d),c,x,y,z);
 const disc=(g,c,x,y,z,w,h,d)=>{const m=make(g,new T.CylinderGeometry(.5,.5,1,12),c,x,y,z);m.scale.set(w,h,d);return m;};
 const sign=(g,_s,x,y,z,w)=>box(g,0xffffff,x,y,z,w,.27,.025);
 dressKaohsiung({id:'khh-curb',room,T,g:root,box,disc,sign,own:x=>x,texture:()=>null});
 const actual=new Map(), playable=islandTaxiStopsFor('khh-curb');
 assert.equal(playable.length,2);
 root.updateMatrixWorld(true);
 for(const [i,bay] of khhDepartureTaxiBays.entries()){
  const group=root.getObjectByName('KHH 3F · taxi bay '+bay.model), car=group.children.find(o=>o.userData.curbModel===bay.model), bounds=new T.Box3().setFromObject(car);
  actual.set(bay.model,bounds);
  assert.equal(car.userData.curbStyle,'taiwan-2026');
  assert.ok(car.getObjectByName('TAXI · roof sign'));
  assert.equal(group.getObjectByName('KHH 3F · painted taxi stop '+bay.model).visible,true);
  assert.ok(bounds.min.z>room.bounds.maxZ && bounds.min.z>=bay.z-bay.depth/2 && bounds.max.z<=bay.z+bay.depth/2);
  assert.ok(bounds.min.x>=bay.x-bay.width/2&&bounds.max.x<=bay.x+bay.width/2);
  assert.equal(nearbyFixture(room.points,{x:bay.x,z:1.46},()=>false),playable[i]);
 }
 assert.ok(actual.get('cross').max.y>actual.get('altis').max.y+.14);
 assert.ok(root.getObjectByName('CROSS · body-colour honeycomb openings'));
 assert.ok(root.getObjectByName('ALTIS · wide trapezoid lower grille'));
});
