import {defineTerminalSpace} from '../engine/terminal-space.js';
import {markSeat} from '../engine/seat-interaction.js';
import {walk,wait} from '../engine/crowd-model.js';
import {publicInfoPoints,drawPublicInfoBoard} from '../engine/public-terminal-fixtures.js';
import {checkinRoofView} from '../engine/checkin-roof.js';

export const t1PublicB1='tpe-t1-public-b1',t1PublicB2='tpe-t1-public-b2',t1Public4F='tpe-t1-public-4f';
const boxData=(id,x,z,width,depth,kind='wall')=>({id,x,z,width,depth,kind});
const roomBounds=(minX,maxX,minZ,maxZ)=>({minX,maxX,minZ,maxZ});
const mapByFloor={B1:{originX:18,originY:56,width:450,height:279},B2:{originX:112,originY:16,width:262,height:360},'4F':{originX:182,originY:16,width:123,height:360}};
const floor=(...args)=>({...boxData(...args,'floor'),collision:false});
const plan=(id,floorName,bounds,floors,solids,fixtures)=>({
 space:defineTerminalSpace({id,floor:floorName,bounds,solids:[...floors,...solids],fixtures,map:mapByFloor[floorName]})
});
export const t1PublicAnchors=Object.freeze({
 [t1PublicB1]:Object.freeze({from1f:{x:0,z:12},fromB2:{x:23,z:-12}}),
 [t1PublicB2]:Object.freeze({fromB1:{x:0,z:13},fromA12:{x:8,z:-10}}),
 [t1Public4F]:Object.freeze({from1f:{x:0,z:12}})
});

const levels={
 [t1PublicB1]:plan(t1PublicB1,'B1',roomBounds(-29,29,-19,17),[
  floor('west-strip',-22,0,14,34),floor('east-strip',22,-1,14,36),floor('connective-hall',0,13,32,8)
 ],[
  boxData('west-exterior',-28.72,0,.42,34),boxData('east-exterior',28.72,-1,.42,36),
  boxData('west-end',-22,-16.77,13.5,.44),boxData('east-end',22,-18.77,13.5,.44),
  boxData('west-inner',-15.15,-4,1,26),boxData('east-inner',15.15,-5,1,28),
  boxData('inaccessible-centre',0,-5,29.3,28,'void'),
  boxData('end-edge',0,16.78,57.6,.44),
  boxData('west-seat-1',-26.5,.1,2.85,.66,'seat'),boxData('west-seat-2',-26.5,6.1,2.85,.66,'seat'),
  boxData('east-seat-1',26.5,1.3,2.85,.66,'seat'),boxData('east-seat-2',26.5,6.1,2.85,.66,'seat'),
  boxData('public-info-west',-26.5,-3.9,1.05,.52,'public-info'),
  boxData('bus-counter',-25.6,-9.7,4.2,1.2,'counter'),
  boxData('concourse-counter',25.6,-3.8,4.2,1.2,'counter'), boxData('b1-public-travel',26,11.2,1.22,.55,'public-info')
 ],[
  {id:'b1-bus',x:-25.6,z:-8,label:'客運候車',info:'地下公共候車休息區。遊戲中的指示與現場位置可能不同。'}, {id:'b1-food',x:25.6,z:-2,label:'公共服務',info:'公共服務資訊櫃台，可在附近候車座椅休息。'},
  {id:'b1-directory',x:-26.5,z:-2.9,label:'公共區導覽',info:'1F 報到、B2 機捷可由遊戲內的樓層入口前往。'},
  {id:'b1-travel',x:26,z:12.15,label:'轉乘小知識',info:'搭車前先確認目的地與候車位置，把票卡準備好。附近座位可休息。'},
  {id:'b1-to-1f',x:0,z:12,label:'往 1F'}, {id:'b1-to-b2',x:23,z:-12,label:'往 B2 機捷'}
 ]),
 [t1PublicB2]:plan(t1PublicB2,'B2',roomBounds(-10,14,-17,16),[
  floor('lower',-.8,6,18.4,20),floor('stem',5,-4,6,10),floor('upper',7.7,-13,12.6,8)
 ],[
  boxData('left-step-upper',-4.3,-13,11.4,8,'void'),
  boxData('left-step-stem',-4,-6.5,12,5,'void'),
  boxData('right-step',11,-6.5,6,5,'void'),
  boxData('east-unbuilt',11.2,6,5.6,20,'void'),
  boxData('platform-end',7.7,-16.77,12.6,.44),boxData('north-east',13.77,-13,.44,8),
  boxData('lower-west',-9.77,6,.44,20),boxData('lower-end',-.8,15.77,18.4,.44),
  boxData('foyer-seat',-6.9,3.25,2.9,.68,'seat'),boxData('station-cabinet',6.65,4.4,1.6,.75,'counter'),boxData('b2-info-board',-7.7,8.4,1.2,.55,'public-info'), boxData('b2-ticket-display',-7.6,-1.45,1.24,.56,'public-info')
 ],[
  {id:'b2-info',x:-7.7,z:9.45,label:'公共轉乘資訊',info:'A12 與 B1 樓層為遊戲中連通的公共區域。'},
  {id:'b2-ticket',x:-7.6,z:-.43,label:'票卡展示',info:'旅客可以預先準備交通票卡。在遊戲中，A12 站提供一航、二航轉乘。'},
  {id:'b2-to-b1',x:0,z:13,label:'往 B1'}, {id:'b2-to-a12',x:8,z:-10,label:'A12 第一航廈站'}
 ]),
 [t1Public4F]:plan(t1Public4F,'4F',roomBounds(-7,7,-21,20),[
  floor('spine',0,-.5,10,41),floor('side-niche-east',5.8,-8.5,2.4,8),floor('side-niche-west',-5.8,3.5,2.4,7)
 ],[
  boxData('outside-east-north',6,-16.75,2,8.5,'void'),boxData('outside-east-south',6,7.75,2,24.5,'void'),
  boxData('outside-west-north',-6,-10.5,2,21,'void'),boxData('outside-west-south',-6,13.5,2,13,'void'),
  boxData('north-glass',0,-20.77,10,.44),boxData('south-glass',0,19.77,10,.44),
  boxData('east-seat',4.95,-9.7,2.7,.75,'seat'),boxData('west-seat',-4.95,4.85,2.7,.75,'seat'),
  boxData('rest-counter',-3.85,-13,1.9,1.25,'counter'),boxData('4f-info-board',3.7,8.6,1.25,.52,'public-info'),boxData('4f-south-seat',-3.5,15.9,2.7,.66,'seat'),boxData('4f-travel-display',4.3,-6.6,1.25,.55,'public-info')
 ],[
  {id:'4f-display',x:4.3,z:-5.55,label:'旅行展示',info:'小小的旅行展示區，讓旅客在上層通道稍作停留。'},
  {id:'4f-access',x:0,z:12,label:'往 1F'}, {id:'4f-rest',x:-3.7,z:-11.7,label:'公共休息區',info:'上層公共走廊，座椅可坐下休息。'}, {id:'4f-guide',x:3.7,z:9.6,label:'樓層導覽',info:'本樓層為狹長的遊戲公共空間，搭乘樓層入口可返回 1F。'}
 ])
};
export const taoyuanT1PublicSpaces=Object.freeze(Object.fromEntries(Object.entries(levels).map(([id,level])=>[id,level.space])));
const style=Object.freeze({floor:0xcdd4d2,sky:0xb4cad6,roof:false,rearWall:false,clearHeight:4.7});
function decorate({id,g,box,sign,T}){
 const level=levels[id],c=(...a)=>box(g,...a), upstairs=id===t1Public4F;
 const high=new T.Group();high.name='Public floor upper wall and ceiling cutaway';g.add(high);
 const upper=(...a)=>box(high,...a);
 for(const [i,p] of level.space.solids.filter(row=>row.kind==='floor').entries()){
  c(0xc3cfcd,p.x,.018,p.z,p.width,.035,p.depth);
  const start=p.z-p.depth/2+.4,end=p.z+p.depth/2;
  for(let z=start;z<end;z+=2.65)c(0xb6c0bf,p.x,.038,z,p.width-.1,.006,.032);
  // Provisional first-person finish, covering the authored public footprint.
  // Do not infer terminal-specific ceiling design where no street image exists.
  upper(upstairs?0xd8e2e2:0xe1e4de,p.x,4.25+i*.034,p.z,p.width,.14,p.depth);
  // Overhead frames are spaced along the same floor strips.
  for(let z=start+2;z<end-1;z+=6){
   upper(upstairs?0x8d9fa7:0xaab7b7,p.x,4.04,z,p.width,.16,.32);
   upper(0xfff4db,p.x,3.94,z,p.width*.53,.052,.24,true);
  }
 }
 for(const p of level.space.solids){
  const {x,z,width:w,depth:d,kind}=p;
  if(kind==='void'||kind==='floor')continue;
  if(kind==='public-info'){drawPublicInfoBoard(c,p);}
  else if(kind==='seat'){
   markSeat(c(0x5b7882,x,.39,z,w,.17,d));
   c(0x41616c,x,.67,z-d*.34,w,.55,.14);
   for(const sx of [-.36,.36]) c(0x30484e,x+sx*w,.17,z,.14,.34,d*.8);
  }else if(kind==='counter'){
   c(0x7f999a,x,.57,z,w,1.15,d); c(0xe4dfce,x,1.17,z,w,.095,d);
   c(0x566d7c,x,1.24,z,.5,.065,.39);
  }else{
   c(upstairs?0xb2c5cc:0xd0d6d3,x,.32,z,w,.64,d);
   upper(upstairs?0xb2c5cc:0xd0d6d3,x,2.32,z,w,3.36,d);
   c(0x7d959b,x,.15,z,w+.04,.3,d+.04);
  }
 }
 for(const p of level.space.fixtures) if(!p.id.includes('-to-')&&p.id!=='4f-access')sign(g,p.label,p.x,2.28,p.z,Math.min(4.1,p.label.length*.5+1),'#25465a');
 return checkinRoofView(high);
}
const room=(id,title,tag,subtitle,spawn,crowd)=>Object.freeze({
 template:'terminal',title,tag,subtitle,spawn,crowd,points:publicInfoPoints(levels[id].space),style,decorate,bareFloor:true,
 bounds:levels[id].space.bounds,blocks:levels[id].space.blocks,fixtures:[],terminalSpace:levels[id].space
});
export const taoyuanT1PublicRooms=Object.freeze({
 [t1PublicB1]:room(t1PublicB1,'一航 B1 地下公共區','T1 / B1','客運候車・地下服務設施',{x:0,z:12,yaw:Math.PI/2},[walk(-20,-12,-20,12,1),walk(21,10,21,-12,2),wait(-24,3,.2,3)]),
 [t1PublicB2]:room(t1PublicB2,'一航 B2 機捷連通區','T1 / B2','A12 第一航廈站連通通道',{x:0,z:13,yaw:Math.PI},[walk(5,10,5,-10,0),wait(2,8,.25,2)]),
 [t1Public4F]:room(t1Public4F,'一航 4F 公共走廊','T1 / 4F','上層通道・公共休息',{x:0,z:12,yaw:Math.PI},[walk(1.4,12,1.4,-16,1),wait(-2.7,-12,.55,2)])
});
