import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {liveAirportRegistry} from '../airports/registry.js';
import {khhGateNumbers,khhGatePlacement,oldGateDestination} from '../airports/kaohsiung-gates.js';
import {departureHub,resolveKhhDestination} from '../airports/kaohsiung-departure.js';
import {insideRect} from '../engine/room-movement.js';
import {passageCrossing,passageLanding} from '../engine/passages.js';
import {renderAirportRoom} from '../engine/terminal-room.js';

test('each wing is one continuous walkable scene from stores to all six gates',()=>{
 const former=['khh-east-gates','khh-west-gates'];
 for(const [j,[id,first]] of [['khh-east',21],['khh-lounge',27]].entries()){
  const {room}=liveAirportRegistry.owner(id),links=liveAirportRegistry.doors(id);
  assert.equal(liveAirportRegistry.owner(former[j]),undefined);
  assert.equal(oldGateDestination(former[j]),id);
  assert.deepEqual(links.map(p=>p.to),['khh-airside-u']);
  assert.equal(resolveKhhDestination(id,0),departureHub);
  assert.equal(resolveKhhDestination(id,2),id);
  const entry=liveAirportRegistry.doors('khh-airside-u').find(p=>p.to===id);
  const spawn=passageLanding(entry,entry.center,links);
  const gates=room.points.filter(p=>Number.isInteger(p.gate));
  assert.deepEqual(gates.map(p=>p.gate),Array.from({length:6},(_,i)=>first+i));
  assert.equal(room.points.filter(p=>p.id==='khh-boarding').length,first===21?1:0);
  assert.equal(room.points.filter(p=>p.shop).length,first===21?6:9);
  const {bounds,blocks}=room,d=.16;
  const along=gates.map(p=>khhGatePlacement(id,p.gate)).sort((a,b)=>a.along-b.along);
  assert.deepEqual(along.map(g=>g.n),first===21?[23,26,22,25,21,24]:[29,32,28,31,27,30]);
  assert.deepEqual(along.map(g=>g.side),first===21?[1,-1,1,-1,1,-1]:[-1,1,-1,1,-1,1]);
  assert.ok(gates.every(p=>Math.sign(p.z)===khhGatePlacement(id,p.gate).side));
  const stores=room.points.filter(p=>p.shop).map(p=>p.shop);
  for(const g of along)assert.ok(stores.every(s=>s.dir!==g.side||Math.abs(s.x-g.x)>s.w/2+2.60),'shop clear of gate '+g.n);
  const free=(x,z)=>insideRect(bounds,x,z)&&!blocks.some(b=>insideRect(b,x,z));
  const seen=new Set(['0,0']),queue=[[0,0]];
  for(let i=0;i<queue.length;i++){
   const [u,v]=queue[i],x=spawn.x+u*d,z=spawn.z+v*d;
   for(const [a,b] of [[u-1,v],[u+1,v],[u,v-1],[u,v+1]]){
    const key=a+','+b, q={x:spawn.x+a*d,z:spawn.z+b*d};
    if(seen.has(key)||!free(q.x,q.z)||passageCrossing(links,{x,z},q))continue;
    seen.add(key);queue.push([a,b]);
   }
  }
  for(const p of [...gates,...room.points.filter(p=>p.shop)]){
   assert.ok(free(p.x,p.z),p.h);
   assert.ok(queue.some(([a,b])=>Math.hypot(spawn.x+a*d-p.x,spawn.z+b*d-p.z)<(p.radius??.80)),p.h);
  }
  // A continuous extra-wide strip must remain clear even with the new seats.
  for(let x=bounds.minX+.42;x<bounds.maxX-.42;x+=.18){
   for(let z=-3.65;z<=4.0;z+=.18)assert.ok(free(x,z),id+' : aisle '+x+', '+z);
  }
  for(const gate of along){
   // Sample independent threshold with player shoulders, not only center.
   for(const dx of [-.42,0,.42])for(let u=0;u<=5.44;u+=.12){
    assert.ok(free(gate.x+dx,gate.side*u),id+' '+gate.n+' threshold '+u);
   }
  }
 }
});

test('each actual wing scene renders the existing retail and the twelve-gate model has no internal closing wall',()=>{
 const old=globalThis.document;
 globalThis.document={createElement(){return {getContext:()=>new Proxy({},{get:(_o,k)=>k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{},set(){return true;}})}}};
 try{
  for(const id of ['khh-east','khh-lounge']){
   const {room}=liveAirportRegistry.owner(id),g=new T.Group(),scene=new T.Scene(),labels=[];
   const box=(into,color,x,y,z,w,h,d)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color}));o.position.set(x,y,z);into.add(o);return o;};
   const sign=(into,v,x,y,z,width)=>{labels.push(v);return box(into,0,x,y,z,width,.2,.01);};
   renderAirportRoom({id,room,scene,T,g,box,disc:box,sphere:box,sign});
   const band=g.getObjectByName('KHH · inline gate bays and waiting seats');assert.ok(band);
   const rowsByGate=new Map();
   band.traverse(o=>{
    if(!o.name.endsWith('metal seat'))return;
    const g=o.name.match(/G(\d+)/)[1],rows=rowsByGate.get(g)??new Map();
    rows.set(o.position.z,(rows.get(o.position.z)??0)+1);rowsByGate.set(g,rows);
   });
   assert.equal(rowsByGate.size,6);
   for(const rows of rowsByGate.values()){
    assert.deepEqual([...rows.values()],[5,5,5,5]);
    const spacing=[...rows.keys()].sort((a,b)=>a-b);
    assert.ok(spacing.slice(1).every((z,i)=>z-spacing[i]>1.30));
   }
   assert.deepEqual(labels.filter(x=>/^\d+  登機門$/.test(x)),khhGateNumbers(id).map(n=>n+'  登機門'));
   assert.ok(!labels.includes('返回免稅走廊'));
   const facades=[],floors=[];
   band.traverse(o=>{if(o.name==='KHH gate lounge · daylight facade')facades.push(o);if(o.name.startsWith('KHH · local waiting pocket'))floors.push(o);});
   assert.equal(facades.length,6);
   assert.equal(floors.length,6);
   assert.equal(floors.filter(o=>o.parent.position.z<0).length,3);
   assert.equal(floors.filter(o=>o.parent.position.z>0).length,3);
  }
 }finally{globalThis.document=old;}
});
