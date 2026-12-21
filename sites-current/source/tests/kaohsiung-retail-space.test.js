import test from 'node:test';
import assert from 'node:assert/strict';
import {liveAirportRegistry} from '../airports/registry.js';
import {retailFor,retailFurniture,retailRowsFor,retailRowFor} from '../airports/kaohsiung-retail.js';
import {moveInRoom} from '../engine/room-movement.js';

const wings=['khh-east','khh-lounge'];
const free=(room,x,z,r=.24)=>x>room.bounds.minX+r&&x<room.bounds.maxX-r&&
 z>room.bounds.minZ+r&&z<room.bounds.maxZ-r&&
 !room.blocks.some(b=>x>b.minX-r&&x<b.maxX+r&&z>b.minZ-r&&z<b.maxZ+r);

test('each of fifteen shops belongs to a continuous row, with boutique and open-front rules',()=>{
 const stores=wings.flatMap(retailFor),rows=wings.flatMap(retailRowsFor);
 assert.equal(stores.length,15);
 assert.equal(new Set(rows.flatMap(r=>r.stores.map(s=>s.key))).size,15);
 assert.ok(rows.every(r=>r.stores.every(s=>s.depth===r.depth&&s.dir===r.dir&&s.z===r.z&&s.layout.row===r.key)));
 assert.equal(rows.flatMap(r=>r.gaps).filter(g=>g.open).length,1);
 for(const s of stores){
  const islands=retailFurniture(s).slice(3,5);
  assert.ok(islands.every(([,z,,d])=>z-d/2>1.5),s.key+': entrance is clear');
  assert.equal(s.layout.boutique,['coach','leather','luggage'].includes(s.kind));
 }
});

for(const id of wings)test(id+' supports a wide entry and uninterrupted walk to the new counter',()=>{
 const {room}=liveAirportRegistry.owner(id);
 for(const p of room.points.filter(p=>p.shop?.dir===1)){
 const s=p.shop,row=retailRowsFor(id).find(r=>r.key===s.layout.row);
 for(const dx of [-.30,0,.30]){
  for(let dz=-.4;dz<=p.z-s.z;dz+=.1)assert.ok(free(room,p.x+dx,s.z+dz),s.key+' '+dx+' '+dz);
 }
 const pos={x:p.x,z:s.z-.40};
 const move=(dir)=>moveInRoom(pos,{x:0,y:dir},.02,room.bounds,3,undefined,(x,z)=>!free(room,x,z));
 for(let i=0;i<68;i++)move(1);
 assert.ok(pos.z>room.visualBounds.maxZ+.25,s.key+': player can walk beyond the original back wall');
 for(let i=0;i<68;i++)move(-1);
 assert.ok(pos.z<s.z-.30,s.key+': same clear exit');
 assert.ok(!free(room,(row?.minX??s.x-s.w/2)-.50,room.visualBounds.maxZ+.5));
 assert.ok(!free(room,(row?.maxX??s.x+s.w/2)+.50,room.visualBounds.maxZ+.5));
 assert.ok(free(room,p.x,p.z),s.key+': reachable showcase');
 }
});


test('east pilot seam is pillar-free, tables are recessed and the full aisle is walkable',()=>{
 const id='khh-east',{room}=liveAirportRegistry.owner(id),row=retailRowFor(id);
 assert.equal(retailRowFor('khh-lounge'),null);
 const seam=row.gaps.find(g=>g.open).seam;
 assert.ok(room.visualBounds.maxZ>=7.25);
 assert.ok(free(room,seam,row.z+.03), 'no pillar on the shared storefront line');
 assert.ok(row.z>2.70&&row.z-retailFor(id).find(s=>s.kind==='beauty').z>=4.80);
 assert.ok(row.stores.filter(s=>s.layout.openSide).every(s=>s.layout.islands[0][1]>2.80));
 for(const z of [row.z+1.18,row.z+1.33,row.z+1.45]){
  for(let x=row.stores[0].x;x<=row.stores[1].x;x+=.05)assert.ok(free(room,x,z),'open horizontal path at '+x+', '+z);
 }
 assert.ok(free(room,seam,row.z+4.3),'continuous floor beneath the seam');
 assert.ok(!free(room,seam,row.z+row.depth+.15),'rear edge is sealed across the seam');
 for(let x=room.bounds.minX+.28;x<room.bounds.maxX-.28;x+=.1)assert.ok(free(room,x,row.z-.50),'main aisle untouched');
});

test('boutique partitions keep separate entries, with no hole at the rear of a row',()=>{
 const {room}=liveAirportRegistry.owner('khh-lounge');
 const row=retailRowsFor('khh-lounge').find(r=>r.key==='west-boutiques');
 const x=row.gaps[0].seam;
 assert.ok(row.z>retailRowsFor('khh-lounge').find(r=>r.key==='west-travel').z);
 assert.ok(!free(room,x,row.z+1.4));
 assert.ok(free(room,x,row.z-.48));
 assert.ok(!free(room,x,row.z+row.depth-.17));
});
