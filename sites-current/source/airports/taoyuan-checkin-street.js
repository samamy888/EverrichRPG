import {buildUpperGalleryEcho} from './taoyuan-public-stack.js';
import {taoyuanT2PublicSpaces,tpePublicDining} from './taoyuan-public-upper.js';
import {checkinRoofView} from '../engine/checkin-roof.js';
import {drawSpatialSolids} from '../engine/terminal-space.js';
import {curb} from '../curb-layout.js';
import {hallBanks,tpeHallLayout,tpeHallSecurityDoors,tpeEntryCeiling,tpeHallInfo,tpeHallSpace,tpeHallKiosks} from '../tpe-hall-layout.js';
export {hallBanks,tpeHallBlocks,tpeHallBlocked} from '../tpe-hall-layout.js';
// The roof and check-in islands are stylized; no brand/real counter
// assignment is asserted by the game's four functional banks.
export const tpeCheckinStreet='https://www.google.com/maps/@25.0769431,121.2319184,3a,75y,342.37h,90t/data=!3m6!1e1!3m4!1sD3r9FgIfA4Gw8qH7h-1TeQ!2e0!7i16384!8i8192';
export function dressCheckinStreet({T,g,box,disc,sign,gray=false}){
 const {bounds:b,bankHalfWidth,bankHalfDepth,queueFar,queueNear,concourse}=tpeHallLayout;
 const depth=b.maxZ-b.minZ,len=b.maxX-b.minX,mid=(b.maxZ+b.minZ)/2;
 const use=(paint,grey)=>gray?grey:paint;
 const c=(...args)=>box(g,...args);
 const dark=use(0x445760,0x717579),trim=use(0xd5dddf,0xaeb0b2),blue=gray?'#616468':'#234779';
 drawSpatialSolids(tpeHallSpace,{g,box});
 for(const k of tpeHallKiosks){
  c(0xaedadd,k.x,1.12,k.z+.26,.35,.25,.055,true);
  c(0xd4dfde,k.x,1.26,k.z,.52,.12,.50);
 }
 for(const x of [-10.1,0,10.3])sign(g,'自助報到 · Self Check-in',x,2.04,-13.18,2.26,blue);

 c(0x758894,0,-.29,mid,len+.7,.42,depth+.6);
 for(let x=b.minX+1;x<b.maxX;x+=2)for(let z=b.minZ+1;z<b.maxZ;z+=2){
  const dz=Math.min(2,b.maxZ-(z-1));
  c((Math.round((x+z)*.5)%2===0)?0xd9e2e2:0xcdd8da,x,-.057,z+(dz-2)*.5,1.986,.105,dz-.014);
 }
 // A real opening in the north facade shares the walking threshold.
 const wallSpans=[];let start=b.minX-.11;
 for(const {x,openingHalfWidth:half} of tpeHallSecurityDoors){
  wallSpans.push([start,x-half]);start=x+half;
  c(0xb7c8cc,x,3.96,b.minZ-.04,half*2,1.24,.14);
 }
 wallSpans.push([start,b.maxX+.11]);
 for(const [left,right] of wallSpans)c(0xb7c8cc,(left+right)/2,2.29,b.minZ-.04,right-left,4.58,.14).name='T2 · rear facade segment';
 for(let x=b.minX+2;x<b.maxX;x+=3.85){
  if(tpeHallSecurityDoors.every(d=>Math.abs(x-d.x)>d.openingHalfWidth+.12))c(0x586e79,x,2.35,b.minZ+.06,.13,4.7,.20);
  for(const [left,right] of wallSpans){
   const l=Math.max(left,x+.02),r=Math.min(right,x+3.54);
   if(r-l<.12)continue;
   c(0xa7c9d4,(l+r)/2,3.22,b.minZ+.11,r-l,1.33,.075);
   c(0xe5f2f1,(l+r)/2,4.29,b.minZ+.16,r-l,.06,.11,true);
  }
 }
 // Open-cut ceiling in third person: frame the far wall without covering the floor.
 for(const x of [-14,-8,-2,4,10,15]){
  const cross=c(0x9eafb5,x,5.68,-8.9,4.75,.105,.15);cross.rotation.z=.115;
  const rear=c(0x7e939e,x,5.44,-10.8,4.63,.12,.13);rear.rotation.z=-.115;
  c(0xf0f7ee,x,4.72,-9.7,3.8,.048,.14,true);
  disc(g,0xa7babf,x,2.47,-10.6,.40,4.94,.40);
 }
 // Public 2019 Street View: continuous pale slatted side aisle beside the
 // glazing, opening abruptly into the higher and cooler glazed hall.
 const low=new T.Group();low.name='T2 hall · low entry ceiling';g.add(low);
 const high=new T.Group();high.name='T2 hall · glazed high canopy';g.add(high);
 // Lightweight ceiling bays across the taller public room, with a cool
 // skylight band and continuous neutral steel lattice. 2019 reference gives
 // the low-to-high contrast, not a surveyed ceiling span.
 const zLow=-13.6,zHigh=.78,bayX=4.05,bayZ=2.39;
 for(let x=-16.2;x<16.0;x+=bayX){
  for(let z=zLow;z<zHigh-.12;z+=bayZ){
   const d=Math.min(bayZ,zHigh-z),cx=x+bayX/2,cz=z+d/2;
   box(high,use(0xdde6e6,0xc9c9c9),cx,6.10,cz,bayX-.12,.11,d-.13).name='T2 · high ceiling panel';
   box(high,use(0x7295a8,0xa6a6a6),cx,5.94,z,bayX,.12,.10).name='T2 · skylight cross member';
   box(high,use(0x95b0b9,0xa6a6a6),x,5.94,cz,.10,.12,d);
   if(Math.abs(cx)<4.3){
    box(high,use(0xa5cbdc,0xc9c9c9),cx,5.99,cz,bayX-.48,.08,d-.45).name='T2 · blue skylight inset';
   }
   box(high,use(0xf7faf3,0xe9e9e9),cx,5.80,cz,1.95,.036,.095,true);
  }
 }
 // Full lower arcade fascia; only above the walkway.
 box(high,use(0x8fa6ae,0xaaaaaa),0,4.56,.82,32.4,.30,.40).name='T2 · tall hall transition beam';
 const roof=tpeEntryCeiling, width=roof.maxX-roof.minX, span=roof.maxZ-roof.minZ;
 const pitch=span/11;
 for(let i=0;i<11;i++){
  const z=roof.minZ+(i+.5)*pitch;
  box(low,use(i%2?0xebe0cc:0xf2e8d7,0xdfdfdf),0,roof.y,z,width,.18,pitch-.035).name='T2 hall · warm longitudinal slat';
  if(i===2||i===7)for(const x of [-12,-6,0,6,12])box(low,0xffead1,x,roof.y-.097,z,4.5,.022,.068,true);
 }
 box(low,use(0xd0c2ad,0xababa9),0,roof.y+.017,roof.minZ,width,.23,.13);
 // Clear upper steel ribs, not an opaque lid over the top-down camera.
 for(let x=-15.8;x<=16;x+=3.95){
  const deep=c(0x7d9aa7,x,5.43,-6.5,.12,.13,8.8);
  deep.rotation.x=-.077;
  const shallow=c(0xa5b8c0,x,5.75,-.87,.12,.13,2.52);
  shallow.rotation.x=.14;
 }
 for(const z of [-9.75,-6.8,-3.75,-.51])c(0xacbcc1,0,5.75,z,32.5,.1,.095);
 const info=tpeHallInfo;
 c(0xe3eeee,info.x,.40,info.z,info.w,.80,info.d).name='T2 hall · information desk';
 c(0xf3f6f5,info.x,.817,info.z,info.w+.13,.075,info.d+.08);
 c(0x76b7cc,info.x,.56,info.z+info.d/2+.015,info.w-.24,.10,.028);
 sign(g,'？ 航廈資訊',info.x,1.51,info.z+.11,1.85,blue);
 c(0x243947,12.9,3.47,b.minZ+.19,5.58,1.27,.13);
 sign(g,'航班資訊　DEPARTURES',12.9,3.88,b.minZ+.27,5.0,'#244360',{aspect:12});
 for(let row=0;row<4;row++)for(let col=0;col<4;col++){
  const x=10.91+1.33*col;
  c(col===2?0xc9b879:0xb6cfd9,x,3.60-row*.178,b.minZ+.285,.75,.028,.018,true);
 }
 const lane=(concourse.minZ+concourse.maxZ)/2;
 c(use(0xb7c9cd,0xbdbfc0),0,.005,lane,len-.55,.012,concourse.maxZ-concourse.minZ);
 for(const z of [concourse.minZ,concourse.maxZ])c(use(0x719095,0x777a7b),0,.025,z,len-.75,.016,.065);
 for(const [x,label] of [[-12,'← 航廈轉乘'],[0,'出境報到　CHECK-IN'],...tpeHallSecurityDoors.map(d=>[d.x,'↑ 出境安檢'])])sign(g,label,x,4.44,-8.7,4.9,blue);
 for(const {x,z,n} of hallBanks){
  c(dark,x,.42,z,bankHalfWidth*2-.05,.84,bankHalfDepth*2-.045).name='TPE CHECK-IN · separate island';
  c(trim,x,.887,z,bankHalfWidth*2,.11,bankHalfDepth*2);
  for(const [i,dx] of [-1.43,-.47,.50,1.45].entries()){
   c(0x263f50,x+dx,1.10,z+.08,.48,.31,.115);
   sign(g,n+'-'+(i+1),x+dx,1.54,z+.19,.63,blue);
  }
  c(gray?0x64686a:0x305e85,x-1.96,1.38,z+.09,.18,2.76,.19);
  sign(g,String(n),x-1.96,2.47,z+.21,.82,blue);
  c(gray?0x777777:0x213f76,x,3.28,z,1.58,.72,.44).name='T2 · suspended counter island number';
  sign(g,String(n),x,3.28,z+.24,1.28,blue);
  const back=sign(g,String(n),x,3.28,z-.24,1.28,blue);
  if(back?.rotation)back.rotation.y=Math.PI;
  c(use(0x91a4a6,0x9ea4a4),x,.012,(queueNear+queueFar)/2,3.27,.012,queueNear-queueFar);
  for(const side of [-1.6,1.6]){
   c(0x496474,x+side,.62,(queueNear+queueFar)/2,.047,.06,queueNear-queueFar);
   for(const zz of [queueNear,(queueNear+queueFar)/2,queueFar]){
    c(trim,x+side,.32,zz,.065,.64,.065);
    disc(g,0x79929c,x+side,.037,zz,.17,.06,.17);
   }
  }
 }
 const {doorX,hallDoorZ}=curb;
 c(use(0xb79a6b,0xafaaa2),doorX,.036,hallDoorZ-.10,2.19,.023,.13);
 for(const side of [-1,1]){
  c(use(0xc2a570,0xb6b1a7),doorX+side*1.13,.030,hallDoorZ-.46,.060,.025,.88);
  c(use(0x9e6a48,0x8b827b),doorX+side*1.82,1.56,hallDoorZ+.06,.19,3.12,.17);
 }
 c(use(0x9e6a48,0x8b827b),doorX,3.18,hallDoorZ+.06,3.82,.29,.18);
 const upperGallery=new T.Group();upperGallery.name='4F public gallery · 3F view';g.add(upperGallery);
 buildUpperGalleryEcho((...args)=>box(upperGallery,...args),taoyuanT2PublicSpaces[tpePublicDining],b);
 return checkinRoofView(low,upperGallery,high);
}
