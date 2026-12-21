import {openWeather} from './airports/weather-exposure.js';
import {buildCurbSedan,buildCurbCross} from './engine/curb-sedan.js';
import {islandTaxiFor} from './island-home.js';

export const headquartersStreetId='hq-street';
export const headquartersStreetLabel='1F 室外 · 新湖二路';
const bounds=Object.freeze({minX:-15,maxX:13,minZ:-2.65,maxZ:5.25});
const outerDoor=Object.freeze({id:'hq-street-in',x:4.5,z:-1.77,radius:1.24,h:'進入 1F 接待大廳'});
// The right end of the sidewalk connects the players to an invented taxi pickup.
const planters=[[-11,-.55,4.4,1.55],[-5.9,-.72,4.45,1.50],[-1.48,-.52,2.34,1.3],[10.5,-.65,3.4,1.7]];
const blocks=Object.freeze([
 ...planters.map(([x,z,w,d])=>Object.freeze({minX:x-w/2-.12,maxX:x+w/2+.12,minZ:z-d/2-.12,maxZ:z+d/2+.12})),
 Object.freeze({minX:-15,maxX:2.35,minZ:-2.65,maxZ:-1.46}),
 Object.freeze({minX:7.1,maxX:13,minZ:-2.65,maxZ:-1.56}),
]);
function exterior({g,T,box,disc,sphere,sign,own}){
 const b=(...args)=>box(g,...args),d=(...args)=>disc(g,...args),s=(...args)=>sphere(g,...args);
 const ash=0x8e9390,stone=0xadadab,granite=0x707571,glass=[0x7898ae,0x64839f,0x526d86];
 // Render from a curbside viewpoint: wide stone facade on the left and a blue-glass rounded corner beside the entrance.
 b(ash,-7.9,6.1,-6.11,21.6,12.32,5.58);
 b(0x9b9f9d,-7.90,.19,-3.17,21.6,.4,.45);
 for(let i=0;i<7;i++){
  const y=.89+i*1.67;
  b(granite,-8.24,y-.84,-3.30,21.1,.041,.08);
  for(let x=-17.5;x<.72;x+=1.45){
   b(stone,x,y-.06,-3.30,1.42,1.60,.078);
   if(i>0){b(0x576774,x+.05,y,-3.248,.91,1.08,.035);b(glass[(i+Math.round(x+18))%3],x+.05,y+.03,-3.216,.81,.97,.031);}
  }
  for(let j=0;j<13;j++){
   const a=j*Math.PI/24,xx=1.16+4.08*Math.sin(a),zz=-7.43+4.08*Math.cos(a);
   const pane=b(glass[(i+(j%4===0?1:0))%3],xx,y,zz, .61,1.25,.125);pane.rotation.y=a;
   const rail=b(ash,xx,y+.725,zz,.64,.22,.20);rail.rotation.y=a;
   const mull=b(0x414a51,xx-.255*Math.cos(a),y,zz+.255*Math.sin(a),.055,1.25,.16);mull.rotation.y=a;
  }
 }
 b(granite,4.27,1.37,-3.45,4.19,2.73,.96);
 for(const x of [3.28,4.39,5.5]){b(0x3f5360,x,1.12,-2.95,1.07,2.23,.07);b(0x668594,x,1.21,-2.9,.94,2.02,.039);}
 b(0x727a78,4.5,2.75,-2.88,5.55,.19,2.15);
 b(0xa6bcb9,4.5,2.85,-2.89,5.50,.049,2.06);
 sign(g,'EVERRICH 昇恆昌',4.51,3.15,-2.68,3.60,'#344c54',{ink:'#f7ead3'});
 // Broad shallow steps beside a walkable landing; showroom modeled, not a measured survey.
 b(0xa9acab,0,-.17,1.18,37,.26,8.18);
 for(let i=0;i<4;i++)b([0xa0a39f,0xa5a9a6][i%2],3.72,-.23+i*.03,-.53-i*.53,5.78-i*.15,.40, .66);
 b(0xa9acab,4.5,-.054,-1.55,1.61,.104,3.14);
 b(0x999d98,-2.1,-.135,3.42,35,.21,3.7);
 for(let x=-16;x<16;x+=.43)b(0xb6b9b5,x,-.025,3.37,.018,.007,3.68);
 b(0x565457,-1.75,-.26,11.11,41.8,.2,13.04);
 b(0x92938c,-1.45,-.17,5.45,39,.29,.46);
 for(const [x,w] of [[-7,17],[5.2,3.8],[13.6,3.8]])b(0xa75446,x,-.009,5.57,w,.038,.145);
 for(let x=-17.5;x<18;x+=6.6)b(0xdadbd2,x,-.153,9.7,3.39,.013,.076);
 b(0x9da19a,0,-.135,17.14,38,.32,.64);
 for(const [x,z,w,dd] of planters){
  b(0x747b73,x,.22,z,w,.43,dd);b(0x505e47,x,.45,z,w-.10,.062,dd-.10);
  for(const dx of [-.23,.23]){
   const tx=x+w*dx;
   d(0x745f48,tx,1.21,z,.092,1.66,.098);
   for(let k=0;k<5;k++)s([0x527753,0x658758,0x486e52][k%3],tx+Math.cos(k*1.27)*.46,2.29+(k%2)*.34,z+Math.sin(k*1.27)*.36,.79,.67,.68);
  }
 }
 b(0x6b7066,8.3,.33,-.62,.5,.65,.5);
 s(0x8a9da0,8.3,1.02,-.62,.40,.40,.4);
 d(0x7d8580,-.35,1.92,3.68,.053,3.84,.053);
 b(0x7d8580,-.25,3.84,3.68,.28,.11,.13);
 for(const [x,z,h] of [[13.9,-9.1,8.2],[17.2,-6.2,6.6],[-16.3,-13.25,9.6]]){
  b(0xa4aba9,x,h*.5,z,5.3,h,4.12);
  for(let y=1.72;y<h;y+=1.3)for(const dx of [-1.65,0,1.65])b(0x7c929d,x+dx,y,z+2.07,1.02,.62,.045);
 }
 buildCurbSedan({T,g,box,disc,own,x:-8.2,y:-.159,z:6.72,paint:0x416896,yaw:Math.PI,scale:.86});
 buildCurbSedan({T,g,box,disc,own,x:3.63,y:-.159,z:6.72,paint:0xdfddd4,yaw:Math.PI,scale:.86});
 buildCurbCross({T,g,box,disc,own,x:9.6,y:-.159,z:6.73,paint:0xefc34b,taxi:true,refreshed:true,yaw:Math.PI,scale:.86});
 for(const dx of [-2.36,2.36])b(0xe5ca7b,9.6+dx,-.15,6.67,.047,.015,2.06);
 b(0xe5ca7b,9.6,-.15,7.70,4.72,.015,.051);
 sign(g,'計程車 · 遊戲接送點',9.6,1.24,5.0,1.88,'#4a503f',{ink:'#ffe6a4'});
 return {};
}
export const headquartersStreetRoom=Object.freeze({
 title:headquartersStreetLabel,tag:'1F 室外',template:'terminal',bounds,bareFloor:true,
 spawn:Object.freeze({x:4.5,z:1.0,yaw:0}),style:Object.freeze({rearWall:false,roof:false,sky:0xb5d3e6}),
 weather:openWeather(bounds,1,0,1,[{minX:1.72,maxX:7.28,minZ:-2.65,maxZ:-1.81}]),
 blocks,points:Object.freeze([outerDoor,islandTaxiFor(headquartersStreetId)]),decorate:exterior,
 subtitle:'昇恆昌總部前方人行道',objective:'從入口進大廳，或到路邊搭計程車回家',
 referenceNote:'灰石立面、圓弧玻璃、入口階梯與沿街樹列參照 2025 年 5 月 Google 街景；計程車接送點是遊戲設計。',
});
