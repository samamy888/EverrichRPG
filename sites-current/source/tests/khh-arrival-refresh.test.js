import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {arrivalRefresh as a,arrivalFrontRanges,arrivalLineCrossesFacade,dressKhhArrival} from '../airports/kaohsiung-arrival-refresh.js';
import {createKaohsiungAirport} from '../airports/kaohsiung.js';
import {moveInRoom,insideRect} from '../engine/room-movement.js';
import {passagesFor,passageCrossing,passageLanding,limitAtPassageWalls,worldAt} from '../walk-passages.js';
import {entranceBlocked} from '../passage-entrance.js';
import {arrivalsFacilities,arrivalsMeeting,arrivalsSeats} from '../airports/kaohsiung-halls.js';

test('public arrivals circulation still reaches every game passage and public service point',()=>{
 const khh=createKaohsiungAirport(),room=khh.rooms['khh-arrival'],step=.10;
 const {minX,minZ,maxX,maxZ}=room.bounds;
 const ok=(x,z)=>x>=minX+.1&&x<=maxX-.1&&z>=minZ+.1&&z<=maxZ-.1&&!room.blocks.some(b=>x>=b.minX-.16&&x<=b.maxX+.16&&z>=b.minZ-.16&&z<=b.maxZ+.16);
 const q=[[Math.round(room.spawn.x/step),Math.round(room.spawn.z/step)]],seen=new Set([q[0].join(',')]);
 for(let i=0;i<q.length;i++)for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const x=q[i][0]+dx,z=q[i][1]+dz,key=x+','+z;
  if(!seen.has(key)&&ok(x*step,z*step)){seen.add(key);q.push([x,z]);}
 }
 const reach=(x,z,r)=>q.some(([i,j])=>Math.hypot(i*step-x,j*step-z)<=r);
 for(const p of room.points)assert.ok(reach(p.x,p.z,Math.min(p.radius??.8,.8)),p.h);
 for(const p of khh.doors['khh-arrival']){
  const x=p.axis==='x'?p.edge-p.dir*.16:p.center,z=p.axis==='z'?p.edge-p.dir*.16:p.center;
  assert.ok(reach(x,z,.24),p.to);
 }
 for(let x=-9;x<=10;x+=.10)for(const z of [0,1.55,2.8])assert.ok(ok(x,z),'main open centre');
 const b=arrivalsFacilities.find(f=>f.key==='bank'),s=arrivalsFacilities.find(f=>f.key==='info');
 assert.ok(b.x>s.x&&b.z===s.z,'same side of hall');
});

test('the public meeting area clusters seats and waiting travellers off the passage spine',()=>{
 const room=createKaohsiungAirport().rooms['khh-arrival'];
 assert.equal(room.fixtures,arrivalsSeats);
 assert.equal(arrivalsSeats.length,4);
 assert.ok(arrivalsSeats.every(s=>s.x<-5&&s.z===arrivalsMeeting.z));
 const waiting=room.crowd.filter(p=>p.role==='traveler'&&p.to===undefined&&p.z<-.5);
 assert.equal(waiting.length,3);
 assert.ok(waiting.every(p=>p.x<-5 && p.z< -1.70 && p.z>arrivalsMeeting.z));
 assert.equal(room.points.find(p=>p.id==='lounge').x,arrivalsMeeting.x);
});

test('3D arrival decorator constructs open central mouth, art floor and a ceiling cutaway',()=>{
 const root=new T.Group();
 const box=(g,color,x,y,z,w,h,d)=>{
  const node=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color}));node.position.set(x,y,z);g.add(node);return node;
 };
 const texture=(w,h,paint)=>{
  paint(new Proxy({}, {get(_,p){return p==='createLinearGradient'?()=>({addColorStop(){}}):()=>{};},set(){return true;}}),w,h);
  return new T.Texture();
 };
 const ctx={T,g:root,box,disc:box,sign:(g,_label,x,y,z,w)=>box(g,0,x,y,z,w,.4,.05),own:o=>o,texture};
 const result=dressKhhArrival(ctx);
 const facade=root.getObjectByName('KHH ARRIVAL R2 · glazed frontage'),roof=root.getObjectByName('KHH ARRIVAL R2 · full ceiling near eye level');
 assert.ok(facade.children.length>=9);
 const piers=root.getObjectsByProperty('name','KHH ARRIVAL R2 · stone pier between groups');
 assert.ok(piers.length>=2);
 assert.ok(root.getObjectByName('KHH ARRIVAL R2 · service white header'));
 assert.ok(root.getObjectByName('KHH ARRIVAL R2 · bank white header'));
 const desk=root.getObjectByName('KHH ARRIVAL R2 · service frontage');
 assert.ok(new T.Box3().setFromObject(desk).min.x>a.lift.x+a.lift.clearWidth/2);
 assert.ok(Math.abs(arrivalsFacilities.find(f=>f.key==='info').x-a.frontage.cx)<.01);
 for(const [l,r] of arrivalFrontRanges())assert.ok(l>=a.portalX+a.portalWidth/2||r<=a.portalX-a.portalWidth/2);
 const opening=new T.Box3(new T.Vector3(a.portalX-1.27,.01,a.front-.75),new T.Vector3(a.portalX+1.27,1.8,a.front+.10));
 assert.ok(facade.children.every(group=>!new T.Box3().setFromObject(group).intersectsBox(opening)));
 assert.ok(root.getObjectByName('KHH ARRIVAL R2 · blue green ochre floor'));
 assert.equal(root.getObjectsByProperty('name','KHH ARRIVAL · meeting wayfinding').length,2);
 assert.ok(root.getObjectByName('KHH ARRIVAL R2 · service frontage'));
 const bank=root.getObjectByName('KHH ARRIVAL R2 · bank storefront');
 assert.ok(bank);
 result.view({x:11.09,y:0,z:.28},{x:11.09,y:2,z:-13.72});
 assert.equal(bank.visible,false);
 result.view({x:11.09,y:0,z:.28},{x:11.09,y:13,z:-13.72});
 assert.equal(bank.visible,true);
 assert.equal(arrivalLineCrossesFacade({x:2,z:8},{x:2,z:1}),2);
 result.view({x:3,z:1},{x:3,y:8,z:10});
 assert.equal(roof.visible,false);
 const strips=root.getObjectsByProperty('name','KHH ARRIVAL R2 · long strip light');
 assert.equal(strips.length,4);
 const coffers=root.getObjectByName('KHH ARRIVAL R2 · recessed ceiling coffers');
 assert.ok(coffers.children.length>=40);
 assert.equal(coffers.parent,roof);
 const spots=root.getObjectsByProperty('name','KHH ARRIVAL R2 · inset spot');
 assert.equal(spots.length,48);
 assert.ok(spots.every(o=>o.parent===roof));
 assert.ok(strips.every(o=>o.parent===roof),'strip lights cut with plane, not left floating');
 const shown=[];root.traverseVisible(n=>shown.push(n));
 assert.ok(strips.every(o=>!shown.includes(o)));
 assert.ok(facade.children.some(bay=>!bay.visible)&&facade.children.some(bay=>bay.visible));
 result.view({x:3,z:1},{x:3,y:1.7,z:4.8});
 assert.equal(roof.visible,true);
 const low=[];root.traverseVisible(n=>low.push(n));
 assert.ok(strips.every(o=>low.includes(o)));
 const east=root.getObjectByName('KHH ARRIVAL R2 · domestic passage return');
 const west=root.getObjectByName('KHH ARRIVAL R2 · west return');
 const fascia=root.getObjectByName('KHH ARRIVAL R2 · façade fascia');
 const domesticOpening=new T.Box3(new T.Vector3(a.right-.24,.03,a.domestic.z-1.27),new T.Vector3(a.right+.22,2.1,a.domestic.z+1.27));
 assert.ok(east.children.every(mesh=>!new T.Box3().setFromObject(mesh).intersectsBox(domesticOpening)));
 assert.ok(fascia.children.every(mesh=>!new T.Box3().setFromObject(mesh).intersectsBox(opening)));
 assert.ok(root.getObjectByName('KHH ARRIVAL R2 · pickup portal').children.every(mesh=>!new T.Box3().setFromObject(mesh).intersectsBox(opening)));
 const lift=root.getObjectByName('KHH ARRIVAL R2 · wayfinding to 3F');
 const opening3F=new T.Box3(new T.Vector3(a.lift.x-1.27,.03,-5.72),new T.Vector3(a.lift.x+1.27,2.17,-5.25));
 assert.ok(lift.children.every(mesh=>!new T.Box3().setFromObject(mesh).intersectsBox(opening3F)));
 assert.ok(lift.getObjectByName('KHH ARRIVAL R2 · lift identification'));
 result.view({x:3,z:1},{x:3,y:2,z:a.wallZ-2});
 assert.equal(lift.parent.visible,false);
 result.view({x:3,z:1},{x:a.right+2,y:2,z:0});
 assert.equal(east.visible,false);
 assert.equal(west.visible,true);
 result.view({x:3,z:1},{x:3,y:1.7,z:4.8});
 assert.ok(facade.children.every(bay=>bay.visible));
});

test('1F game passage motion permits center and shoulders, rejects glazing, and lands on a reciprocal path',()=>{
 const zone='khh-arrival',k=createKaohsiungAirport();
 function travel(p,side){
  const start=worldAt(p,-.48,side),cur={...start},dir=p.dir;
  const v=p.axis==='x'?{x:dir,y:0}:{x:0,y:dir};
  const room=k.rooms[p.source];
  for(let i=0;i<20;i++){
   const old={...cur};
   moveInRoom(cur,v,1/60,room.bounds,4.35,q=>limitAtPassageWalls(p.source,q),
    (x,z)=>entranceBlocked(p.source,x,z)||room.blocks?.some(b=>insideRect(b,x,z)));
   const hit=passageCrossing(p.source,old,cur);
   if(hit)return hit;
  }
  return null;
 }
 for(const p of passagesFor(zone)){
  assert.equal(p.authoredFrame,true);
  assert.equal(p.width,1.1);
  for(const side of [-1.07,0,1.07])assert.equal(travel(p,side)?.to,p.to,`${p.to} offset ${side}`);
  for(const side of [-1.18,1.18])assert.equal(travel(p,side),null,`${p.to} blocked wall ${side}`);
  const back=passagesFor(p.to).find(d=>d.to===zone);
  assert.ok(back);
  assert.equal(travel(back,0)?.to,zone);
  const land=passageLanding(p,p.center+.67),returning=passageLanding(back,back.center);
  for(const [q,at] of [[land,p.to],[returning,zone]]){
   const {bounds,blocks}=k.rooms[at];
   assert.ok(q.x>=bounds.minX&&q.x<=bounds.maxX&&q.z>=bounds.minZ&&q.z<=bounds.maxZ,`landing in ${at}`);
   assert.ok(!blocks?.some(b=>insideRect(b,q.x,q.z)),`landing clear in ${at}`);
  }
 }
});
