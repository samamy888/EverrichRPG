import {defineTerminalSpace} from '../engine/terminal-space.js';
import {buildArrivalGallery,drawArrivalGallery} from './taoyuan-arrival-gallery.js';
import {t1ArrivalSpaces,t1ArrivalGallery} from './t1-arrival-space.js';
import {buildCurbSedan} from '../engine/curb-sedan.js';
import {checkinRoofView} from '../engine/checkin-roof.js';
import {markSeat} from '../engine/seat-interaction.js';
import {clerk,wait,walk} from '../engine/crowd-model.js';
import {t1Arrival,t1Bag,t1Meet,tpeArrivalLounge,tpeBaggageHall,tpeMeetingHall,tpePoints as p} from './taoyuan-journey.js';
export const tpeArrivalStreet=Object.freeze([
 'https://www.google.com/maps/@25.0770171,121.2330136,28a,75y,96.2h,90t/data=!3m5!1e1!3m3!1s2EVMIenChEM2EIp0BE-Xjg!2e0!7i16384',
 'https://www.google.com/maps/@25.0771859,121.233208,28a,75y,96.2h,90t/data=!3m5!1e1!3m3!1sKey37wKdqV2WzjgkLE3eBg!2e0!7i16384',
]);
// Authored gameplay dimensions only. Z bounds retain the existing one-way thresholds.
export const t2ArrivalGallery=buildArrivalGallery(tpeArrivalLounge,'T2',p.admit);
const corridorBounds=t2ArrivalGallery.space.bounds;
const baggageBounds=Object.freeze({minX:-17.4,maxX:10.4,minZ:-32.2,maxZ:5.2});
const publicBounds=Object.freeze({minX:-14,maxX:14,minZ:-5.1,maxZ:9.42});
export const t2ArrivalTaxi=Object.freeze({x:4.4,z:8.88});
const block=(x,z,w,d)=>({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
const style=Object.freeze({floor:0xd0cbc2,sky:0xbdd0dc,roof:false,rearWall:false,clearHeight:3.3});
const flow=(title,tag,subtitle,bounds,spawn,points,blocks,crowd)=>Object.freeze({template:'terminal',title,tag,subtitle,bounds,spawn,points,blocks,decorate:arrivalsArt,crowd,style});
const at=(x,z,yaw=Math.PI)=>({x,z,yaw});
const attendee=(p)=>clerk(p.x,p.z,'airport',Math.PI);

const corridorDesk={x:3.96,z:-7.32,w:1.14,d:.48};
// The official public 1F map shows six transverse carousel rows in one bay
// and two longitudinal side belts (labels 8A and 7B visible). No precise spacing.
const belts=[...Array.from({length:6},(_,i)=>({x:-6.75,z:.25-i*5.3,w:5.15,d:3.5,label:String(i+1)})),
 {x:-13.8,z:-6.4,w:3.1,d:10.6,label:'8A 區'},{x:-13.8,z:-22.2,w:3.1,d:10.6,label:'7B 區'}];
const meetingDesk={x:p.meet.x,z:-2.35,w:3.2,d:.88};
const facadeXs=Array.from({length:17},(_,i)=>publicBounds.minX+1+1.55*i);
const facadePanels=facadeXs.filter(x=>Math.abs(x)>=2.7);
const seats=[[-10.75,-1.42],[-10.75,1.28],[10.88,-1.42],[10.88,1.28],[-8.4,2.8],[8.4,2.8]];
export const t2MeetingPoints=Object.freeze([{id:'fixture-view',x:-11.2,z:3.5,h:'北會面點',viewText:'北會面點 · 與朋友集合'},{id:'fixture-view',x:11.2,z:3.5,h:'南會面點',viewText:'南會面點 · 與朋友集合'}].map(Object.freeze));
const lift={id:'tpe-public-level',x:10.06,z:-3.51,h:'搭電梯回 3F 下車區',target:'plaza',radius:1.25};

const solid=(id,x,z,width,depth,kind,collision=true)=>({id,x,z,width,depth,kind,collision});
export const t2ArrivalSpaces=Object.freeze({
 [tpeArrivalLounge]:t2ArrivalGallery.space,
 [tpeBaggageHall]:defineTerminalSpace({id:tpeBaggageHall,floor:'1F',bounds:baggageBounds,map:{originX:216,originY:52,width:174,height:184,reverseX:true,reverseZ:true},
  solids:belts.map(({x,z,w,d,label},n)=>({...solid('carousel-'+n,x,z,w,d,'belt'),label})),fixtures:[p.bag],
  paths:[{id:'claim-main',x:0,z:-10,toX:0,toZ:4.6}]}),
 [tpeMeetingHall]:defineTerminalSpace({id:tpeMeetingHall,floor:'1F',bounds:publicBounds,map:{originX:30,originY:52,width:168,height:184},
  solids:[solid('meeting-desk',meetingDesk.x,meetingDesk.z,meetingDesk.w,meetingDesk.d,'desk'),
   ...seats.map(([x,z],i)=>solid('wait-seat-'+i,x,z,2.42,.63,'seat')),
   ...facadePanels.map((x,i)=>solid('facade-'+i,x,4.6,1.5,.32,'glass'))],fixtures:[p.meet,lift,...t2MeetingPoints.map((v,i)=>({...v,id:'meeting-'+i,label:v.h}))]})
});

function arrivalsArt({T,g,id,sign,disc,box,own,room}){
 const c=(...args)=>box(g,...args);
 if(id===tpeArrivalLounge){return drawArrivalGallery({g,box,sign,T,own,layout:t2ArrivalGallery});
 }else if(id===tpeBaggageHall||id===t1Bag){
  // Clear centre forecourt and separate waiting space on all sides of each belt.
  for(const {x,z,w,d} of belts){
   c(0xb1b8b5,x,.009,z,w+1.97,.012,d+.82);
   const longX=w>=d,diam=Math.min(w,d),a=(Math.max(w,d)-diam)/2;
   for(const side of [-1,1])disc(g,0x4b5658,x+(longX?side*a:0),.166,z+(longX?0:side*a),diam,.31,diam);
   c(0x4b5658,x,.17,z,longX?w-diam:diam,.31,longX?diam:d-diam);
   c(0x99a09b,x,.35,z,w-1.38,.11,d-1.17);
   for(const zz of [z-1,z,z+1])c(0x6b7374,x,.416,zz,w-1.18,.032,.068);
  }
  c(0xb39a78,belts[0].x+.40,.48,.52,.56,.41,.39);
  c(0x5f534a,belts[0].x+.40,.71,.52,.21,.035,.035);
  for(const {x,z,d,label} of belts){
   c(0x284c76,x,2.48,z-d*.45,2.75,.50,.16).name='T2 · carousel number board';
   sign(g,'轉盤 '+label,x,2.48,z-d*.45+.095,2.60,'#28517c');
  }
  sign(g,id===t1Bag?'海關及接機大廳':'往公共接機大廳',0,2.48,3.55,3.55,'#28517c');
  for(const side of [-1,1])c(0x769598,side*2.72,.02,0,.085,.014,9.4);
 }else{
  // Archived public 2019 Street View: pale floors, overhead white grid and
  // geometric ceiling at the blue-strip glazing. Exact stations unmeasured.
  const ceiling=T?.Group?new T.Group():null;if(ceiling){ceiling.name='Public arrival ceiling cutaway';g.add(ceiling);}
  const overhead=(...a)=>box(ceiling??g,...a);
  // 2019-11 public 1F: low square tiles, inset rectangular lights and
  // polished pale stone. Keep the roof inside the public hall, not over road.
  if(id===tpeMeetingHall){
   for(let x=-13.6;x<13.9;x+=1.7){
    const w=Math.min(1.7,13.9-x);
    for(let z=-4.9;z<4.46;z+=1.55){
     const d=Math.min(1.55,4.46-z);
     overhead(0xe7e1d8,x+w/2,3.29,z+d/2,w-.034,.10,d-.034).name='T2 1F · square ceiling grid';
     if(Math.floor((x+13.6)/1.7)%3===1&&Math.floor((z+4.9)/1.55)%2===0)
      overhead(0xfff9ef,x+w/2,3.23,z+d/2,w*.65,.032,d*.61,true);
    }
   }
   for(let x=-13.3;x<=13.3;x+=2.45)c(0xb6b0a7,x,.016,-4.7,1.85,.021,.048);
  }
  for(const x of facadeXs){
   if(id!==tpeMeetingHall)for(const z of [-3.4,-1.66])overhead(0xf9f4e8,x,3.31,z,1.44,.09,1.63);
   overhead(0xcdc4ad,x,3.1,2.65,1.44,.12,1.1).rotation.z=x>0?.14:-.14;
   if(Math.abs(x)<2.7)continue;
   c(0xd1d9d8,x,1.16,4.60,1.49,2.30,.13);
   c(0x45699e,x,1.13,4.69,1.49,.065,.034);
   c(0x9faeaf,x-.76,1.17,4.61,.057,2.34,.17);
  }
  c(0xe1e1d5,meetingDesk.x,.39,meetingDesk.z,meetingDesk.w,.77,meetingDesk.d);
  c(0x456b82,meetingDesk.x,.73,meetingDesk.z+.43,meetingDesk.w-.08,.15,.10);
  c(0x31567f,meetingDesk.x,2.40,meetingDesk.z+.05,meetingDesk.w,.48,.12).name='T2 · arrivals meeting sign';
  for(const [x,z] of seats){
   markSeat(c(0x727d81,x,.33,z,2.42,.14,.63));
   c(0x67757a,x,.57,z-.22,2.42,.43,.09);
  }
  for(const x of [-2.56,2.56])c(0x85a0a6,x,.014,0,.08,.016,8.11);
  for(const p of t2MeetingPoints){
   // Separate meeting points on the public concourse, low original floor
   // plaques and slender wall signs. No extra collision in the public aisle.
   c(0xc5d8cc,p.x,.016,p.z,.96,.024,.96);
   sign(g,p.h,p.x,2.24,p.z-.60,2.4,'#245663',{plain:true,fontSize:76});
   c(0x829ba2,p.x,1.15,p.z-.60,.10,2.12,.11);
  }
  if(id===t1Meet){
   sign(g,'一航 1F　接機資訊',meetingDesk.x,2.46,-3.23,3.6,'#28517c');
   sign(g,'往一航室外路緣・計程車',0,2.45,3.87,4.75,'#28517c');
   return;
  }
  // TAIA transportation: 1F west door 26, opposite lane. Distances and furnishings are gameplay staging.
  c(0xbfc6c5,0,.009,5.37,27.93,.018,1.48);
  c(0x50585c,0,.01,7.19,27.93,.020,2.18);
  c(0xbec8c7,0,.009,8.92,27.93,.018,1.28);
  // Public exterior underneath the terminal: curb and square pavers
  // reference the 2019 lower exterior panorama, not its exact location.
  for(let x=-13.5;x<13.9;x+=.88){
   c(0xa4afb0,x,.028,5.37,.024,.012,1.46);
   c(0xa4afb0,x,.028,8.92,.024,.012,1.26);
  }
  c(0xa4afb0,0,.029,5.37,27.8,.012,.026);
  c(0xa4afb0,0,.029,8.92,27.8,.012,.026);
  c(0xb47771,0,.029,6.05,27.8,.015,.075);
  for(let x=-1.28;x<=1.3;x+=.51)c(0xeeece1,x,.028,7.19,.23,.015,2.10);
  for(const x of [-8.5,-5,5.8,9.6])c(0xd8b75c,x,.029,8.12,2.3,.018,.060);
  for(const x of [-2.75,2.75])disc(g,0x8c9a9b,x,.19,6.13,.12,.38,.12);
  if(T&&own)buildCurbSedan({T,g,box,disc,own,x:t2ArrivalTaxi.x,y:0,z:10.18,paint:0xe8bc49,taxi:true,scale:.83});
  sign(g,'計程車  TAXI',t2ArrivalTaxi.x,1.77,9.17,2.48,'#465141');
  sign(g,'公共接機大廳  ARRIVALS',0,2.45,3.87,4.75,'#28517c');
  sign(g,'26 號門　往計程車',0,2.24,4.48,3.75,'#28517c');
  sign(g,'接機資訊',meetingDesk.x,2.46,-3.23,2.98,'#28517c');
  sign(g,'3F 出境下車區',lift.x,1.77,-3.76,2.38,'#28517c');
  if(ceiling)return checkinRoofView(ceiling);
 }
}
const t2Rooms=Object.freeze({
 [tpeArrivalLounge]:Object.freeze({...flow('二航 2F 入境走廊','T2 / ARRIVALS','下機後沿長廊前往中央',corridorBounds,t2ArrivalGallery.spawn,[p.admit],
  t2ArrivalSpaces[tpeArrivalLounge].blocks,
  [attendee(p.admit),walk(-2.36,1.4,-2.36,-8.34,2),walk(t2ArrivalGallery.wing.cx,-20,t2ArrivalGallery.wing.cx,20,2),walk(-t2ArrivalGallery.wing.cx,20,-t2ArrivalGallery.wing.cx,-20,2)]),bareFloor:true,terminalSpace:t2ArrivalGallery.space,belts:t2ArrivalGallery.belts}),
 [tpeBaggageHall]:flow('二航 1F 行李提領','T2 / BAGGAGE CLAIM','入境管制區・行李轉盤',baggageBounds,at(0,-3.76,0),[p.bag],
  t2ArrivalSpaces[tpeBaggageHall].blocks,
  [walk(1.76,-3.5,1.76,3.26,2),wait(3.54,-1.1,1.6,1),wait(-3.57,1.91,2.6,1),wait(8.6,.25,-1.7,2)]),
 [tpeMeetingHall]:flow('二航 1F 公共接機大廳','T2 / MEETING HALL','管制區外・接機資訊',publicBounds,at(0,-3.65,0),[p.meet,lift,...t2MeetingPoints],
  t2ArrivalSpaces[tpeMeetingHall].blocks,
  [attendee(p.meet),wait(-9.11,-.09,.1,2),wait(9.20,1.66,2.8,1),walk(-8.1,2.35,8.2,2.35,2),walk(-1.8,-3.39,-1.8,2.67,1)]),
});

function t1ArrivalsArt({g,box,disc,sign,id,T,own}){
 if(id===t1Arrival)return drawArrivalGallery({g,box,sign,T,own,layout:t1ArrivalGallery});
 const s=t1ArrivalSpaces[id],c=(...args)=>box(g,...args);
 for(const {x,z,width:w,depth:d,kind,label} of s.solids){
  switch(kind){
   case 'floor':
    c(0xe1dfd5,x,0,z,w,.045,d);
    for(let shift=-d/2+.4;shift<d/2;shift+=2.05)c(0xc4ccc7,x,.025,z+shift,w-.06,.004,.031);
    for(let shift=-d/2+1.9;shift<d/2-1.2;shift+=4.8){
     c(0xd6dedf,x,3.5,z+shift,w,.19,.34);
     c(0xfff6e6,x,3.38,z+shift,w*.78,.06,.19,true);
    }
    break;
   case 'wall':
    c(0xe1e5db,x,1.68,z,w,3.36,d);c(0x9daaa9,x,.18,z,w+.03,.36,d+.03);
    break;
   case 'column':
    c(0x97a5aa,x,1.69,z,w,3.38,d);
    break;
   case 'belt': {
    c(0xbbc4bd,x,.035,z,w,d*.003,d);
    const diameter=Math.min(w*.32,d*.62),a=(w-diameter)/2;
    for(const side of [-1,1])disc(g,0x474e50,x+side*a,.23,z,diameter,.43,d);
    c(0x474e50,x,.23,z,w-diameter,.43,d);
    c(0x9aa7a6,x,.48,z,w-1.32,.13,d-1.45);
    for(let n=0;n<6;n++)c(0x384850,x-w*.29+n*w*.116,.475,z+d*.43,.042,.042,d*.13);
    sign(g,'轉盤 '+label,x,2.43,z,w-.7,'#28517c');
    break;
   }
   case 'queue':
    c(0x829896,x,.75,z,w,.085,d);
    for(const side of [-1,1])disc(g,0x727e86,x+w*.48*side,.41,z,.12,.82,.12);
    break;
   case 'desk':
    c(0x9ba8a8,x,.47,z,w,.94,d);c(0xe1ded1,x,.97,z,w+.04,.09,d+.04);
    c(0x365b78,x,.67,z+d*.49,w*.9,.17,.07);break;
   case 'seat':
    for(let i=-1;i<=1;i++){
     markSeat(c(0x647a87,x+i*w/3,.34,z,w/3-.04,.13,d));
     c(0x516a79,x+i*w/3,.58,z-d*.36,w/3-.04,.42,.1);
    }
    break;
   case 'facade':
    c(0xbfcad0,x,1.46,z,w,2.92,d);c(0x456b92,x,1.24,z+.05,w,.07,d+.025);
    c(0x8e9d9f,x-w/2,1.47,z,.09,2.94,.25);
    break;
  }
 }
 for(const f of s.fixtures){
  if(f.id.startsWith('carousel-')||f.id==='bag')continue;
  sign(g,f.label,f.x,2.45,f.z,4.0,'#28517c');
 }
}
const t1Room=(id,title,tag,subtitle,spawn,points,crowd)=>Object.freeze({
 template:'terminal',title,tag,subtitle,spawn,points,crowd,style,decorate:t1ArrivalsArt,
 bounds:t1ArrivalSpaces[id].bounds,blocks:t1ArrivalSpaces[id].blocks,terminalSpace:t1ArrivalSpaces[id],bareFloor:true
});
export const taoyuanArrivalRooms=Object.freeze({
 ...t2Rooms,
 [t1Arrival]:t1Room(t1Arrival,'一航 2F 入境走廊','T1 / ARRIVALS','下機後沿長廊・中央位置待確認',t1ArrivalGallery.spawn,[p.admit],
  [attendee(p.admit),walk(-2.6,.9,-2.6,-8.84,2),walk(t1ArrivalGallery.wing.cx,-18,t1ArrivalGallery.wing.cx,18,1),walk(-t1ArrivalGallery.wing.cx,18,-t1ArrivalGallery.wing.cx,-18,2)]),
 [t1Bag]:t1Room(t1Bag,'一航 1F 行李提領','T1 / BAGGAGE CLAIM','轉盤分組示意・往海關及接機大廳',at(0,-3.76,0),[p.bag],
  [walk(-1.5,-28,-1.5,2.2,2),wait(-3.35,-7.4,1.6,1),wait(-3.48,.92,2.6,1),wait(-3.57,-19.52,-1.7,2)]),
 [t1Meet]:t1Room(t1Meet,'一航 1F 接機大廳','T1 / MEETING HALL','管制區外・接機資訊',at(0,-3.65,0),[p.meet],
  [attendee(p.meet),wait(-9.11,-.09,.1,2),wait(9.20,.4,2.8,1),walk(-10.7,3.05,10.7,3.05,2)])
});
