import {dressCurbRoadEnds} from './tpe-curb-roads.js';
import {buildCurbSedan,buildCurbCross} from './engine/curb-sedan.js';
import {curb} from './curb-layout.js';
import {laneHalfWidth} from './walk-passages.js';
export const curbBounds=Object.freeze({minX:curb.minX,maxX:curb.maxX,minZ:-4.54,maxZ:curb.sidewalkEnd-.13});
export function buildDepartureCurb({T,g,scene,box,disc,sphere,sign}){
 // Original game geometry based on earlier Street View and public curbside photography.
 g.name='PHOTO · T2 departure curb';
 scene.background=new T.Color(0x9bb9c9);scene.fog=null;
 const {doorX:x,facadeZ:z,sidewalkEnd:s,dropOffZ,roadDividerZ,outerLaneZ}=curb;
 const c=(...p)=>box(g,...p);
 const owned=new Set(),own=r=>(owned.add(r),r);
 const glass=own(new T.MeshBasicMaterial({color:0x83b2c5,transparent:true,opacity:.43,side:T.DoubleSide,depthWrite:false}));
 const roofGlass=own(new T.MeshBasicMaterial({color:0xbfe2ea,transparent:true,opacity:.46,side:T.DoubleSide,depthWrite:false}));
 const overheadGlass=own(new T.MeshBasicMaterial({color:0xbce1ee,transparent:true,opacity:.18,side:T.DoubleSide,depthWrite:false}));
 const plane=(w,h,mat,xx,yy,zz)=>{
  const m=new T.Mesh(own(new T.PlaneGeometry(w,h)),mat);m.position.set(xx,yy,zz);g.add(m);return m;
 };
 const beam=(color,p,q,width=.10)=>{
  const a=new T.Vector3(...p),b=new T.Vector3(...q),delta=b.clone().sub(a),mid=a.clone().lerp(b,.5);
  const n=c(color,mid.x,mid.y,mid.z,width,delta.length(),width);
  n.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return n;
 };
 c(0x738592,0,-.72,1.18,25.8,1.12,17.4);
 c(0xc3cbcd,0,-.075,(z+s)*.5,23.4,.15,s-z);
 c(0x879da7,0,-.046,z-.79,23.4,.09,1.58);
 c(0x465763,0,-.177,5.43,25.8,.14,5.70);
 dressCurbRoadEnds({T,g,own,box});
 c(0xaebcc1,0,-.054,s-.095,23.4,.115,.21);
 c(0xe2c37c,0,-.101,s+.265,25.5,.035,.093);
 // Long drop-off band beside the raised sidewalk. Keep cars and the
 // through lane out of the pedestrian approach to the glazed entry.
 c(0x566675,0,-.103,(s+roadDividerZ)*.5,24.7,.018,roadDividerZ-s-.23);
 for(const a of [-8.8,6.1]){
  c(0xe9d3a1,a,-.091,dropOffZ-1.08,3.67,.021,.055);
  for(const side of [-1,1])c(0xe9d3a1,a+side*1.835,-.091,dropOffZ-.66,.055,.021,.84);
 }
 for(let i=0;i<11;i++)c(0xe3e7e2,-11.9+i*2.32,-.10,roadDividerZ,1.15,.022,.077);
 for(let i=0;i<7;i++)c(0xe0e6e6,x-1.36+i*.445,-.096,3.95,.23,.027,2.25);
 for(let ix=0;ix<17;ix++)for(let row=0;row<4;row++){
  const xx=-11.02+ix*1.38,zz=z+.82+row*1.74;
  c([0xc7d0cf,0xd1d6d3,0xbec9c9,0xcbd1ce][(ix+row*3)%4],xx,.004,zz,1.365,.018,1.708);
 }
 for(let i=0;i<14;i++){
  const xx=-10.22+i*1.58;
  if(Math.abs(xx-x)<1.52)continue;
  disc(g,0x526e7e,xx,.285,s-.18,.12,.55,.12);
  disc(g,0xd6e2dd,xx,.451,s-.18,.129,.045,.129);
 }
 const silver=0xbacdd4,dark=0x4a687a,ivory=0xdce7e4;
 // Recessed lit threshold behind the glass reads as a building interior.
 c(0x91a7af,0,2.36,z-1.49,23.54,4.72,.19);
 c(0xc2d1d2,0,4.44,z-1.08,23.55,.19,.78);
 for(const xx of [-9.2,-5.75,-2.3,1.15,4.60,8.05])
  c(0xd7e7e4,xx,3.83,z-1.30,2.95,.091,.18,true);

 // Build uninterrupted facade around a single marked playable opening.
 const intervals=[[-11.72,x-laneHalfWidth],[x+laneHalfWidth,11.72]];
 for(const [a,b] of intervals){
  const n=Math.ceil((b-a)/1.74),w=(b-a)/n;
  for(let k=0;k<n;k++){
   const xa=a+k*w,center=xa+w*.5;
   c(dark,xa,2.48,z,.105,4.96,.20);
   c(silver,center,.20,z,w,.38,.23);
   plane(w-.105,3.53,glass,center,2.17,z+.01);
   plane(w-.105,.92,roofGlass,center,4.48,z+.01);
   c(0x94adb6,center,1.18,z+.034,w-.09,.105,.11);
   c(ivory,center,3.97,z+.05,w,.15,.21);
  }
  c(dark,b,2.48,z,.105,4.96,.20);
 }
 // July 2026 curbside Street View: copper-brown surround behind the silver
 // glazing, with cream canopy columns and a wide curb/through lane separation.
 const copper=0x9e6a48;
 for(const xx of [x-1.81,x+1.81,-7.08,6.40]){
  c(copper,xx,1.62,z+.24,.24,3.24,.39);
 }
 c(copper,x,3.17,z+.24,3.86,.30,.36);
 for(const xx of [-7.92,6.90]){
  disc(g,0xe5e0d1,xx,2.28,z+.85,.33,4.56,.33);
  disc(g,0xbcbbad,xx,.11,z+.85,.42,.21,.42);
 }
 c(0x485560,0,-.19,8.44,25.8,.14,1.42);
 for(let i=0;i<10;i++)c(0xd4d9d4,-11.7+i*2.52,-.105,outerLaneZ,1.33,.024,.082);
 // Open glazed sliding panels are tucked beside the doorway.
 for(const k of [-1,1]){
  const xx=x+k*(laneHalfWidth+.12);
  c(silver,xx,1.19,z+.09,.24,2.38,.29);
  plane(.46,2.12,roofGlass,xx+k*.12,1.15,z+.19);
  c(0x7393a0,xx+k*.118,1.15,z+.20,.42,.07,.11);
 }
 c(0x9ab3bf,x,2.51,z+.09,3.09,.25,.48);
 c(0xe5f2ec,x,2.39,z+.33,2.18,.047,.057,true);
 c(0x8caab8,x,.014,z,2.25,.027,.49);
 const board=sign(g,'T2　3F 出境報到',x,3.01,z+.35,3.58,'#113c55');
 board.scale.y=.73;
 // Same warm portal cue is legible both from the curb and from the hall.
 for(const side of [-1,1])c(0xc2a570,x+side*1.13,.027,z+.43,.060,.024,.84);

 // The public photo shows one long steel/glass roof over both the sidewalk
 // and the drop-off band, not separate awnings per door. Exact depth is game scale.
 const xSteps=[-11.4,-8.55,-5.7,-2.85,0,2.85,5.7,8.55,11.4];
 const roofStart=z-.94,roofEnd=roadDividerZ+.17,roofHigh=5.70,roofLow=4.88;
 const roofY=zz=>roofHigh+(roofLow-roofHigh)*(zz-roofStart)/(roofEnd-roofStart);
 const rails=[roofStart,z+1.39,z+3.72,s+.57,roofEnd];
 for(let i=0;i<xSteps.length;i++){
  const xx=xSteps[i],next=xSteps[i+1];
  const upper=beam(silver,[xx,roofHigh,roofStart],[xx,roofLow,roofEnd],.125);
  upper.name='T2 curb · continuous canopy rib';
  beam(dark,[xx,roofHigh-.23,roofStart],[xx,roofLow-.23,roofEnd],.066);
  for(let j=0;j<rails.length-1;j++){
   const a=rails[j],b=rails[j+1];
   beam(silver,[xx,roofY(a)-.22,a],[xx,roofY(b)-.026,b],.041);
   if(next===undefined)continue;
   beam(silver,[xx,roofY(a),a],[next,roofY(a),a],.064);
   const mid=(a+b)*.5;
   const panel=plane(next-xx-.065,Math.hypot(b-a,roofY(b)-roofY(a))-.057,overheadGlass,(xx+next)*.5,roofY(mid),mid);
   panel.rotation.x=Math.atan2(a-b,roofY(a)-roofY(b));
   panel.name='T2 curb · canopy glazing';
  }
  if(next!==undefined)beam(dark,[xx,roofLow-.03,roofEnd],[next,roofLow-.03,roofEnd],.12);
 }
 for(const xx of [-9.12,-5.62,6.50,9.66]){
  const foot=z+1.35;
  beam(dark,[xx,.06,foot],[xx-.28,roofY(foot)-.22,foot],.23);
  beam(silver,[xx-.28,3.46,foot],[xx-.73,roofY(s+.57)-.16,s+.57],.115);
  c(0xaab9bf,xx,.18,foot,.38,.33,.39);
 }

 // An original, compressed overhead landmark inspired by the location and
 // silhouette of SolarSonic. Viewed down the curb it reads as one suspended
 // sequence; the doorway separates it from the hall. No photo texture.
 const lensZ=s+1.06,lensRailY=roofY(lensZ)-.14;
 beam(dark,[-11.4,lensRailY,lensZ],[11.4,lensRailY,lensZ],.062);
 const ringMetal=own(new T.MeshStandardMaterial({color:0x9db8c2,metalness:.66,roughness:.28}));
 const lensFrame=own(new T.TorusGeometry(1,.033,6,36));
 const lensPane=own(new T.RingGeometry(.61,.96,40));
 const lensColors=[0x7fd8dc,0x8bb5de,0xa6a1d4,0xd2a0bd,0xe3c47d,0xaed4a1,0x75beca];
 for(const [i,[xx,r]] of [[-8.76,.56],[-6.15,.64],[-3.55,.72],[-.94,.79],[1.67,.75],[4.28,.65],[6.88,.56]].entries()){
  const lens=new T.Group();
  lens.name='T2 curb · suspended lens';
  lens.position.set(xx,lensRailY-r-.10,lensZ);
  lens.rotation.set(.09*(i%3-1),Math.PI*.36,.11*(i%3-1));
  lens.scale.setScalar(r);
  g.add(lens);
  for(const size of [1,.62]){
   const frame=new T.Mesh(lensFrame,ringMetal);frame.scale.setScalar(size);lens.add(frame);
  }
  const material=own(new T.MeshBasicMaterial({color:lensColors[i],transparent:true,opacity:.68,side:T.DoubleSide,depthWrite:false}));
  lens.add(new T.Mesh(lensPane,material));
  for(const offset of [-.42,.42])beam(silver,[xx,lensRailY,lensZ+offset*r],[xx,lens.position.y+r*.88,lensZ+offset*r],.019);
 }
 const carKit={Group:T.Group,BufferGeometry:T.BufferGeometry,Float32BufferAttribute:T.Float32BufferAttribute,MeshStandardMaterial:T.MeshStandardMaterial,Mesh:T.Mesh,DoubleSide:T.DoubleSide};
 for(const [x,paint,taxi] of [[-7.8,0xe0e6e6,false],[7.4,0xe6b84e,true]]){
  (taxi?buildCurbSedan:buildCurbCross)({T:carKit,g,box,disc,own,x,y:-.09,z:dropOffZ,paint,taxi,scale:.83});
 }
 sign(g,'計程車',7.4,1.34,2.42,1.1,'#4a503f',{ink:'#ffe6a4'});
 // Different choices from the same T2 departure road; signs are cues, not exits.
 sign(g,'經 P4 往一航',-12.33,2.58,4.82,2.58,'#245548');
 sign(g,'航站北路　往國道',12.33,2.58,4.82,2.82,'#245548');
 for(const xx of [-12.33,12.33])c(0x8a9da2,xx,1.12,4.79,.095,2.32,.12);

 return {dispose(){
  g.traverse(o=>{if(o.material?.map&&!owned.has(o.material)){o.material.map.dispose();o.material.dispose();o.geometry.dispose();}});
  for(const v of owned)v.dispose();
 }};
}
