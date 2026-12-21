import {buildCurbSedan} from '../engine/curb-sedan.js';
import {markSeat} from '../engine/seat-interaction.js';
import {clerk,wait,walk} from '../engine/crowd-model.js';
import {t1Arrival,t1Bag,t1Meet,tpeArrivalLounge,tpeBaggageHall,tpeMeetingHall,tpePoints as p} from './taoyuan-journey.js';
export const tpeArrivalStreet=Object.freeze([
 'https://www.google.com/maps/@25.0770171,121.2330136,28a,75y,96.2h,90t/data=!3m5!1e1!3m3!1s2EVMIenChEM2EIp0BE-Xjg!2e0!7i16384',
 'https://www.google.com/maps/@25.0771859,121.233208,28a,75y,96.2h,90t/data=!3m5!1e1!3m3!1sKey37wKdqV2WzjgkLE3eBg!2e0!7i16384',
]);
// Authored gameplay dimensions only. Z bounds retain the existing one-way thresholds.
const corridorBounds=Object.freeze({minX:-5.25,maxX:5.25,minZ:-10.6,maxZ:3.25});
const baggageBounds=Object.freeze({minX:-12.4,maxX:12.4,minZ:-5.1,maxZ:5.2});
const publicBounds=Object.freeze({minX:-14,maxX:14,minZ:-5.1,maxZ:9.42});
export const t2ArrivalTaxi=Object.freeze({x:4.4,z:8.88});
const block=(x,z,w,d)=>({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
const style=Object.freeze({floor:0xd0cbc2,sky:0xbdd0dc,roof:false,rearWall:false,clearHeight:3.3});
const flow=(title,tag,subtitle,bounds,spawn,points,blocks,crowd)=>Object.freeze({template:'terminal',title,tag,subtitle,bounds,spawn,points,blocks,decorate:arrivalsArt,crowd,style});
const at=(x,z,yaw=Math.PI)=>({x,z,yaw});
const attendee=(p)=>clerk(p.x,p.z,'airport',Math.PI);

const corridorDesk={x:3.96,z:-7.32,w:1.14,d:.48};
const belts=[{x:-6.4,z:-.91,w:4.18,d:5.46},{x:6.4,z:-.91,w:4.18,d:5.46}];
const meetingDesk={x:p.meet.x,z:-2.35,w:3.2,d:.88};
const facadeXs=Array.from({length:17},(_,i)=>publicBounds.minX+1+1.55*i);
const facadePanels=facadeXs.filter(x=>Math.abs(x)>=2.7);
const seats=[[-10.75,-1.42],[-10.75,1.28],[10.88,-1.42],[10.88,1.28]];
const lift={id:'tpe-public-level',x:10.06,z:-3.51,h:'搭電梯回 3F 下車區',target:'plaza',radius:1.25};

function arrivalsArt({T,g,id,sign,disc,box,own,room}){
 const c=(...args)=>box(g,...args);
 if(id===tpeArrivalLounge||id===t1Arrival){
  // Layout and fixtures in controlled areas are an original compressed route.
  for(const x of [-5.39,5.39])c(0xe1ded3,x,1.50,-3.72,.17,3.0,13.9);
  for(let z=2.5;z>-10.4;z-=1.25){
   for(const side of [-1,1]){
    c(0xeee9d8,side*4.02,3.02,z,1.65,.10,.82);
    c(0x718991,side*3.08,.025,z,.12,.012,.89);
   }
  }
  sign(g,'入境  ↓  1F 行李提領',0,2.42,-9.26,3.6,'#28517c');
  c(0x8aa6a4,corridorDesk.x,.49,corridorDesk.z,corridorDesk.w,.95,corridorDesk.d);
 }else if(id===tpeBaggageHall||id===t1Bag){
  // Clear centre forecourt and separate waiting space on all sides of each belt.
  for(const {x,z,w,d} of belts){
   c(0xb1b8b5,x,.009,z,w+1.97,.012,d+.82);
   for(const zz of [z-1.34,z+1.34])disc(g,0x4b5658,x,.166,zz,w,.31,d-2.68);
   c(0x4b5658,x,.17,z,w,.31,2.68);
   c(0x99a09b,x,.35,z,w-1.38,.11,d-1.17);
   for(const zz of [z-1,z,z+1])c(0x6b7374,x,.416,zz,w-1.18,.032,.068);
  }
  c(0xb39a78,belts[0].x+.40,.48,.52,.56,.41,.39);
  c(0x5f534a,belts[0].x+.40,.71,.52,.21,.035,.035);
  for(const {x} of belts)sign(g,id===t1Bag?(x<0?'1・2・3A・3B':'4A・4B・5・6'):'遊戲行李轉盤',x,2.26,-3.60,3.6,'#28517c');
  sign(g,id===t1Bag?'海關及接機大廳':'往公共接機大廳',0,2.48,3.55,3.55,'#28517c');
  for(const side of [-1,1])c(0x769598,side*2.72,.02,0,.085,.014,9.4);
 }else{
  // Archived public 2019 Street View: pale floors, overhead white grid and
  // geometric ceiling at the blue-strip glazing. Exact stations unmeasured.
  for(const x of facadeXs){
   for(const z of [-3.4,-1.66])c(0xf9f4e8,x,3.31,z,1.44,.09,1.63);
   c(0xcdc4ad,x,3.1,2.65,1.44,.12,1.1).rotation.z=x>0?.14:-.14;
   if(Math.abs(x)<2.7)continue;
   c(0xd1d9d8,x,1.16,4.60,1.49,2.30,.13);
   c(0x45699e,x,1.13,4.69,1.49,.065,.034);
   c(0x9faeaf,x-.76,1.17,4.61,.057,2.34,.17);
  }
  c(0xe1e1d5,meetingDesk.x,.39,meetingDesk.z,meetingDesk.w,.77,meetingDesk.d);
  c(0x456b82,meetingDesk.x,.73,meetingDesk.z+.43,meetingDesk.w-.08,.15,.10);
  for(const [x,z] of seats){
   markSeat(c(0x727d81,x,.33,z,2.42,.14,.63));
   c(0x67757a,x,.57,z-.22,2.42,.43,.09);
  }
  for(const x of [-2.56,2.56])c(0x85a0a6,x,.014,0,.08,.016,8.11);
  if(id===t1Meet){
   sign(g,'一航 1F　接機資訊',meetingDesk.x,2.46,-3.23,3.6,'#28517c');
   sign(g,'往一航室外路緣・計程車',0,2.45,3.87,4.75,'#28517c');
   return;
  }
  // TAIA transportation: 1F west door 26, opposite lane. Distances and furnishings are gameplay staging.
  c(0xbfc6c5,0,.009,5.37,27.93,.018,1.48);
  c(0x50585c,0,.01,7.19,27.93,.020,2.18);
  c(0xbec8c7,0,.009,8.92,27.93,.018,1.28);
  for(let x=-1.28;x<=1.3;x+=.51)c(0xeeece1,x,.028,7.19,.23,.015,2.10);
  for(const x of [-8.5,-5,5.8,9.6])c(0xd8b75c,x,.029,8.12,2.3,.018,.060);
  for(const x of [-2.75,2.75])disc(g,0x8c9a9b,x,.19,6.13,.12,.38,.12);
  if(T&&own)buildCurbSedan({T,g,box,disc,own,x:t2ArrivalTaxi.x,y:0,z:10.18,paint:0xe8bc49,taxi:true,scale:.83});
  sign(g,'計程車  TAXI',t2ArrivalTaxi.x,1.77,9.17,2.48,'#465141');
  sign(g,'公共接機大廳  ARRIVALS',0,2.45,3.87,4.75,'#28517c');
  sign(g,'26 號門　往計程車',0,2.24,4.48,3.75,'#28517c');
  sign(g,'接機資訊',meetingDesk.x,2.46,-3.23,2.98,'#28517c');
  sign(g,'3F 出境下車區',lift.x,1.77,-3.76,2.38,'#28517c');
 }
}
const t2Rooms=Object.freeze({
 [tpeArrivalLounge]:flow('二航 2F 入境走廊','T2 / ARRIVALS','下機後循指標步行',corridorBounds,at(0,2.18),[p.admit],
  [block(corridorDesk.x,corridorDesk.z,corridorDesk.w,corridorDesk.d)],
  [attendee(p.admit),walk(-2.36,1.4,-2.36,-8.34,2),walk(2.25,-8.37,2.25,1.66,1)]),
 [tpeBaggageHall]:flow('二航 1F 行李提領','T2 / BAGGAGE CLAIM','入境管制區・行李轉盤',baggageBounds,at(0,-3.76,0),[p.bag],
  belts.map(({x,z,w,d})=>block(x,z,w,d)),
  [walk(1.76,-3.5,1.76,3.26,2),wait(3.54,-1.1,1.6,1),wait(-3.57,1.91,2.6,1),wait(9.48,.25,-1.7,2)]),
 [tpeMeetingHall]:flow('二航 1F 公共接機大廳','T2 / MEETING HALL','管制區外・接機資訊',publicBounds,at(0,-3.65,0),[p.meet,lift],
  [block(meetingDesk.x,meetingDesk.z,meetingDesk.w,meetingDesk.d),...seats.map(([x,z])=>block(x,z,2.42,.63)),
   ...facadePanels.map(x=>block(x,4.6,1.5,.32))],
  [attendee(p.meet),wait(-9.11,-.09,.1,2),wait(9.20,1.66,2.8,1),walk(-8.1,2.35,8.2,2.35,2),walk(-1.8,-3.39,-1.8,2.67,1)]),
});

export const taoyuanArrivalRooms=Object.freeze({
 ...t2Rooms,
 [t1Arrival]:Object.freeze({...t2Rooms[tpeArrivalLounge],title:'一航 2F 入境走廊',tag:'T1 / ARRIVALS',subtitle:'遊戲動線・實際查驗位置待確認'}),
 [t1Bag]:Object.freeze({...t2Rooms[tpeBaggageHall],title:'一航 1F 行李提領',tag:'T1 / BAGGAGE CLAIM',subtitle:'轉盤分組示意・往海關及接機大廳'}),
 [t1Meet]:Object.freeze({...t2Rooms[tpeMeetingHall],title:'一航 1F 接機大廳',tag:'T1 / MEETING HALL',
  bounds:{...publicBounds,maxZ:5.2},points:[p.meet]})
});
