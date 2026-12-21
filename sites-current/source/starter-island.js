import {markSeat} from './engine/seat-interaction.js';
import {buildCurbSedan} from './engine/curb-sedan.js';
import {starterIslandWeather} from './airports/weather-exposure.js';
import {starterQuestStage} from './starter-practice.js';
import {dressStarterCoach} from './starter-coach-bus.js';
import {dressStarterIslandBackdrop,starterSky} from './starter-island-backdrop.js';

// Fictional island where a new traveler chooses their first airport.
export const starterIslandId='starter-island';
export const starterSpawn=Object.freeze({x:1.23,z:4.45,yaw:Math.PI});
export const starterDeparturePoint=Object.freeze({id:'starter-departure',name:'陳建霖',npcFoot:true,x:3.52,z:-.87,radius:1.23,h:'機場接駁車'});
export const atStarterStop=position=>!!position&&Math.hypot(position.x-starterDeparturePoint.x,position.z-starterDeparturePoint.z)<starterDeparturePoint.radius;
export const starterTaskGuide=Object.freeze({id:'starter-task-guide',x:-.38,z:.28,radius:1.24,h:'機場接駁站牌 · 接任務'});
// Resume at the last quest landmark, on the walkable side of the road.
export const starterSignCheckpoint=Object.freeze({x:starterTaskGuide.x,z:starterTaskGuide.z+.85,yaw:Math.PI/2});
export const starterBusCheckpoint=Object.freeze({x:starterDeparturePoint.x,z:starterDeparturePoint.z+.75,yaw:Math.PI});
export function starterResumeSpawn(value){
 const stage=starterQuestStage(value);
 return stage==='ready'?starterSignCheckpoint:stage==='done'?starterBusCheckpoint:starterSpawn;
}
export const starterShuttleBay=Object.freeze({x:3.52,z:-2.35});
export const starterTaxiBay=starterShuttleBay;
// Frame the sign and shuttle together from the open plaza at player eye height.
export function starterIntroLook(eye){
 const a=Math.atan2(eye.x-starterTaskGuide.x,eye.z-starterTaskGuide.z);
 const b=Math.atan2(eye.x-starterShuttleBay.x,eye.z-starterShuttleBay.z);
 return {yaw:Math.atan2(Math.sin(a)+Math.sin(b),Math.cos(a)+Math.cos(b)),pitch:-.075};
}
export function starterEyeFov(aspect){
 // Keep the landmarks comfortably spread on portrait screens without changing desktop scale.
 return Math.min(94,Math.max(68,2*Math.atan(Math.tan(26*Math.PI/180)/Math.max(.1,aspect))*180/Math.PI));
}
const bounds=Object.freeze({minX:-8.45,maxX:8.45,minZ:-4.3,maxZ:5.1});
const obstacle=(x,z,w,d)=>Object.freeze({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
const planters=Object.freeze([[-6.5,3.52],[5.95,3.52],[-7.55,-.65],[7.55,-.65]]);
const sharedBlocks=[obstacle(-4.82,-2.31,4.65,1.60),...planters.map(([x,z])=>obstacle(x,z,1.15,.99))];
const blocks=Object.freeze([...sharedBlocks,obstacle(starterShuttleBay.x,starterShuttleBay.z,5.30,1.80)]);
const homeBlocks=Object.freeze([...sharedBlocks,obstacle(starterTaxiBay.x,starterTaxiBay.z,3.48,1.52)]);
function dressStarterIsland({T,g,box,disc,sphere,sign,own},home=false){
 const b=(c,x,y,z,w,h,d)=>box(g,c,x,y,z,w,h,d);
 const d=(c,x,y,z,w,h,a)=>disc(g,c,x,y,z,w,h,a);
 const s=(c,x,y,z,w,h,a)=>sphere(g,c,x,y,z,w,h,a);
 dressStarterIslandBackdrop({T,g,own});
 b(0xd3cabb,0,-.054,1.22,17.2,.11,5.3);
 for(let x=-8;x<=8;x+=1.35)for(let z=-.85;z<3.8;z+=1.05)b(0xb5bcb0,x,.002,z,.018,.008,.99);
 b(0x65777b,0,-.025,-2.38,18.4,.06,2.18);
 b(0x91a1a0,0,.025,-1.25,18.18,.08,.13);
 for(let x=-8.1;x<8.4;x+=1.20)b(0xd8c484,x,.011,-2.34,.64,.014,.035);
 b(0x81959a,10.9,-.08,-2.36,5.4,.16,2.22);
 for(const x of [9.65,11.35,12.5])for(const z of [-3.36,-1.36])b(0xc0d4cc,x,.15,z,.12,.57,.12);
 for(const z of [-3.36,-1.36])b(0xb3c8bd,11.1,.43,z,3.8,.09,.09);
 const sx=-4.82,sz=-2.39;
 b(0xe0d5b8,sx,.064,sz,4.77,.12,1.75);
 for(const x of [sx-2.04,sx+2.04])for(const z of [sz-.65,sz+.65])b(0x49747a,x,1.02,z,.115,1.98,.12);
 b(0x365766,sx,2.016,sz,4.78,.16,1.70);
 b(0x80b9af,sx,2.108,sz,4.84,.12,1.76);
 markSeat(b(0xf1d3a2,sx,.41,sz-.47,2.75,.13,.5));
 for(const x of [sx-1.12,sx+1.12])b(0x526b70,x,.247,sz-.47,.095,.29,.38);
 let stationName='初始之島';
 const drawName=name=>sign(g,name+(home?'  |  計程車':'  |  接駁站'),sx,1.74,sz+.71,3.81,'#2c5866');
 let stationNameBoard=drawName(stationName);
 const setIslandName=(name)=>{
  if(name===stationName)return;
  if(stationNameBoard){
   stationNameBoard.removeFromParent();stationNameBoard.material.map?.dispose();
   stationNameBoard.material.dispose();stationNameBoard.geometry.dispose();
  }
  stationName=name;stationNameBoard=drawName(name);
 };
 let coach=null;
 if(home){
  const {x,z}=starterTaxiBay;
  b(0x6a7774,x,.013,z,4.12,.023,1.64);
  for(const dx of [-2.06,2.06])b(0xe4ca80,x+dx,.026,z,.057,.009,1.58);
  b(0xe4ca80,x,.026,z-.79,4.12,.009,.056);
  const cab=buildCurbSedan({T,g,box,disc,own,x,y:.019,z,paint:0xeec74e,taxi:true,refreshed:true,scale:.76});
  cab.name='Starter Island · Taxi';
  sign(g,'計程車',x+1.65,1.19,z+1.21,1.12,'#4a503f',{ink:'#ffe6a4'});
 }else{
  sign(g,'機場接駁',-.38,1.12,.28,1.65,'#315a67');
  b(0x59777c,-.38,.53,.25,.082,1.06,.095);
  coach=dressStarterCoach({T,g,box,disc,sign,own},starterShuttleBay);
 }
 for(const [i,[x,z]] of planters.entries()){
  d(0xe3dbc0,x,.123,z,1.17,.23,1.00);
  d(0x52816a,x,.25,z,1.03,.075,.86);
  const c=d(0x956d50,x,.99,z,.18,1.54,.20);c.rotation.z=(i%2?-.13:.11);
  for(let j=0;j<5;j++){
   const a=j*6.283/5+i*.52;
   const leaf=s(j%2?0x478a75:0x6fa184,x+.39*Math.sin(a),1.80-j%2*.055,z+.39*Math.cos(a),.36,.13,1.16);
   leaf.rotation.y=a;leaf.rotation.x=.21;
  }
 }
 for(const [x,z,w] of [[-6.8,6.1,.52],[-5.72,5.80,.58],[7.0,5.85,.61],[-9.2,2.4,.61],[9.3,3.4,.72]])s(0xafb3a0,x,.026,z,w,.24,w*.84);
 return {shuttle:coach,setIslandName};
}
export const starterIslandRoom=Object.freeze({
 title:'初始之島',tag:'STARTER ISLAND',template:'terminal',bounds,spawn:starterSpawn,bareFloor:true,weather:starterIslandWeather,
 style:Object.freeze({sky:starterSky,roof:false,rearWall:false}),decorate:dressStarterIsland,
 blocks,points:Object.freeze([starterDeparturePoint,starterTaskGuide]),
 subtitle:'海灣接駁站',objective:'先到站牌接任務，再走到接駁車回報'
});

export const starterIslandHomeRoom=Object.freeze({...starterIslandRoom,blocks:homeBlocks,points:Object.freeze([]),
 decorate:kit=>dressStarterIsland(kit,true),subtitle:'海灣計程車站',objective:'到計程車旁選目的地，或去找管家阿澄'});
export const starterIslandRoomFor=(isHome=false,guest=false)=>isHome||guest?starterIslandHomeRoom:starterIslandRoom;
export const starterIslandNpcMode=(isHome=false,guest=false,hasButler=false)=>
 !isHome&&!guest?'driver':guest||hasButler?'butler':null;
