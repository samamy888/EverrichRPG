import {checkinRoofView} from '../engine/checkin-roof.js';
import {defineTerminalSpace} from '../engine/terminal-space.js';

// Game units, not surveyed dimensions. +X follows the hall north; +Z east.
// Official 1F: public check-in is east of the central spine. Six counter
// islands run east/west; their pairs increase from south to north.
const bounds=Object.freeze({minX:-17,maxX:17,minZ:-8.2,maxZ:10.8});
const boardingX=Object.freeze([-10.2,10.2]),boardingZ=bounds.minZ+.16;
const bankZ=1.05,bankWidth=1.66,bankDepth=8.40,checkinZ=-4.05,clerkZ=-3.42;
const bankFixtures=[-14,-8.4,-2.8,2.8,8.4,14].map((x,i)=>({
 id:i===1?'tpe-t1-checkin':'tpe-t1-checkin-'+(2*i+1),type:'checkin-bank',
 x,z:bankZ,checkinZ,clerkZ,number:2*i+1,label:(2*i+1)+'／'+(2*i+2)
}));
const boardingFixtures=boardingX.map((x,i)=>({
 id:'t1-boarding-'+i,type:'boarding',x,z:boardingZ,approachZ:-6.10,side:i===0?'南側':'北側'
}));
const kiosks=bankFixtures.filter(bank=>bank.number%4===1).flatMap(bank=>[-.38,.38].map((offset,i)=>({
 id:bank.id+'-kiosk-'+i,type:'kiosk',x:bank.x+offset,z:6.62,width:.40,depth:.38
})));
const solids=[...bankFixtures.flatMap(bank=>[
 {id:bank.id+'-desk',type:'desk',x:bank.x,z:bank.z,width:bankWidth,depth:bankDepth},
 ...[-1,1].map(side=>({id:bank.id+'-queue-'+side,type:'queue-rail',x:bank.x+side*2.20,z:1.18,width:.12,depth:7.14}))
]),...kiosks];
export const t1HallSpace=defineTerminalSpace({
 id:'t1hall',floor:'1F',bounds,solids,fixtures:[...bankFixtures,...boardingFixtures],
 paths:[{id:'west-spine',x1:bounds.minX+.6,z1:-6.10,x2:bounds.maxX-.6,z2:-6.10},
  {id:'curb-side',x1:bounds.minX+.6,z1:8.05,x2:bounds.maxX-.6,z2:8.05}],
 map:{originX:121,originY:44,width:203,height:310,swapAxes:true,reverseZ:true}
});
export const t1Banks=Object.freeze(t1HallSpace.fixtures.filter(f=>f.type==='checkin-bank'));
export const t1Boarding=Object.freeze(t1HallSpace.fixtures.filter(f=>f.type==='boarding'));
export const t1Hall=Object.freeze({
 bounds:t1HallSpace.bounds,sideDoorX:bounds.maxX-.16,aDoorZ:bounds.maxZ-.16,
 streetDoorX:0,boardingX,boardingZ,
 // West spine is the unobstructed path across all six rows and both boarding exits.
 aisle:Object.freeze({minZ:-7.63,maxZ:-4.48}),
 counterZ:bankZ,deskHalfWidth:bankWidth/2,queueFar:-2.39,queueNear:4.75
});
export const t1HallBlocks=t1HallSpace.blocks;
export const t1HallBlocked=(x,z)=>t1HallSpace.blocked(x,z);

export function dressT1Hall({T,g,scene,box,disc,sign}){
 const {bounds:b,aisle}=t1Hall;
 const c=(...p)=>box(g,...p);
 const width=b.maxX-b.minX,depth=b.maxZ-b.minZ,mid=(b.maxZ+b.minZ)/2;
 const steel=0xdde3e3,glass=0xb2cad1,wood=0xb49874,trim=0x57676c;
 scene.background=new T.Color(0xc4d5dc);scene.fog=null;
 c(0xa2aaad,0,-.37,mid,width+.74,.58,depth+.68);
 for(let x=b.minX;x<b.maxX;x+=2){
  const w=Math.min(2,b.maxX-x);
  for(let z=b.minZ;z<b.maxZ;z+=2){
   const d=Math.min(2,b.maxZ-z);
   c((Math.round((x-b.minX+z-b.minZ)/2)%2)?0xdedbd3:0xd4d4cf,x+w*.5,-.038,z+d*.5,w-.019,.076,d-.019);
  }
 }
 for(const zz of [aisle.minZ,aisle.maxZ,7.85])c(0x9caeae,0,.012,zz,width-.26,.021,.064);
 const rib=(a,b,color=steel,thick=.17,parent=g)=>{
  const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p),m=p.lerp(q,.5);
  const mesh=box(parent,color,m.x,m.y,m.z,thick,d.length(),thick);
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return mesh;
 };
 // Stepped canopy and glazing modelled in game units; leave the camera side
 // cut away while keeping both public circulation galleries readable.
 const overhead=new T.Group();overhead.name='T1 hall · overhead canopy';g.add(overhead);
 const roof=[[-8.39,4.77],[-6.15,6.26],[-3.87,7.02],[-1.60,7.19],[.4,6.94]];
 for(let i=0;i<=9;i++){
  const span=width/9,left=b.minX+i*span,x=left+span*.5;
  if(i<9){
   // Do not fill the two modelled boarding thresholds with glazing.
   const a=x-span*.5+.05,bx=x+span*.5-.05;
   let spans=[[a,bx]];
   for(const portal of t1Boarding)spans=spans.flatMap(([l,r])=>{
    const lo=portal.x-1.25,hi=portal.x+1.25;
    if(hi<=l||lo>=r)return [[l,r]];
    return [[l,Math.min(r,lo)],[Math.max(l,hi),r]].filter(([u,v])=>v-u>.02);
   });
   for(const [l,r] of spans){
    c(glass,(l+r)/2,2.37,b.minZ-.105,r-l,4.6,.13);
    c(steel,(l+r)/2,1.04,b.minZ+.018,r-l,.094,.24);
   }
  }
  if(!t1Boarding.some(f=>Math.abs(f.x-left)<1.25))c(trim,left,2.55,b.minZ-.035,.13,5.1,.21);
  for(let j=0;j<roof.length-1;j++){
   const [[za,ya],[zb,yb]]=roof.slice(j,j+2);
   const name=rib([left,ya,za],[left,yb,zb],steel,.17,overhead);name.name='T1 · roof rib';
   if(i===9)continue;
   const z=(za+zb)*.5,y=(ya+yb)*.5;
   const panel=box(overhead,j%2===0?0xc4d3d7:0xe6e8e2,x,y+.08,z,span-.16,.075,Math.hypot(zb-za,yb-ya)-.014);
   panel.rotation.x=-Math.atan2(yb-ya,zb-za);
   rib([left,y-.24,z],[left+span,y-.24,z],j%2===0?0xcbdcde:0xb8c5c6,.061,overhead);
   if(j%2===0)box(overhead,0xf2f6eb,x,y-.13,z,3.30,.031,.087,true);
  }
 }
 c(0x879ea3,0,4.78,b.minZ-.035,width+.22,.17,.23);
 for(const x of [-14.58,-2.8,2.8,14.58]){
  disc(g,steel,x,2.47,b.minZ-.025,.42,4.94,.42);
  rib([x,4.09,b.minZ],[x-.56,5.13,b.minZ+.89],steel,.144);
  rib([x,4.09,b.minZ],[x+.56,5.13,b.minZ+.89],steel,.144);
 }
 sign(g,'第一航廈 1F　出境資訊',0,4.03,-7.61,6.25,'#27475a');
 sign(g,'報到櫃台　CHECK-IN',0,2.87,-7.58,4.28,'#456066');
 for(const portal of t1Boarding){
  const {x,z,approachZ}=portal;
  for(const dx of [-.64,.64])c(0xb48b43,x+dx,.018,(z+approachZ)/2,.055,.016,approachZ-z);
  for(const side of [-1,1])c(0xb48b43,x+side*.17,.02,approachZ,.46,.018,.078).rotation.y=-side*.68;
 }
 sign(g,'1F 室外路緣',0,2.62,9.15,3.35,'#29465a');
 sign(g,'← 航廈轉乘',-14.19,2.95,-4.75,3.60,'#29465a');
 for(const portal of t1Boarding)
  sign(g,'↑ '+portal.side+'登機手扶梯 3F',portal.x,2.95,-7.66,2.95,'#29465a');
 for(const solid of t1HallSpace.solids){
  const {x,z,width,depth}=solid;
  if(solid.type==='desk'){
   c(wood,x,.48,z,width,.92,depth).name='T1 · check-in bank';
   c(0xe9e6dc,x,.962,z,width,.12,depth);
   c(0xe4ccb2,x,.48,z-depth/2+.27,width,.94,.54);
   for(const zz of [-1.5,.38,2.28,3.88])for(const side of [-1,1]){
    c(trim,x+side*.47,1.13,z+zz,.24,.26,.43);
    c(0x9bc2bc,x+side*.60,1.18,z+zz,.026,.11,.31,true);
   }
   continue;
  }
  if(solid.type==='kiosk'){
   c(0x879ba0,x,.69,z,width,1.34,depth).name='T1 · self check-in';
   c(0x9bc2bc,x,1.08,z+depth/2+.01,.25,.23,.024,true);
   continue;
  }
  c(0x596a6d,x,.63,z,width,.060,depth).name='T1 · queue rail';
  for(const dz of [-depth/2+.05,0,depth/2-.05]){
   disc(g,0x687a7c,x,.33,z+dz,.057,.65,.057);
   disc(g,0x8e999a,x,.023,z+dz,.10,.043,.10);
  }
 }
 for(const {x,z,number,label} of t1Banks){
  for(const side of [-1,1])c(0xc5c8bc,x+side*1.50,.008,z,1.13,.014,7.09);
  sign(g,'報到 '+label,x,2.34,z-bankDepth/2-0.00,2.45,'#365a58');
  for(const [offset,num] of [[-.47,number],[.47,number+1]]){
   sign(g,String(num),x+offset,1.53,z-bankDepth/2-.04,.60,'#355766');
  }
 }
 return checkinRoofView(overhead);
}
