import {longWing,wingEnd,transferEnd} from './taoyuan-long-wings.js';
import {tpeA12,tpeA13} from './taoyuan-transport.js';
import {t1Curb,t1CurbBounds} from './taoyuan-t1-curb.js';
import {t1PublicB1,t1PublicB2,t1Public4F} from './taoyuan-t1-public-levels.js';
import {t1ControlSpace} from './taoyuan-t1-control-space.js';
import {t1Control} from './tpe-t1-journey.js';
import {tpeCheckpoint} from './taoyuan-checkpoint.js';
import {tpeCheckpointDoors,tpeCheckpointEntries} from './taoyuan-checkpoint-layout.js';
import {centralBounds,centralWingDoors,centralForestReturn} from './taoyuan-central-layout.js';
import {dPierLayout} from './taoyuan-d-pier.js';
import {t2CorridorEdges} from './taoyuan-corridor-layout.js';
import {t1Hall} from './taoyuan-t1-hall.js';
import {tpePublicDining,tpeNorthDeck,tpeSouthDeck,t2PublicB1,t2PublicB2} from './taoyuan-public-upper.js';
import {t2PublicEscalator} from './taoyuan-public-vertical.js';
import {tpeHallLayout,tpeHallSecurityDoors} from '../tpe-hall-layout.js';
import {t1Arrival,t1Bag,t1Meet,tpeArrivalLounge,tpeBaggageHall,tpeMeetingHall} from './taoyuan-journey.js';
import {door} from '../engine/passages.js';
import {northDoor} from '../north-layout.js';
import {curb} from '../curb-layout.js';
// Public upper-floor access points are gameplay approximations, not the real lift locations.
const up=(source,to,edge,dir,axis,center,fromFloor,toFloor,label)=>Object.freeze({
 ...door(source,to,edge,dir,axis,center,'lift'),fromFloor,toFloor,label
});
// Pair each escalator with its return using the floor transition.
const boarding=()=>t1Hall.boardingX.map((x,i)=>Object.freeze({
 ...up('t1hall',t1Control,t1Hall.boardingZ,-1,'z',x,'1F','3F','3F 出境安檢'),
 pair:'t1-boarding-'+i,escalator:true,width:.78
}));
const publicEscalator=(source,to,fromFloor,toFloor)=>{
 const p=fromFloor==='3F'?t2PublicEscalator.lower:t2PublicEscalator.upper;
 return Object.freeze({...up(source,to,p.z,-1,'z',p.x,fromFloor,toFloor,toFloor+' '+(toFloor==='4F'?'公共餐飲':'報到大廳')),
  pair:t2PublicEscalator.pair,interior:true,escalator:true,width:t2PublicEscalator.halfWidth});
};
const interior=(s,t,edge,dir,center,from,to,label)=>Object.freeze({...up(s,t,edge,dir,'z',center,from,to,label),interior:true});
const securityDoors=(back=false)=>(back?tpeCheckpointEntries:tpeHallSecurityDoors).map((d,i)=>Object.freeze({
 ...door(back?tpeCheckpoint:'t2hall',back?'t2hall':tpeCheckpoint,d.z,back?1:-1,'z',d.x),
 width:d.width,pair:d.pair,label:(back?'返回報到大廳':'出境安檢')+' · '+(i?'右':'左')
}));
const wingLink=(id,back=false)=>{
 const p=centralWingDoors[id];
 const edge=id==='dPier'?dPierLayout.bounds.maxZ-.16:t2CorridorEdges.gateWalk.front;
 return Object.freeze({...door(back?id:'atrium',back?'atrium':id,back?edge:p.edge,back?p.wingDir:p.dir,back?p.wingAxis:p.axis,back?p.wingCenter:p.center),label:back?'中央免稅中庭':p.label,pair:'t2-central-'+id,width:p.width});
};
 // Authored game routes; not real airport navigation data.
const transfer=id=>Object.freeze({...door(id,longWing[id].transfer,wingEnd(id,transferEnd(id)),transferEnd(id),'x',.25),pair:id==='dPier'||id==='t1a'?'game-wing-da':'game-wing-cb',label:(id==='dPier'?'一航 A 區':id==='gateWalk'?'一航 B 區':id==='t1a'?'二航 D 區':'二航 C 區')+'・航廈連通'});
const t1WingDoor=id=>{const p=longWing[id].sideDoor;return Object.freeze({...door(id,t1Control,p.z,p.dir,'z',p.x),width:1.3});};
export const taoyuanDoors=Object.freeze({
 plaza:[door('plaza',tpeA13,-10.04,-1),door('plaza','t2hall',curb.facadeZ,-1,'z',curb.doorX)],
 t2hall:[door('t2hall','plaza',curb.hallDoorZ,1,'z',curb.doorX),...securityDoors(),door('t2hall',tpeA13,-tpeHallLayout.sideDoorX,-1),up('t2hall',tpePublicDining,curb.hallDoorZ,1,'z',-11.4,'3F','4F','4F 公共餐飲'),publicEscalator('t2hall',tpePublicDining,'3F','4F')],
 [tpeCheckpoint]:[...securityDoors(true),door(tpeCheckpoint,'atrium',tpeCheckpointDoors.exit,-1,'z',tpeCheckpointDoors.center)],
 atrium:[door('atrium',tpeCheckpoint,8.04,1,'z',.25),wingLink('dPier'),wingLink('gateWalk'),door('atrium','garden',centralBounds.maxZ-.16,1,'z',25.95)],
 [tpeA12]:[door(tpeA12,t1PublicB2,-10.04,-1)],
 [tpeA13]:[door(tpeA13,'t2hall',10.04,1),door(tpeA13,'plaza',5.19,1,'z',-3.85),door(tpeA13,t2PublicB2,-10.04,-1)],
 t1hall:[up('t1hall',t1PublicB1,-t1Hall.sideDoorX,-1,'x',.25,'1F','B1','B1 公共區'),
 ...boarding(),door('t1hall',t1Curb,t1Hall.aDoorZ,1,'z',t1Hall.streetDoorX),
 up('t1hall',t1Public4F,t1Hall.sideDoorX,1,'x',8.05,'1F','4F','4F 公共走廊')],
 [t1PublicB1]:[interior(t1PublicB1,'t1hall',14,1,0,'B1','1F','1F 報到大廳'),interior(t1PublicB1,t1PublicB2,-14,-1,23,'B1','B2','B2 機捷')],
 [t1PublicB2]:[interior(t1PublicB2,t1PublicB1,14,1,0,'B2','B1','B1 公共區'),Object.freeze({...door(t1PublicB2,tpeA12,-12,-1,'z',8),interior:true})],
 [t1Public4F]:[interior(t1Public4F,'t1hall',14,1,0,'4F','1F','1F 報到大廳')],
 [t1Curb]:[Object.freeze({...door(t1Curb,'t1hall',t1CurbBounds.minZ+.16,-1,'z',0),authoredFrame:true})] ,
 [t1Control]:t1ControlSpace.portals,
 t1a:[t1WingDoor('t1a'),transfer('t1a')],
 t1gates:[t1WingDoor('t1gates'),transfer('t1gates')],
 terminal:[], // legacy alias, never a separate scene
 gateWalk:[wingLink('gateWalk',true),door('gateWalk','garden',longWing.gateWalk.sideDoor.z,1,'z',longWing.gateWalk.sideDoor.x),transfer('gateWalk')],
 dPier:[wingLink('dPier',true),door('dPier','north',wingEnd('dPier',1),1),transfer('dPier')],
 north:[door('north','dPier',northDoor,-1)],
 [t1Arrival]:[Object.freeze({...door(t1Arrival,t1Bag,-10.43,-1,'z',0,'stairs',{x:0,z:-3.76,yaw:0}),interior:true})],
 [t1Bag]:[door(t1Bag,t1Meet,5.03,1,'z',0,'door',{x:0,z:-3.65,yaw:0})],
 [t1Meet]:[door(t1Meet,t1Curb,5.03,1,'z',0,'door',{x:0,z:-3.65,yaw:0})],
 [tpeArrivalLounge]:[Object.freeze({...door(tpeArrivalLounge,tpeBaggageHall,-10.43,-1,'z',0,'stairs',{x:0,z:-3.76,yaw:0}),interior:true})],
 [tpeBaggageHall]:[door(tpeBaggageHall,tpeMeetingHall,5.03,1,'z',0,'door',{x:0,z:-3.65,yaw:0})],
 [tpeMeetingHall]:[up(tpeMeetingHall,t2PublicB1,-13.84,-1,'x',2.19,'1F','B1','B1 公共通道')],
 [t2PublicB1]:[up(t2PublicB1,tpeMeetingHall,-17.84,-1,'z',0,'B1','1F','1F 公共接機大廳'),up(t2PublicB1,t2PublicB2,17.84,1,'z',0,'B1','B2','B2 餐飲及機捷')],
 [t2PublicB2]:[up(t2PublicB2,t2PublicB1,11.84,1,'z',0,'B2','B1','B1 公共通道'),door(t2PublicB2,tpeA13,-11.84,-1,'z',0)],

 garden:[door('garden','atrium',-10.04,-1),door('garden','gateWalk',10.04,1)],
 [tpePublicDining]:[
  up(tpePublicDining,'t2hall',5.84,1,'z',0,'4F','3F','3F 報到大廳'),
  publicEscalator(tpePublicDining,'t2hall','4F','3F'),
  up(tpePublicDining,tpeNorthDeck,-12.84,-1,'x',.25,'4F','5F','北側觀景台'),
  up(tpePublicDining,tpeSouthDeck,12.84,1,'x',.25,'4F','5F','南側觀景台')
 ],
 [tpeNorthDeck]:[up(tpeNorthDeck,tpePublicDining,5.84,1,'z',0,'5F','4F','4F 公共餐飲')],
 [tpeSouthDeck]:[up(tpeSouthDeck,tpePublicDining,5.84,1,'z',0,'5F','4F','4F 公共餐飲')],
 forest:[door('forest','atrium',3.45,1,'z',-5.46,'arch',centralForestReturn)]
});
export const taoyuanClassicB=taoyuanDoors.t1gates;
