import {defineTerminalSpace,drawSpatialSolids,svgSpaceRect} from '../engine/terminal-space.js';
import {t2CorridorBounds,t2SeatBays} from './taoyuan-corridor-layout.js';
import {dPierLayout} from './taoyuan-d-pier.js';
import {dBelt} from '../airport-finish.js';
import {verifiedGateLayout} from './taoyuan-gate-layout.js';

// The official T2 3F wide reference shows long concourses and lateral bays,
// not individual scale/positions from the clustered symbols. See also
// TPE-STREET-REVIEW.md: 2019 C5 street survey (wood ribs/open retail) and
// D5 street survey (straight lighting/open frontage). Confirmed labels are
// venue-area identifiers here, never additions to the actual boarding list.
export const t2WingEvidence=Object.freeze({
 official:'floors/T2-3F-wide.jpg',
 streetReview:'TPE-STREET-REVIEW.md',
 pending:'C1–C10、D1–D10 門牌已核對；實際間距、候機室輪廓與玻璃高度待確認。原創遊戲引導構件。'
});
const solid=(id,x,z,width,depth,height,color,y=0,collision=true)=>({id,x,z,width,depth,height,color,y,collision});
const path=(id,x0,z0,x1,z1)=>({id,x0,z0,x1,z1});
const fixture=(id,label,x,z,kind='wayfinding',width=2.4)=>({id,label,x,z,kind,width});
const seats=(zone,bays)=>bays.map(([x,z],i)=>fixture(zone+'-seats-'+i,'候機座椅',x,z,'seats'));
const glazing=(zone,bays,z,color)=>bays.flatMap(([x,w],i)=>[
 solid(zone+'-glazing-sill-'+i,x,z,w,.18,.24,color),
 solid(zone+'-glazing-top-'+i,x,z,w,.09,.05,0x899fa9,1.10,false),
 ...[-.49,0,.49].map((v,j)=>solid(zone+'-glazing-post-'+i+'-'+j,x+v*w,z,.075,.13,1.13,0x899fa9,0,false))
]);
const C=defineTerminalSpace({
 id:'gateWalk',floor:'3F',bounds:t2CorridorBounds.gateWalk,map:{originX:275,originY:60,width:103,height:26},
 solids:[
  ...glazing('C',[[-12.2,4.4],[-5.68,4.2],[7.30,4.1],[13.18,4.1]],6.91,0x744f3d),
  ...[-15.9,-5.3,4.9,15.5].map((x,i)=>solid('C-overhead-light-'+i,x,-.88,3.1,.12,.07,0xf2d8a7,3.22,false))
 ],
 fixtures:[
  ...verifiedGateLayout.gateWalk,
  fixture('t2-c-gate-approach','C 區候機',8.20,-1.03,'wayfinding',2.12),
  ...seats('c',t2SeatBays.gateWalk)
 ],
 paths:[path('main',t2CorridorBounds.gateWalk.minX+.16,.25,t2CorridorBounds.gateWalk.maxX-.16,.25),path('central',0,.25,0,6.99),path('garden',31,.25,31,6.99)]
});
const dz=(dBelt.minZ+dBelt.maxZ)/2;
const D=defineTerminalSpace({
 id:'dPier',floor:'3F',bounds:dPierLayout.bounds,map:{originX:39,originY:60,width:122,height:26,reverseX:true},
 solids:[
  ...glazing('D',[[-6.0,5.5],[-1.95,1.10],[3.15,1.78],[6.97,5.2]],7.87,0x788892),
  ...[-6.45,0,6.45].map((x,i)=>solid('D-overhead-light-'+i,x,-.85,4.2,.17,.06,0xe3f0f2,3.23,false))
 ],
 fixtures:[
  ...verifiedGateLayout.dPier,
  ...seats('d',dPierLayout.seats.map(x=>[x,dPierLayout.seatZ]))
 ],
 paths:[path('main',dPierLayout.bounds.minX+.16,.25,dPierLayout.bounds.maxX-.16,.25),path('moving-walkway',dBelt.minX,dz,dBelt.maxX,dz),
  path('bypass',-8.65,4.80,8.65,4.80),path('central',.8,4.80,.8,8.09)]
});
export const t2WingSpace=Object.freeze({gateWalk:C,dPier:D});
export const t2WingBlocked=(zone,x,z)=>t2WingSpace[zone]?.blocked(x,z)??false;

export function t2WingPlanFeatures(zone){
 const room=t2WingSpace[zone];if(!room)return null;
 return {
  fixtures:room.fixtures.map(f=>({...f,...room.project(f.x,f.z)})),
  paths:room.paths.map(p=>({id:p.id,start:room.project(p.x0,p.z0),end:room.project(p.x1,p.z1)})),
  glazing:room.solids.filter(s=>s.collision).map(s=>svgSpaceRect(room,s))
 };
}

export function buildT2WingWayfinding(zone,{g,T,box,sign}){
 const room=t2WingSpace[zone];if(!room)return;
 drawSpatialSolids(room,{g,box});
 // Optional THREE actor: one undistorted, lightweight plane per glazing bay.
 // The physical sill uses the exact same width and position as the pane.
 if(T){
  const pane=new T.MeshBasicMaterial({color:0xafd4e1,transparent:true,opacity:.23,side:T.DoubleSide,depthWrite:false});
  for(const bay of room.solids.filter(s=>s.collision)){
   const glass=new T.Mesh(new T.PlaneGeometry(bay.width,.85),pane);
   glass.position.set(bay.x,.68,bay.z);glass.name=bay.id+' · glass';g.add(glass);
  }
 }
 for(const f of room.fixtures.filter(f=>f.kind!=='seats')){
  const h=f.kind==='gate-area'?2.86:2.71;
  box(g,0x435d69,f.x,h,f.z,f.width+.21,.44,.14).name='T2 · '+f.id;
  sign(g,f.label,f.x,h,f.z+.083,f.width,'#284b63');
  // A short low-contrast threshold outline while leaving the aisle open.
  // Gate area marking is a small decorative floor threshold, not a blocked aisle.
  box(g,0x7599a5,f.x,.044,f.z+.45,1.28,.018,.085);
  if(f.kind==='gate-area'){
   for(const dx of [-.65,.65])box(g,0x677e87,f.x+dx,3.19,f.z-.03,.055,.35,.055);
   box(g,0xe1c77d,f.x,.048,f.z+.6,1.42,.018,.055);
  }
 }
}
