import {buildHallBelowVoid,t2UpperMapLayout} from './taoyuan-public-stack.js';
import {tpeHallLayout,hallBanks} from '../tpe-hall-layout.js';
import {t2PublicEscalator} from './taoyuan-public-vertical.js';
import {defineTerminalSpace} from '../engine/terminal-space.js';
import {markSeat} from '../engine/seat-interaction.js';
import {clerk,wait,walk} from '../engine/crowd-model.js';
import {publicInfoPoints,drawPublicInfoBoard} from '../engine/public-terminal-fixtures.js';
import {checkinRoofView} from '../engine/checkin-roof.js';
export const tpePublicDining='tpe-public-dining-4f',tpeNorthDeck='tpe-observation-north-5f',tpeSouthDeck='observation';
export const tpePublicUpperIds=Object.freeze([tpePublicDining,tpeNorthDeck,tpeSouthDeck]);
export const t2PublicB1='tpe-t2-public-b1',t2PublicB2='tpe-t2-public-b2';
export const tpePublicLevelIds=Object.freeze([...tpePublicUpperIds,t2PublicB1,t2PublicB2]);
const bounds=Object.freeze({minX:-13,maxX:13,minZ:-7,maxZ:6});
const style=Object.freeze({floor:0xc8d2d2,sky:0xa9c7d5,roof:false,rearWall:false,clearHeight:4.6});
// Authored gameplay counters, inspired by the mixed dining/café/tea tenants on
// the official 4F reference. Names, merchandise and exact placement are fictional.
const diningBounds=Object.freeze({...bounds,minZ:-8.50});
const serviceZ=-6.65,shopZ=-5.50,doorZ=-5.15;
export const diningCounters=Object.freeze([
 {id:'dining-retail',x:-9.75,title:'麵食小館',key:'tpe-4f-dining',color:0xb47455,sign:'#81503d',kind:'noodle'},
 {id:'dining-cafe',x:-5.85,title:'旅途咖啡',key:'tpe-4f-coffee',color:0x527e67,sign:'#315c50',kind:'coffee'},
 {id:'dining-tea',x:5.85,title:'茶飲小舖',key:'tpe-4f-tea',color:0x9c8b53,sign:'#6a633b',kind:'tea'},
 {id:'dining-snack',x:9.75,title:'輕食廚房',key:'tpe-4f-snacks',color:0x638c9d,sign:'#355e73',kind:'snack'}
].map(Object.freeze));
export const tpeDiningShopPoints=Object.freeze(diningCounters.map(s=>Object.freeze({
 x:s.x,z:shopZ,id:'tpe-retail',h:'點一份餐食',mapStoreName:s.title,radius:1,
 shop:Object.freeze({key:s.key,title:s.title,door:Object.freeze({x:s.x,z:doorZ,dir:-1,half:1})})
})));
export const tpeDiningShopPoint=tpeDiningShopPoints[0];
const diningRows=[[-8,-2.4],[-8,1.75],[8,-2.4],[8,1.75]];
const solid=(id,x,z,width,depth,kind)=>({id,x,z,width,depth,kind,collision:kind!=='floor'});
const floor=(id,x,z,w,d)=>solid(id,x,z,w,d,'floor');
const fix=(id,x,z,label,kind='landmark',info)=>({id,x,z,label,kind,info});
const b=(x,z)=>({minX:-x,maxX:x,minZ:-z,maxZ:z});
const baseMap={originX:22,originY:49,width:376,height:199};
const foyer5=fix('to-4f',0,5.17,'往 4F','lift');
const deckSeatBlocks=[-8.5,8.5].map(x=>solid('deck-seat-'+x,x,-2.3,2.95,.68,'seat'));
const roomSpace=(id,floor,bounds,solids,fixtures,paths=[],map=baseMap)=>defineTerminalSpace({id,floor,bounds,solids,fixtures,map,paths});
export const taoyuanT2PublicSpaces=Object.freeze({
 [t2PublicB1]:roomSpace(t2PublicB1,'B1',b(5.5,18),[
  floor('service-spine',0,0,8,36),floor('rest-bay',4.75,3,1.5,12),
  solid('west-edge',-4.75,0,1.5,36,'void'),
  solid('east-cap-north',4.75,-10.5,1.5,15,'void'),
  solid('east-cap-south',4.75,13.5,1.5,9,'void'),
  solid('north-bench',-3.1,-6.1,1.02,3.1,'seat'),
  solid('rest-bench',4.52,4.4,1.06,3.12,'seat'),solid('b1-info-board',-3.1,5.2,1.15,.52,'public-info'),solid('b1-bench-south',-3.1,11.6,1.02,3.1,'seat'),solid('b1-transfer-display',-3.2,-11.5,1.2,.56,'public-info')
 ],[fix('b1-transfer-tip',-3.2,-10.45,'轉乘提醒','info','旅行時先查看目的地與出發樓層，保留足夠轉乘時間。'),fix('to-1f',0,-16.1,'往 1F','lift'),fix('rest',2.4,4,'休息區'),fix('b1-directory',-3.1,6.2,'公共通道導覽','info','B1 是遊戲中的地下公共連通區，可往 1F 或 B2。'),fix('to-b2',0,16.1,'往 B2','lift')],
 [{x:0,z:-14,toX:0,toZ:14}],{...baseMap,originX:178,width:64}),
 [t2PublicB2]:roomSpace(t2PublicB2,'B2',b(20,12),[
  floor('exhibition-west',-13.5,-.5,13,19),floor('dining-east',13.5,-1,13,16),
  // Public reference shows scattered rooms, not a continuous full-width basement hall.
  // Preserve the authored public corridor and shop approaches, without opening blank spaces.
  floor('public-central-spine',0,0,5.6,24),floor('cross-link',0,0,14,6.4),
  solid('centre-north-west',-4.9,-7.6,4.2,8.8,'void'),solid('centre-north-east',4.9,-7.6,4.2,8.8,'void'),
  solid('centre-south-west',-4.9,7.6,4.2,8.8,'void'),solid('centre-south-east',4.9,7.6,4.2,8.8,'void'),
  solid('west-north',-13.5,-11,13,2,'void'),solid('west-south',-13.5,10.5,13,3,'void'),
  solid('east-north',13.5,-10.5,13,3,'void'),solid('east-south',13.5,9.5,13,5,'void'),
  ...[-14,-9,10,15].map((x,i)=>solid('dining-counter-'+i,x,-6,3.9,1.45,'counter')),
  ...[-15,-10,10,15].map((x,i)=>solid('b2-seat-'+i,x,3.6,2.8,.76,'seat')),
  solid('b2-directory',-17.7,5.8,1.2,.60,'public-info'),solid('b2-travel-display',-17.7,1.0,1.2,.60,'public-info')
 ],[fix('to-a13',0,-10.2,'A13 連通','transport'),fix('food-west',-13,-4.5,'公共服務','info','遊戲公共服務櫃台；商店以遊戲內營業標記為準。'),fix('b2-travel-tip',-17.7,2.0,'旅途補給','info','搭車或登機前稍作休息，準備飲水及點心，附近有遊戲餐飲櫃。'),fix('b2-guide',-17.7,6.85,'樓層導覽','info','地下公共區連接 B1 及機捷 A13。空白地帶不開放探索。'),fix('food-east',15,-4.5,'美味旅圖','shop'),fix('to-b1',0,10,'往 B1','lift')],
 [{x:0,z:9,toX:0,toZ:-9},{x:-16,z:0,toX:16,toZ:0}]),
 [tpePublicDining]:roomSpace(tpePublicDining,'4F',diningBounds,[
  floor('west-gallery',-9.4,-.6,7.2,7.4),floor('east-gallery',9.5,-.6,7,7.4),
  floor('rear-service-gallery',0,-6.4,26,4.2),floor('front-bridge',0,4.55,26,2.9),
  solid('atrium-void',.1,-.6,11.8,7.4,'void'),
  ...diningRows.map(([x,z],i)=>solid('dining-table-'+i,x,z,3.28,1.72,'table')),
  ...diningCounters.map(s=>solid(s.id+'-counter',s.x,serviceZ,3.4,1.04,'counter')),solid('4f-directory',-12.18,5.15,.68,.66,'public-info')
 ],[...diningCounters.map(s=>fix(s.id,s.x,shopZ,s.title,'shop')),fix('4f-directory',-11.02,5.15,'公共樓層導覽','info','中央挑空周圍為公共餐飲區，兩側分別通往遊戲觀景台。'),fix('to-3f',0,5.17,'電梯往 3F','lift'),fix('to-3f-escalator',t2PublicEscalator.upper.x,t2PublicEscalator.upper.z+.35,'手扶梯往 3F','escalator'),fix('to-north',-11.7,.25,'北側觀景台','lift'),fix('to-south',11.7,.25,'南側觀景台','lift')],
 [{x:-10.6,z:-2,toX:-10.6,toZ:4.6},{x:-10.6,z:4.6,toX:10.6,toZ:4.6},{x:10.6,z:4.6,toX:10.6,toZ:-2},{x:-10.6,z:-5.48,toX:10.6,toZ:-5.48}],t2UpperMapLayout.dining),
 [tpeNorthDeck]:roomSpace(tpeNorthDeck,'5F',bounds,[
  floor('north-terrace',0,-3,26,8),floor('north-access',-1,3.5,20,5),
  solid('north-west-setback',-12,3.5,2,5,'void'),solid('north-east-setback',11,3.5,4,5,'void'),...deckSeatBlocks,solid('north-bench-left',-5.8,.0,2.7,.66,'seat'),solid('north-bench-right',5.8,.0,2.7,.66,'seat'),solid('north-info-board',-4.1,3.9,1.24,.52,'public-info'),solid('north-landscape-board',7.4,3.9,1.2,.55,'public-info')
 ],[fix('north-guide',-4.1,4.9,'觀景台導覽','info','這裡可休息或欣賞遊戲中的北側景觀。'),fix('north-view',0,-5.65,'北側戶外觀景台'),fix('north-landscape',7.4,4.9,'海岸景觀','info','看看遊戲中的海岸及風力發電機，感受機場與天空的連結。'),foyer5],[{x:0,z:4.5,toX:0,toZ:-4.8}],{originX:100,originY:49,width:220,height:110}),
 [tpeSouthDeck]:roomSpace(tpeSouthDeck,'5F',bounds,[
  floor('south-terrace',0,-3,26,8),floor('south-access',1.5,3.5,17,5),
  solid('south-west-setback',-10,3.5,6,5,'void'),solid('south-east-setback',11.5,3.5,3,5,'void'),...deckSeatBlocks,solid('south-bench-left',-5.8,.0,2.7,.66,'seat'),solid('south-bench-right',5.8,.0,2.7,.66,'seat'),solid('south-info-board',4.1,3.9,1.24,.52,'public-info'),solid('south-landscape-board',-5.9,3.9,1.2,.55,'public-info')
 ],[fix('south-guide',4.1,4.9,'觀景台導覽','info','這裡可休息或欣賞遊戲中的南側機坪景觀。'),fix('south-view',0,-5.65,'南側戶外觀景台'),fix('south-landscape',-5.9,4.9,'飛機景觀','info','觀賞原創遊戲民航模型與遠景，看看飛機機翼、尾翼的外觀差異。'),foyer5],[{x:0,z:4.5,toX:0,toZ:-4.8}],{originX:100,originY:254,width:220,height:110})
});
function buildSurface(space,c,isOpen,glass=null){
 const panel=(p,...args)=>{const mesh=c(...args);if(glass&&p.id==='atrium-void'){mesh.material=glass;mesh.name='4F atrium transparent balustrade';}return mesh;};
 for(const p of space.solids){
  const {x,z,width:w,depth:d,kind}=p;
  if(kind==='floor'){
   c(0x57717c,x,-.29,z,w,.55,d);
   c(isOpen?0xccd4ce:0xd7ded9,x,-.015,z,w,.03,d);
   for(let dz=-d/2+1.6;dz<d/2-.1;dz+=2.8)c(0xb5c3c1,x,.003,z+dz,w-.06,.006,.039);
  } else if(kind==='void'){
   for(const side of [-1,1]){
    panel(p,0x779eac,x+side*w/2,.50,z,.052,.99,d);
    c(p.id==='atrium-void'?0x9ba9ac:0x426978,x+side*w/2,1.04,z,.09,.08,d);
    for(let dz=-d/2+.12;dz<d/2;dz+=1.65)c(0x587888,x+side*w/2,.55,z+dz,.085,1.09,.085);
    const railZ=z+side*d/2;
    const segments=p.id==='atrium-void'&&side===1?
     [[x-w/2,t2PublicEscalator.upper.x-1.02],[t2PublicEscalator.upper.x+1.02,x+w/2]]:[[x-w/2,x+w/2]];
    for(const [a,b] of segments){
     panel(p,0x779eac,(a+b)/2,.5,railZ,b-a,.99,.052);
     c(p.id==='atrium-void'?0x9ba9ac:0x426978,(a+b)/2,1.04,railZ,b-a,.08,.09);
    }
   }
  }
 }
}
function underground({id,g,box,sign,T}){
 const s=taoyuanT2PublicSpaces[id],c=(...args)=>box(g,...args);
 const ceiling=new T.Group();ceiling.name='Underground overhead cutaway';g.add(ceiling);
 const high=(...args)=>box(ceiling,...args);
 buildSurface(s,c,false);
 for(const p of s.solids){
  const {x,z,width:w,depth:d,kind}=p;
  if(kind==='public-info')drawPublicInfoBoard(c,p);
  if(kind==='seat'){
   markSeat(c(0x5a7480,x,.37,z,w,.16,d));c(0x45616e,x,.62,z-d*.37,w,.42,.18);
   c(0x45616e,x,.18,z,w*.55,.30,d*.48);
  }
  if(kind==='counter'){
   c(0x708e8a,x,.54,z,w,1.08,d);c(0xe4dccb,x,1.09,z,w+.09,.085,d+.10);
   high(0x516873,x,2.85,z,w+.12,.25,d+.5);high(0xffe8ba,x,2.73,z+.34,w-.25,.04,.25,true);
   for(const dx of [-1,1])high(0x718d91,x+dx*(w/2-.12),1.99,z-d/2+.15,.12,1.72,.12);
  }
 }
 // Complete overhead coverage follows the existing public floor plates, not
 // real-world unverified basement room geometry. No additional floor obstacles.
 for(const [i,p] of s.solids.filter(p=>p.kind==='floor').entries()){
  const y=4.22+i*.034; // Avoid coplanar seams where cross-link overlaps spine.
  high(0xe3e5df,p.x,y,p.z,p.width,.13,p.depth);
  for(let z=p.z-p.depth/2+1.4;z<p.z+p.depth/2-.8;z+=4.2){
   high(0xc3cece,p.x,y-.09,z,p.width-.12,.055,.12);
   high(0xfff5df,p.x,y-.14,z,Math.min(p.width*.7,5.4),.037,.21,true);
  }
 }
 const isB2=id===t2PublicB2;
 for(let z=-s.bounds.maxZ+1.8;z<s.bounds.maxZ-1;z+=4.8){
  const side=isB2?2.58:3.86;
  for(const x of [-side,side])c(0xaababb,x,1.89,z,.25,3.78,.29);
  high(0xd4dedc,0,4.09,z,side*2.04,.19,2.95);
  high(0x788f98,0,3.77,z,side*2,.17,.31);
  high(0xfff4da,0,3.64,z,side*1.62,.054,.19,true);
 }
 for(const p of s.fixtures)if(p.kind!=='lift'&&p.kind!=='transport')sign(g,p.label,p.x,2.6,p.z,Math.min(4.6,p.label.length*.52+1),'#284d68');
 return checkinRoofView(ceiling);
}
function upperArt({id,g,box,disc,sign,T,own}){
 const c=(...args)=>box(g,...args),plate=(label,x,y,z,w)=>sign(g,label,x,y,z,w,'#284d68');
 const glass=id===tpePublicDining?own(new T.MeshBasicMaterial({color:0xc2d6d8,transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide})):null;
 buildSurface(taoyuanT2PublicSpaces[id],c,id!==tpePublicDining,glass);
 for(const p of taoyuanT2PublicSpaces[id].solids.filter(p=>p.kind==='public-info'))drawPublicInfoBoard(c,p);
 if(id===tpePublicDining){
  buildHallBelowVoid(c,taoyuanT2PublicSpaces[id],{...tpeHallLayout,banks:hallBanks});
  c(0xc8d3d4,0,2.02,-8.62,26.3,4.05,.23);
  for(const s of diningCounters){
   const {x,color,kind}=s;
   c(0xf4eee2,x,3.92,serviceZ,3.69,.22,2.05);
   c(0xfdedd2,x,3.78,serviceZ+.75,3.48,.046,.105,true);
   c(color,x,.59,serviceZ,3.38,1.18,.99);
   c(0xe9d7bf,x,1.19,serviceZ,3.44,.08,1.05);
   c(0x485d67,x+1.20,1.39,serviceZ,.30,.36,.26);
   c(0x9daeb0,x+1.20,1.62,serviceZ+.10,.34,.16,.08);
   sign(g,s.title,x,2.68,serviceZ+.52,3.22,s.sign);
   for(let i=0;i<3;i++){
    const px=x-.96+i*.63;
    if(kind==='noodle'){
     disc(g,0xe2d6b8,px,1.25,serviceZ+.10,.45,.14,.45);
     disc(g,0xbb8750,px,1.33,serviceZ+.10,.32,.05,.32);
     c(0x956740,px,1.37,serviceZ+.09,.35,.022,.027);
    }else if(kind==='coffee'||kind==='tea'){
     disc(g,kind==='coffee'?0xb7956e:0x7a9b62,px,1.36,serviceZ+.10,.27,.32,.27);
     disc(g,0xf5eee1,px,1.53,serviceZ+.10,.30,.045,.30);
    }else{
     c(0xe6bc7c,px,1.29,serviceZ+.10,.43,.19,.32);
     c(0x85985b,px,1.37,serviceZ+.10,.44,.045,.33);
     c(0xe6bc7c,px,1.42,serviceZ+.10,.42,.09,.32);
    }
   }
  }
  for(const [x,z] of diningRows){
   c(0x344955,x,.42,z,1.85,.82,1.13);c(0xbba88a,x,.88,z,2.21,.12,1.50);
   for(const sx of [-1,1])for(const zz of [-.50,.50]){
    markSeat(c(0x597480,x+sx*1.32,.38,z+zz,.49,.15,.45),-sx*Math.PI/2);
    c(0x687d85,x+sx*1.54,.66,z+zz,.10,.55,.45);
   }
  }
  for(const x of [-11.85,11.85])for(const z of [-4.05,3.16]){
   c(0x6d8791,x,2,z,.18,4,.24);c(0x8daab7,x,4.01,z,5.1,.17,.35);c(0xfff3d9,x,3.90,z,4.65,.045,.22,true);
  }
  for(let z=-4.8;z<4.7;z+=1.1){
   for(const x of [-12.82,12.82]){
    if(Math.abs(z-.25)<1.4)continue;
    c(0x9ab6c3,x,1.56,z,.095,3.12,.065);
   }
  }
  plate('4F 公共餐飲區',0,3.25,-6.65,5.0);
  plate('← 北側觀景台',-8.4,2.7,.65,3.1);
  plate('南側觀景台 →',8.4,2.7,.65,3.1);
  // Reference: public 4F 2019 street view shows triangular gray steel,
  // pale infill, frosted rails and a polygonal pendant above the void.
  // Keep the roof in its own cutaway group so it cannot obscure third-person.
  const roof=new T.Group();roof.name='T2 4F gray triangular roof';g.add(roof);
  const r=(...a)=>box(roof,...a);
  const brace=(x1,y1,x2,y2,z)=>{
   const beam=r(0x919a9e,(x1+x2)/2,(y1+y2)/2,z,Math.hypot(x2-x1,y2-y1),.105,.12);
   beam.rotation.z=Math.atan2(y2-y1,x2-x1);
  };
  for(const z of [-7,-4,-1,2,5]){
   r(0xa6afb0,0,5.22,z,26,.13,.16);
   for(let x=-12.9;x<12;x+=3.2){
    brace(x,5.24,x+1.6,6.09,z);brace(x+1.6,6.09,x+3.2,5.24,z);
   }
   r(0x9da9ae,0,6.10,z,26,.12,.13);
  }
  for(const x of [-12.7,-6.4,0,6.4,12.7])r(0xb1babd,x,6.1,-.8,.12,.13,14);
  r(0xe0e4e2,0,6.27,-.8,26,.18,14);
  r(0x929a9c,.1,4.92,-.6,.045,1.2,.045);
  const light=r(0xfff5dd,.1,4.30,-.6,2.1,.16,1.66,true);light.rotation.y=Math.PI/4;
  return checkinRoofView(roof);
 }else{
  const north=id===tpeNorthDeck;
  // Airport panorama: dark vertical balusters, double steel handrails,
  // dark decking, timber seating with a mustard-colored edge.
  for(let x=-12.6;x<=12.6;x+=1.4){
   c(0x414b50,x,.83,-6.68,.07,1.66,.085);
   c(0xaeb9bd,x+.66,1.64,-6.68,1.32,.077,.11);
   c(0x414b50,x+.66,1.03,-6.68,1.32,.065,.11);
   c(0x414b50,x+.66,.22,-6.68,1.32,.067,.11);
   for(let i=1;i<=4;i++)c(0x414b50,x+i*.28,.61,-6.68,.038,.78,.045);
  }
  for(let z=-6.80;z<.95;z+=.51)c(0x87928f,0,.015,z,25.8,.015,.028);

  for(const {x,z,width:w,depth:d} of taoyuanT2PublicSpaces[id].solids.filter(p=>p.kind==='seat')){
   markSeat(c(0x887b63,x,.32,z,w,.15,d));
   c(0xd0ad54,x,.33,z+d*.48,w,.12,.034);
   c(0x535c5d,x,.14,z,w*.72,.26,d*.65);
   c(0x887b63,x,.57,z-d*.38,w,.44,.15);
  }
  plate(north?'5F 北側戶外觀景台':'5F 南側戶外觀景台',0,2.34,-5.52,5.4);
  if(north){
   c(0x6a9daf,0,-.57,-21,45,.16,30);
   for(const [x,z] of [[-9,-18],[1,-22],[11,-24]]){
    c(0xd2dedb,x,.85,z,.14,2.9,.14);
    for(let i=0;i<3;i++){
     const a=i*Math.PI*2/3,o=c(0xd8e6e3,x+Math.sin(-a)*.46,2.34+Math.cos(a)*.46,z+.07,.095,1.05,.09);
     o.rotation.z=a;
    }
   }
  }else{
   c(0x7b8b95,0,-.64,-18,44,.22,25);
   for(let i=0;i<14;i++)c(0xa9b4ba,-15+i*2.25,-.515,-13,1.05,.018,.095);
   for(const [x,z] of [[-9,-17],[8,-22]]){
    disc(g,0xe2e9e7,x,.31,z,.49,.51,3.7);
    const w=c(0xc2d0d3,x,.28,z-.39,3.85,.095,.65);w.rotation.y=.21;
   }
  }
 }
}
// This is an in-game counter, not a claim about which real tenant occupies this spot.
export const tpeB2DiningShopPoint=Object.freeze({
 x:15,z:-4.5,id:'tpe-retail',h:'點一份餐食',mapStoreName:'美味旅圖餐飲櫃',radius:1.18,
 shop:Object.freeze({key:'tpe-4f-dining',title:'美味旅圖餐飲櫃',door:Object.freeze({x:15,z:-4.14,dir:-1,half:1})})
});
const room=(id,title,tag,subtitle,spawn,crowd)=>Object.freeze({
 template:'terminal',title,tag,subtitle,bounds:taoyuanT2PublicSpaces[id].bounds,spawn:Object.freeze(spawn),
 points:Object.freeze([...(id===tpePublicDining?tpeDiningShopPoints:id===t2PublicB2?[tpeB2DiningShopPoint]:[]),...publicInfoPoints(taoyuanT2PublicSpaces[id])]),
 fixtures:[],blocks:taoyuanT2PublicSpaces[id].blocks,crowd,style,bareFloor:true,
 terminalSpace:taoyuanT2PublicSpaces[id],decorate:[t2PublicB1,t2PublicB2].includes(id)?underground:upperArt
});
export const taoyuanPublicUpperRooms=Object.freeze({
 [tpePublicDining]:room(tpePublicDining,'二航 4F 公共餐飲區','T2 / PUBLIC DINING','公共餐飲・挑高中庭',{x:0,z:4.55,yaw:Math.PI},[walk(-10.8,4.48,10.65,4.48,1),wait(-10.6,1.43,.5,1),wait(10.7,-2.54,-.6),...diningCounters.map(s=>clerk(s.x,-7.62))]),
 [tpeNorthDeck]:room(tpeNorthDeck,'二航 5F 北側觀景台','T2 / NORTH DECK','公共戶外觀景區',{x:0,z:3.55,yaw:Math.PI},[wait(-4.5,-5.2,Math.PI,1),wait(5.1,-4.9,Math.PI)]),
 [tpeSouthDeck]:room(tpeSouthDeck,'二航 5F 南側觀景台','T2 / SOUTH DECK','公共戶外觀景區',{x:0,z:3.55,yaw:Math.PI},[wait(-5.1,-4.9,Math.PI),wait(4.5,-5.2,Math.PI,2)]),
 [t2PublicB1]:room(t2PublicB1,'二航 B1 公共通道','T2 / B1','地下公共連通・休息',{x:0,z:-15.1,yaw:0},[walk(-.65,-13,-.65,14,1),wait(2.7,4,-.4,2)]),
 [t2PublicB2]:room(t2PublicB2,'二航 B2 餐飲與機捷連通','T2 / B2','公共餐飲・A13 連通',{x:0,z:9.9,yaw:Math.PI},[walk(-15,0,15,0,1),wait(12.8,1.2,.25,1),walk(-1,8,-1,-8,2),clerk(15,-7.1)])
});
