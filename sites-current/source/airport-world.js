import {t2UpperMapLayout} from './airports/taoyuan-public-stack.js';
import {bBounds} from './b-concourse.js';
import {markStaticFloor} from './engine/static-floor-batch.js';
import {tpeA12,tpeA13,tpeMrtBounds} from './airports/taoyuan-transport.js';
import {tpeMrtRooms} from './airports/taoyuan-mrt-art.js';
import {t1PublicB1,t1PublicB2,t1Public4F} from './airports/taoyuan-t1-public-levels.js';
import {t1Curb} from './airports/taoyuan-t1-curb.js';
import {markSeat} from './engine/seat-interaction.js';
import {t1ControlBounds} from './airports/taoyuan-t1-control.js';
import {t1Control} from './airports/tpe-t1-journey.js';
import {tpeCheckpoint,tpeCheckpointBounds} from './airports/taoyuan-checkpoint.js';
import {tpeTerminalTransferPoints} from './airports/taoyuan-terminal-ride.js';
import {dPierLayout} from './airports/taoyuan-d-pier.js';
import {tpePublicDining,tpeNorthDeck,tpeSouthDeck,t2PublicB2} from './airports/taoyuan-public-upper.js';
import {dressT1Hall,t1Hall} from './airports/taoyuan-t1-hall.js';
import {tpeHallLayout} from './tpe-hall-layout.js';
import {tpeHallInfo} from './tpe-hall-layout.js';
import {dressCheckinStreet} from './airports/taoyuan-checkin-street.js';
import {centralBounds,centralRetailPoints,canonicalTpeZone} from './airports/taoyuan-central-layout.js';
import { atriumRidePoint } from './atrium.js';
// Fictional, compressed player route. References explain real places, not
// travel directions. No area depends on access to a real restricted place.
const defs={
 plaza:['二航 3F 下車區','T2 / DEPARTURES CURB','沿雨棚下的藍線進出境報到大廳，或往左走去轉乘','出境車道・玻璃入口',['t2hall',tpeA13]],
 t2hall:['二航報到大廳','T2 / CHECK-IN','到報到櫃台領遊戲登機證，再往上方出境安檢大廳','報到櫃台・出境入口',['plaza',tpeA13,tpeCheckpoint,tpePublicDining]],
 [tpeCheckpoint]:['二航出境安檢大廳','T2 / DEPARTURE CONTROL','先完成遊戲安檢，再往證照查驗','出境安檢與證照查驗',['t2hall','atrium']],
 atrium:['二航中央免稅中庭','T2 / CENTRAL ATRIUM','左往 D 區、右往 C 區，中央可直接逛免稅店或搭手扶梯','挑高中庭・免稅街',[tpeCheckpoint,'dPier','gateWalk','garden','atriumDeck']],
 atriumDeck:['二航 4F 中庭','T2 / ATRIUM DECK','沿著玻璃欄杆看中庭，到左側搭下行電扶梯回 3F','4F 上層走道・觀景欄杆',['atrium']],
 [tpeA12]:[tpeMrtRooms[tpeA12].title,tpeMrtRooms[tpeA12].tag,tpeMrtRooms[tpeA12].subtitle,'機捷月台',[t1PublicB2]],
 [tpeA13]:[tpeMrtRooms[tpeA13].title,tpeMrtRooms[tpeA13].tag,tpeMrtRooms[tpeA13].subtitle,'機捷月台',['t2hall','plaza',t2PublicB2]],
 t1hall:['一航 1F 報到大廳','T1 / 1F CHECK-IN','在一樓領登機證，再搭登機手扶梯上三樓安檢','第一航廈・1F 報到大廳',[t1PublicB1,t1Control,t1Curb,t1Public4F]],
 [t1Control]:['一航 3F 出境安檢','T1 / 3F DEPARTURE CONTROL','先做遊戲安檢，再到證照查驗；之後前往 A／B 區','一航・出境安檢',['t1hall','t1gates','t1a']],
 t1a:['一航 A 區候機廊','T1 / CONCOURSE A','走過藍燈廊道，從樓梯下到 A1–A3 候機室','A1–A3 候機室',[t1Control,'dPier']],
 t1gates:['一航 B 區候機廊','T1 / GATES B','繞著玻璃窗走，在候機座椅休息','候機座位・觀景窗',[t1Control,'gateWalk']],
 garden:['二航 4F 空中花園','T2 / SKY GARDEN','沿植栽繞一圈，可從另一側回到 3F 候機區','4F 花園座位',['atrium','gateWalk']],
 [tpePublicDining]:['二航 4F 公共餐飲區','T2 / PUBLIC DINING','手扶梯及電梯往 3F，搭電梯去南北觀景台','4F 餐飲區',['t2hall',tpeNorthDeck,tpeSouthDeck]],
 [tpeNorthDeck]:['二航 5F 北側觀景台','T2 / NORTH DECK','可以遠望海岸與風機','5F 北側戶外露台',[tpePublicDining]],
 [tpeSouthDeck]:['二航 5F 南側觀景台','T2 / SOUTH DECK','可以看遠端機坪','5F 南側戶外露台',[tpePublicDining]],
 dPier:['二航 D 區候機廊','T2 / GATES D','看窗景、在木石色候機角休息，或繼續往北廊廳','候機座位・往北廊廳',['atrium','north','t1a']],
 north:['三航北廊廳','T3 / NORTH CONCOURSE','沿雙向電動步道走訪 D11–D18，可以從原路回到二航','D11–D18・雙向電動步道',['dPier']]
};
export const airportWorld=Object.fromEntries(Object.entries(defs).map(([id,[title,tag,objective,subtitle,links]])=>[id,{title,tag,objective,subtitle,links}]));
export const extraBounds=Object.fromEntries(Object.keys(defs).map(id=>[id,{minX:-10.2,maxX:10.2,minZ:-5.35,maxZ:5.35}]));
extraBounds[tpeA12]=extraBounds[tpeA13]=tpeMrtBounds;
extraBounds.t2hall=tpeHallLayout.bounds;
extraBounds[tpeCheckpoint]=tpeCheckpointBounds;
extraBounds.t1hall=t1Hall.bounds;
extraBounds[t1Control]=t1ControlBounds;
extraBounds.dPier=dPierLayout.bounds;
extraBounds.t1gates=bBounds;
extraBounds.atrium=centralBounds;
extraBounds.atriumDeck=t2UpperMapLayout.deck.bounds;
extraBounds.garden=t2UpperMapLayout.garden.bounds;
export const extraArrival=Object.freeze({x:0,z:3.0});
const nameOf=id=>airportWorld[id]?.title||({terminal:'二航免稅街',gateWalk:'二航 C 區候機走廊'}[id]||id);
export const linksFor=(id,previous=false)=>id==='terminal'?[]:id==='gateWalk'?['atrium','garden','t1gates']:airportWorld[id]?.links||[];
export function poiFor(id,previous=false){
 if(id==='atrium')return [
  {x:.25,z:7.59,h:'往出境安檢大廳',id:'travel',target:tpeCheckpoint},
  ...centralRetailPoints,
  {...atriumRidePoint.atrium,h:'搭上行電扶梯往 4F',id:'escalator',target:'atriumDeck'}
 ];
 if(id==='atriumDeck')return [{...atriumRidePoint.atriumDeck,h:'搭下行電扶梯回 3F',id:'escalator',target:'atrium'}];
 const exits=linksFor(id,previous).map((target,i)=>({x:[-7.4,0,7.4][i],z:-2.3,h:'往'+nameOf(target),id:'travel',target}));
 const landmark=({plaza:['service','看看接駁資訊'],t2hall:['stamp','領旅客紀念章'],t1hall:['board','看出境資訊牌'],t1gates:['lounge','坐下休息'],garden:['lounge','到花園座位休息'],observation:['look','走到觀景窗前'],dPier:['lounge','在候機椅休息'],north:['future','查看主體航廈預告']})[id];
 if(landmark)exits.push({x:0,z:.0,id:landmark[0],h:landmark[1]});
 return [...exits,...(id==='t2hall'?[tpeHallInfo.point]:[]),...(tpeTerminalTransferPoints[id]??[])];
}
export function buildAirportZone(id,{g,scene,T,box,sphere,disc,cone,sign,person,legacyArt=true,previousArt=false,refined=false,fullArt=false,streetRefresh=false,c5Gray=false}){
 if(id==='t1hall')return dressT1Hall({T,g,scene,box,disc,sign});
 if(id==='t2hall'){
  scene.background=new T.Color(0xb9ced7);scene.fog=null;
  return dressCheckinStreet({T,g,box,disc,sign,gray:c5Gray});
 }
 const row=airportWorld[id];const palette={
  plaza:[0xc7d0d3,0x3a626e,0x9caeb2],t2hall:[0xc0d5df,0x33526f,0x657f9a],
  t1hall:[0xddd8c6,0x526a75,0xa49687],t1gates:[0xc1c8bd,0x426270,0x7b9b84],garden:[0xb9c3a0,0x416a59,0x89a66b],
  observation:[0x9cb8c6,0x4383a0,0x83b9ce],dPier:[0xb4c2bf,0x3f5c62,0x7d8f86],north:[0xd9e4e5,0x53879b,0x88afc1]
 };
 const [floor,bg,trim]=palette[id],openDeck=id==='observation'&&!previousArt;scene.background=new T.Color(bg);scene.fog=null;
 box(g,0x526771,0,-.39,0,22,.66,12);
 for(let x=-10;x<=10;x+=2)for(let z=-5;z<=5;z+=2){
  const c=new T.Color(floor).multiplyScalar(((x+z)%4===1)?1:.92);
  markStaticFloor(box(g,c.getHex(),x,-.047,z,1.982,.094,1.981));
 }
 // Waterfall glass and wayfinding frame.
 if(!openDeck)for(let i=0;i<=10;i++){
  const x=-10+i*2;
  box(g,trim,x,1.59,-5.58,.16,3.18,.18);
  if(i<10&&legacyArt)box(g,id==='plaza'?0x83aab8:0x7db2c1,x+1,1.65,-5.69,1.88,3.15,.12);
 }
 if(!openDeck)box(g,trim,0,3.27,-5.62,20.25,.16,.38);
 if(previousArt)for(const [i,target] of linksFor(id,true).entries()){
  const x=[-7.4,0,7.4][i];box(g,0x527675,x,.027,-2.25,2.4,.055,1.15);
  box(g,0x2b5760,x-1.0,1.06,-2.82,.11,2.12,.11);box(g,0x2b5760,x+1,1.06,-2.82,.11,2.12,.11);
  sign(g,refined&&target==='t1gates'?'往一航 B 區':nameOf(target),x,2.07,-2.78,3.65);
 }
 function planter(x,z,variant=0){
  box(g,variant?0x686969:0x9b8062,x,.26,z,1.36,.52,1.02);
  sphere(g,0x6e9d75,x,.91,z,1.04,1.25,.86);
  sphere(g,0xa1b387,x+.32,1.05,z+.13,.68,.68,.65);
 }
 function bench(x,z,c=0x5d817a){
  for(let i=-1;i<=1;i++){
   markSeat(box(g,c,x+i*.77,.43,z,.70,.28,.66));box(g,c,x+i*.77,.71,z-.26,.70,.56,.16);box(g,0x5d6261,x+i*.77,.16,z,.56,.26,.52);
  }
 }
 function plane(x,z){
  const p=new T.Group();p.position.set(x,.25,z);p.rotation.y=.85;g.add(p);
  sphere(p,0xe5eef0,0,.47,0,.8,.67,5.28);sphere(p,0x416778,0,.62,1.94,.51,.22,.64);
  const w=box(p,0xd0e3e6,0,.35,-.28,4.88,.11,.73);w.rotation.y=.17;
  sphere(p,0x84acb8,-1.13,.27,.13,.42,.42,.70);sphere(p,0x84acb8,1.13,.27,.13,.42,.42,.70);
  box(p,0x488f96,0,.88,-1.87,.13,.82,.68);
 }
 function counter(x,z,accent,number){
  box(g,0x627780,x,.45,z,1.36,.88,1.04);box(g,accent,x,.92,z,1.44,.17,1.11);
  box(g,0x243d48,x,1.15,z-.18,.55,.34,.14);sign(g,number,x,1.70,z+.03,1.02);
 }
 switch(id){
 case 'plaza':
  if(legacyArt){box(g,0x667c83,0,.03,4.8,22,.09,2.1);for(let i=0;i<9;i++)box(g,0xfbe3a4,-9+2.22*i,.096,4.81,.85,.02,.08);}
  for(const x of [-9,9])planter(x,1.84);
  sign(g,'抵達桃園機場',0,2.83,-4.94,5.4);bench(2.4,1.27);
  break;
 case 't1gates':
  sign(g,'A 區・B 區',0,3.59,-5.18,4.5);
  for(const x of [-6,0,6]){bench(x,-3.85,0x61898a);bench(x,1.35,0x6e8c79);}break;
 case 'garden':
  box(g,0xb49b74,0,.012,0,10.6,.052,6.75);
  for(const x of [-4.5,4.5])for(const z of [-3.5,previousArt?0:2.10,3.6])planter(x,z);
  for(const x of [-2,2]){disc(g,0xd3b387,x,.84,-.62,.84,.09,.84);disc(g,0x5e7172,x,.41,-.62,.11,.82,.11);bench(x,previousArt?1.0:1.87,0x718569);}
  sign(g,'SKY GARDEN',0,3.28,-4.59,4.45,'#34564a');break;
 case 'observation':
  for(let x=-8;x<=8;x+=4)bench(x,-3.36,0x6b9caf);
  box(g,0x54717c,0,-.48,-8.05,32,.08,5.95);plane(-1.0,-7.5);
  if(openDeck){
   box(g,0xd5e2e5,0,.20,-5.44,21.7,.40,.24);
   for(let j=0;j<19;j++)box(g,0x7b97a3,-10.4+j*1.15,.81,-5.46,.046,1.31,.068);
   for(let j=0;j<5;j++)box(g,0x9daeb1,0,.54+.19*j,-5.46,21.1,.020,.025);
   box(g,0x607b89,0,1.45,-5.45,21.3,.055,.075);
   sign(g,'5F・南側戶外觀景台',-3.0,1.8,-4.72,3.85);
  }else sign(g,'5F・觀景台',0,3.18,-4.77,4.28);
  planter(6.4,1.23);
  break;
 case 'dPier':{
  const far=dPierLayout.bounds.maxZ,near=5.91;
  box(g,0x526771,0,-.39,(near+far)/2,22,.66,far-near+.38);
  for(let x=-10;x<=10;x+=2)for(const [a,b] of [[near,7.02],[7.02,far+.20]])
   markStaticFloor(box(g,(x+10)%4?0xc3cac7:0xd1d5d0,x,-.036,(a+b)/2,1.985,.067,b-a));
  if(fullArt){
   for(const x of [-5.6,0,5.6])box(g,0xece4d7,x,.025,-4.24,5.42,.046,1.93);
   bench(9.08,-4.30,0x526f73);
   break;
  }
  box(g,0x947857,0,.045,-3.88,20,.09,2.28);
  for(const x of [-5.7,0,5.7]){bench(x,-3.52,0x426c5e);box(g,0xb79774,x,.06,-2.89,2.8,.085,.37);}
  for(let i=0;i<6;i++)box(g,0xbde7e9,i*3.3-8.25,3.7,-4.55,2.1,.08,.19,true);
  sign(g,'D 區・候機廊',0,3.22,-4.85,4.28,'#2e514b');break;}
 case 'north':
  for(let i=0;i<20;i++){
   const x=i-9.5;box(g,0xe6efed,x,3.83+Math.sin(i*.31)*.22,-4.87,.71,.38,.69);
   box(g,0xc7e8e9,x,3.58+Math.sin(i*.31)*.22,-4.86,.49,.05,.49,true);
  }
  for(const x of [-5.4,5.4]){bench(x,1.2,previousArt?0x638b98:0xdce4e3);planter(x,-4.14,1);}
  if(!previousArt)for(const x of [-6.7,-1.70,5.10]){
   box(g,0xe1e7e7,x,.67,-2.04,.34,1.32,.34);
   box(g,0x5c7e91,x,.98,-1.85,.19,.21,.043);
   for(const off of [-.88,.88])bench(x+off,-3.18,0xc9d7da);
  }
  sign(g,'第三航廈・北廊廳',0,3.11,-4.72,4.62);break;
 }
}
