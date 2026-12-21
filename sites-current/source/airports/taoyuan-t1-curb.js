import {buildCurbSedan} from '../engine/curb-sedan.js';
import {walk,wait} from '../engine/crowd-model.js';
export const t1Curb='tpe-t1-curb';
export const t1CurbBounds=Object.freeze({minX:-12,maxX:12,minZ:-5.3,maxZ:4.1});
export const t1CurbTaxi=Object.freeze({x:7.6,z:3.22,roadZ:5.46});
const benchXs=[-8.6,8.6];

// Original, compressed public-road scene; not airport measurements or exact door positions.
export function dressT1Curb({T,g,box,disc,sign,own}){
 const b=(...args)=>box(g,...args), z=-5.24, silver=0xbecad0,slate=0x637985;
 b(0x86969a,0,-.22,-.58,24.3,.38,9.67);
 for(let x=-12;x<12;x+=1.5)for(let row=0;row<6;row++){
  const d=row===5?.52:1.84,front=-5.34+row*1.84;
  b((Math.round((x+12)/1.5)+row)%3===0?0xc8ceca:0xd5d9d4,x+.75,-.036,front+d*.5,1.476,.072,d-.018);
 }
 b(0x4f5c64,0,-.135,6.63,27.5,.16,5.32);
 b(0xb6bdb8,0,-.044,4.19,24.3,.13,.19);
 b(0xd9b96e,0,-.047,4.40,26,.021,.069);
 for(let x=-12;x<=12;x+=2.4)b(0xe7ebde,x,-.043,6.42,1.22,.019,.062);
 for(const x of [-10,-7.4,4.5,10]){
  disc(g,0x7d8787,x,.18,4.20,.095,.35,.095);
  disc(g,0xcad2cb,x,.342,4.20,.103,.045,.103);
 }
 for(const side of [-1,1])for(let i=0;i<6;i++){
  const x=side*(2.22+1.65*i);
  b(0x9ab4c1,x,1.84,z,1.52,2.64,.105);
  b(silver,x,.31,z,1.57,.55,.16);
  b(slate,x+side*.81,1.78,z+.041,.091,3.56,.15);
  b(0xc4cdd0,x,2.01,z+.056,1.56,.067,.11);
 }
 for(const side of [-1,1])b(silver,side*1.43,1.50,z+.09,.19,3.0,.18);
 b(0xd4dad8,0,3.28,z,23.95,.28,.25);
 b(0xb5c6c4,0,.005,z+.27,2.48,.019,.56);
 const span=(x,aY,aZ,bY,bZ,color,w,h)=>{
  const m=b(color,x,(aY+bY)/2,(aZ+bZ)/2,w,h,Math.hypot(bZ-aZ,bY-aY));
  m.rotation.x=-Math.atan2(bY-aY,bZ-aZ);
 };
 span(0,4.34,z-.26,4.10,-3.42,silver,24,.18);
 span(0,4.10,-3.42,3.93,-2.43,0xa5b6c1,24,.14);
 b(0xd1d9da,0,3.91,-2.43,24.1,.12,.14);
 for(const x of [-10,-6.8,-3.45,3.45,6.8,10]){
  span(x,4.10,-3.43,3.90,-2.44,slate,.13,.12);
  b(0xffe8bc,x,3.955,-3.73,2.42,.028,.063,true);
 }
 sign(g,'第一航廈　1F 地面入口',0,3.35,z+.183,4.12,'#294e64');
 sign(g,'航站南路',7.55,2.68,z+.184,2.38,'#38576c');
 const {x,roadZ}=t1CurbTaxi;
 buildCurbSedan({T,g,box,disc,own,x,y:-.055,z:roadZ,paint:0xe8bc49,taxi:true,scale:.83});
 b(0xe5ca74,x,-.042,4.54,4.30,.025,.083);
 sign(g,'計程車',x,1.25,4.19,1.55,'#465141');
}
export const t1CurbRoom=Object.freeze({
 template:'terminal',title:'一航 1F 室外路緣',tag:'T1 / STREET LEVEL',
 subtitle:'地面入口・計程車',bounds:t1CurbBounds,bareFloor:true,style:{roof:false,rearWall:false,sky:0xb0c8d5},
 spawn:{x:0,z:1.52,yaw:Math.PI},
 fixtures:benchXs.map(x=>({type:'bench',x,z:-1.92,color:0x737e80})),
 blocks:benchXs.map(x=>({minX:x-.81,maxX:x+.81,minZ:-2.28,maxZ:-1.55})),
 points:[],crowd:[walk(-9,.56,9,.56,1),walk(8.6,-.67,-8.4,-.67,2),wait(-6.5,2.8,0)],
 decorate:dressT1Curb
});
