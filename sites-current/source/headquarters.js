import {markSeat} from './engine/seat-interaction.js';
import {headquartersStreetId,headquartersStreetRoom} from './headquarters-street.js';
import {indoorWeather,openWeather} from './airports/weather-exposure.js';

export const headquartersId='everrich-hq';
export const headquartersStreetView='https://www.google.com/maps/@?api=1&map_action=pano&pano=FsARAkwRfvIuNgNc2cfs1Q&heading=137.88';
export const headquartersAddress='臺北市內湖區新湖二路 289 號';
const floorData=[
 ['1F','辦公室','入口旁是接待處，內側有辦公座位',0xe4dad1,'reception'],
 ['2F','辦公室','辦公座位與資料收納櫃',0xe3e6e2,'gallery'],
 ['3F','辦公室','辦公座位與休息角',0xead8bc,'lounge'],
 ['4F','辦公室','辦公座位與會議桌',0xd4dfdf,'meeting'],
 ['5F','辦公室','兩排共享工作桌',0xcbd8e4,'work'],
 ['6F','辦公室','工作桌與樣品架',0xe3d8e1,'studio'],
 ['7F','辦公室','窗邊辦公區，電梯可再往上到屋頂',0xdce5d0,'sky'],
 ['屋頂','屋頂庭院','露天步道、植栽與城市天際線',0xd9d7c6,'roof'],
];
export const headquartersFloors=Object.freeze(floorData.map(([level,name,detail,floor,theme],i)=>Object.freeze(
 {id:i===7?'hq-rooftop':'hq-'+(i+1)+'f',level,name,title:i===7?name:level+' '+name,detail,floor,theme}
)));
export const headquartersEntry=headquartersFloors[0].id;
export const isHeadquartersZone=id=>id===headquartersStreetId||headquartersFloors.some(f=>f.id===id);
const floorBounds=Object.freeze({minX:-8,maxX:8,minZ:-5.6,maxZ:5.6});
const lift=Object.freeze({id:'hq-elevator',x:6.15,z:-3.55,radius:1.55,h:'使用電梯'});
const exit=Object.freeze({id:'hq-street-out',x:0,z:4.55,radius:1.45,h:'走到 1F 室外'});
const fixture=(type,x,z,w,d)=>({type,x,z,w,d});
const layouts={
 reception:[fixture('desk',-3.75,-2.5,4.2,1.18),fixture('sofa',-5.0,2.65,2.5,.72),fixture('tree',3.45,2.85,1.05,1.05),fixture('work',-5.45,-.27,2.75,2.43)],
 gallery:[...[-5.5,-2.6,.3,3.2].map(x=>fixture('shelf',x,-3.8,1.36,.73)),fixture('work',-4.2,.12,2.85,2.52),fixture('work',.1,.43,2.75,2.55)],
 lounge:[fixture('sofa',-4.6,-2.6,3,.72),fixture('sofa',2.9,-2.6,3,.72),fixture('coffee',-4.6,-.95,1.25,.75),fixture('coffee',2.9,-.95,1.25,.75),fixture('tree',-6,3.5,1.1,1.1),fixture('work',-3.58,1.52,2.75,2.55),fixture('work',1.2,1.50,2.75,2.5)],
 meeting:[fixture('meeting',-1,-1.4,5.7,3.25),fixture('work',-5.9,1.4,2.4,2.62),fixture('work',1.45,2.73,2.5,2.2)],
 work:[fixture('work',-4,-1.35,2.5,3.1),fixture('work',1,-1.35,2.5,3.1)],
 studio:[fixture('shelf',-5,-3.85,3.7,.65),fixture('shelf',-.4,-3.85,3.7,.65),fixture('work',-3,.65,2.65,2.45),fixture('work',2.5,.65,2.65,2.45)],
 sky:[fixture('sofa',-4.75,-2.7,3,.72),fixture('sofa',1.5,-2.7,3,.72),fixture('tree',-6.5,2.65,1.12,1.12),fixture('tree',4.8,2.65,1.12,1.12),fixture('work',-3.48,.15,2.95,2.33),fixture('work',.58,1.68,2.8,2.27)],
 roof:[fixture('tree',-5.35,-2.65,2.8,2.05),fixture('tree',-.7,-2.65,2.8,2.05),fixture('tree',4,-.5,2.05,1.7),fixture('flowers',-4.1,3,3.1,1.25),fixture('flowers',3.7,3,2.75,1.25),fixture('sofa',-.1,3.9,2.4,.65)],
};
const colliders=fixtures=>fixtures.map(({x,z,w,d})=>Object.freeze({minX:x-w/2-.12,maxX:x+w/2+.12,minZ:z-d/2-.12,maxZ:z+d/2+.12}));
function dressFloor(f,{g,box,disc,sphere,sign,T,own}){
 const b=(...a)=>box(g,...a), d=(...a)=>disc(g,...a),s=(...a)=>sphere(g,...a);
 const brand=(title,x,y,z,w)=>sign(g,title,x,y,z,w,'#304d5d',{ink:'#f7ecce'});
 const roof=f.theme==='roof',wall=0x869398,glass=0x78acc4;
 if(roof){
  for(const x of [-8.13,8.13]){b(wall,x,.40,0,.23,.8,11.55);b(0xd8ded3,x,.83,0,.3,.12,11.62);}
  for(const z of [-5.73,5.73]){b(wall,0,.4,z,16.48,.8,.23);b(0xd8ded3,0,.83,z,16.48,.12,.3);}
  b(0x657d99,0,-6.8,0,29,.25,32);
  for(let i=0;i<22;i++){
   const a=i*6.283/22,r=17+i%3*3,x=Math.sin(a)*r,z=Math.cos(a)*r,h=2+(i*13%7)*.52;
   b([0x7996a3,0x879bae,0x91a6af][i%3],x,-6.6+h*.5,z,1.8+i%2,h,1.8+i%3*.33);
  }
  for(const z of [-4.7,-.3,1.75,4.9])b(0xbbc6b4,0,.009,z,15,.012,.052);
  b(0x76898c,6.3,1.34,-5.07,2.82,2.68,1.13);
  b(0xe4e3d9,6.3,2.71,-5.08,3.04,.17,1.36);
 }else{
  // Window band with the rounded return and gray stone rhythm seen from the street.
  const windowMaterial=own(new T.MeshBasicMaterial({color:glass,transparent:true,opacity:.58,depthWrite:false,side:T.DoubleSide}));
  for(let x=-7.4;x<=6.2;x+=1.7){
   const m=new T.Mesh(own(new T.PlaneGeometry(1.56,2.21)),windowMaterial);
   m.position.set(x,2.34,-5.68);g.add(m);
   b(wall,x-.83,1.9,-5.66,.14,3.8,.22);
  }
  for(const y of [1.23,2.32,3.48])b(wall,0,y,-5.7,16.15,.105,.25);
  b(0xb7b9b5,0,.55,-5.69,16.2,1.1,.25);
  for(let i=0;i<6;i++){
   const angle=i*Math.PI/12,cx=6.47+1.55*Math.sin(angle),cz=-4.13-1.55*Math.cos(angle);
   const m=b(i%2?0x84b4c8:0x7498aa,cx,2.22,cz,.49,2.45,.14);m.rotation.y=-angle;
  }
  for(const x of [-5,-1.65,1.65,5]){
   b(0xd3dbd8,x,3.42,-4.68,1.60,.10,.29);
   b(0xffedce,x,3.36,-4.68,1.46,.045,.11,true);
  }
  for(let x=-7.5;x<8;x+=1.5)b(0xa9b5b2,x,.009,0,.025,.010,11.15);
  if(f.theme==='reception'){
   for(const x of [-2.2,2.2])b(0x8b9491,x,1.25,5.33,.17,2.5,.22);
   b(0xa7aca8,0,2.53,5.33,4.56,.16,.22);
   brand('EVERRICH 昇恆昌',-3.85,2.5,-4.99,3.4);
   b(0x9faca8,0,.008,3.94,3.75,.014,2.9);
  }
 }
 // The elevator landing is always open toward the central walkway.
 b(0xa5aaab,6.15,1.2,-4.57,2.18,2.40,.17);
 for(const x of [5.70,6.60])b(0x4f6370,x,1.08,-4.44,.87,2.18,.055);
 b(0xd9b177,7.27,1.14,-4.38,.15,.38,.08);
 brand(roof?'電梯 · 屋頂':f.level+' · 電梯',6.14,2.67,-4.42,1.74);
 brand(f.title,0,2.62,roof?-5.43:-5.41,roof?2.8:3.1);
 for(const {type,x,z,w,d:depth} of layouts[f.theme]){
  if(type==='tree'||type==='flowers'){
   b(0xa99675,x,.22,z,w,.44,depth);
   b(0x617048,x,.445,z,w*.9,.035,depth*.87);
   if(type==='tree'){
    d(0x826248,x,1.02,z,.15,1.18,.15);
    for(let i=0;i<5;i++)s(i%2?0x518963:0x76a578,x+Math.cos(i*1.25)*w*.19,1.75+i%2*.23,z+Math.sin(i*1.25)*depth*.17,.79,.72,.76);
   }else for(let i=0;i<6;i++)s(i%2?0xeab980:0xd69cb4,x+(i-2.5)*w*.13,.53,z+(i%2-.5)*depth*.27,.21,.18,.19);
  }else if(type==='sofa'){
   markSeat(b(roof?0xba9166:0x698887,x,.41,z,w,.17,depth));
   b(roof?0x94704d:0x55716e,x,.64,z-depth*.39,w,.36,.10);
   for(const side of [-1,1])b(0x5b696a,x+side*w*.39,.18,z,.10,.33,depth*.75);
  }else if(type==='case'||type==='shelf'){
   b(0x5c6e76,x,.42,z,w,.8,depth);
   for(let i=0;i<3;i++)b([0xb47961,0xb89c76,0x5e9ba9][i],x+(i-1)*w*.25,.96+i*.06,z,w*.15,.27+i*.12,.26);
   b(0xb0c7cc,x,1.30,z,w,.062,depth);
  }else{
   const table=type==='coffee'? .43:type==='desk'? .96:.76,dim=type==='meeting'?depth*.56:depth*.70;
   b(0xa78968,x,table,z,w*.90,.12,dim);
   for(const dx of [-.34,.34])for(const dz of [-.36,.36])b(0x505f66,x+w*dx,table/2,z+dim*dz,.10,table,.10);
   if(type==='desk')brand('接待處',x,1.32,z+.08,1.74);
   if(type==='work'||type==='meeting'){
    for(const side of [-1,1])for(const dx of [-.25,.25]){
     markSeat(b(0x657f89,x+dx*w,.44,z+side*depth*.38,.53,.14,.52),side>0?Math.PI:0);
     b(0x435b68,x+dx*w,.64,z+side*depth*.45,.54,.38,.069);
    }
    for(const dx of [-.23,.23])b(type==='work'?0x395767:0xbdbaa4,x+dx*w,table+.22,z,.51,.32,.09);
    if(f.theme==='meeting')b(0x314d5d,x,1.96,-5.29,3.8,1.08,.13);
   }
  }
 }
 return {};
}
const rooms=Object.freeze(Object.fromEntries(headquartersFloors.map((f,i)=>[f.id,Object.freeze({
 title:f.title,tag:f.level,template:'terminal',bounds:floorBounds,spawn:Object.freeze({x:i===0?0:5.65,z:i===0?3.16:-2.65,yaw:Math.PI}),
 style:Object.freeze({roof:false,rearWall:false,floor:f.floor,sky:0xb1d4e6}),
 weather:f.theme==='roof'?openWeather(floorBounds):indoorWeather,
 decorate:kit=>dressFloor(f,kit),blocks:colliders(layouts[f.theme]),points:Object.freeze(i===0?[lift,exit]:[lift]),
 subtitle:f.detail,objective:f.theme==='roof'?'沿著花圃散步，從電梯返回室內':'到電梯選樓層，也可從總部樓層表切換',
 referenceNote:'新湖二路外觀取材自公開街景；室內樓層用途、動線與屋頂庭院皆為遊戲設計。',
})])));
export const headquartersPack=Object.freeze({
 id:headquartersId,kind:'landmark',code:'總部',label:'昇恆昌總部',status:'playable',entryZone:headquartersEntry,
 rooms:Object.freeze({...rooms,[headquartersStreetId]:headquartersStreetRoom}),map:{stations:[...headquartersFloors.map(f=>[f.id]),[headquartersStreetId]]},
 references:[{title:'總部外觀 · Google 街景（2025 年 5 月）',url:headquartersStreetView}],
});
