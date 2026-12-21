import {markSeat} from '../engine/seat-interaction.js';
import {wait,walk} from '../engine/crowd-model.js';
export const tpePublicDining='tpe-public-dining-4f',tpeNorthDeck='tpe-observation-north-5f',tpeSouthDeck='observation';
export const tpePublicUpperIds=Object.freeze([tpePublicDining,tpeNorthDeck,tpeSouthDeck]);
const bounds=Object.freeze({minX:-13,maxX:13,minZ:-7,maxZ:6});
const style=Object.freeze({floor:0xc8d2d2,sky:0xa9c7d5,roof:false,rearWall:false,clearHeight:4.6});
const diningRows=[[-7,-2.4],[-7,1.75],[7,-2.4],[7,1.75]];
const rect=(x,z,w,d)=>({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
function upperArt({id,g,box,disc,sign}){
 const c=(...args)=>box(g,...args),plate=(label,x,y,z,w)=>sign(g,label,x,y,z,w,'#284d68');
 if(id===tpePublicDining){
  c(0xc8d3d4,0,2.02,-7.23,26.3,4.05,.23);
  for(const x of [-9.75,-5.85,5.85,9.75]){
   c(0xf4eee2,x,3.92,-5.26,3.69,.22,2.05);
   c(0xfdedd2,x,3.78,-4.51,3.48,.046,.105,true);
   c(0x8ca299,x,.65,-5.63,3.38,1.27,.99);
  }
  for(const [x,z] of diningRows){
   c(0x344955,x,.42,z,1.85,.82,1.13);c(0xbba88a,x,.88,z,2.21,.12,1.50);
   for(const sx of [-1,1])for(const zz of [-.50,.50]){
    markSeat(c(0x597480,x+sx*1.32,.38,z+zz,.49,.15,.45),-sx*Math.PI/2);
    c(0x687d85,x+sx*1.54,.66,z+zz,.10,.55,.45);
   }
  }
  plate('二航餐飲櫃',-5.85,2.48,-4.70,3.1);
  plate('4F 公共餐飲區',0,3.25,-4.91,5.0);
  plate('← 北側觀景台',-8.4,2.7,.65,3.1);
  plate('南側觀景台 →',8.4,2.7,.65,3.1);
 }else{
  const north=id===tpeNorthDeck;
  for(let x=-12.6;x<=12.6;x+=1.4){
   c(0x97b6c5,x,1.11,-6.68,.052,2.19,.089);
   c(0x779ba9,x+.66,1.19,-6.68,1.32,.067,.11);
   c(0xb9d5dc,x+.65,.15,-6.69,1.33,.25,.12);
  }
  for(const [x,z] of [[-8.5,-2.3],[8.5,-2.3]]){
   markSeat(c(0x536f79,x,.32,z,2.9,.15,.59));
   c(0xa3b7b6,x,.57,z-.23,2.85,.44,.15);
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
export const tpeDiningShopPoint=Object.freeze({x:-5.85,z:-4.25,id:'tpe-retail',h:'點一份餐食',mapStoreName:'二航餐飲櫃',radius:1,shop:Object.freeze({key:'tpe-4f-dining',title:'二航餐飲櫃',door:Object.freeze({x:-5.85,z:-3.83,dir:-1,half:1})})});
const room=(title,tag,subtitle,fixtures,blocks,crowd)=>Object.freeze({
 template:'terminal',title,tag,subtitle,bounds,spawn:Object.freeze({x:0,z:3.55,yaw:Math.PI}),
 points:title==='二航 4F 公共餐飲區'?[tpeDiningShopPoint]:[],fixtures,blocks,crowd,style,decorate:upperArt
});
export const taoyuanPublicUpperRooms=Object.freeze({
 [tpePublicDining]:room('二航 4F 公共餐飲區','T2 / PUBLIC DINING','管制區外・餐飲休息',[],
  [...diningRows.map(([x,z])=>rect(x,z,3.28,1.72)),...[-9.75,-5.85,5.85,9.75].map(x=>rect(x,-5.63,3.4,1.04))],[walk(-10,3.4,10,3.4,1),wait(-6.2,1.43,.5,1),wait(7.85,-2.54,-.6)]),
 [tpeNorthDeck]:room('二航 5F 北側觀景台','T2 / NORTH DECK','管制區外・海岸與風機',[],[rect(-8.5,-2.3,2.95,.68),rect(8.5,-2.3,2.95,.68)],[wait(-4.5,-5.2,Math.PI,1),wait(5.1,-4.9,Math.PI)]),
 [tpeSouthDeck]:room('二航 5F 南側觀景台','T2 / SOUTH DECK','管制區外・遠端機坪',[],[rect(-8.5,-2.3,2.95,.68),rect(8.5,-2.3,2.95,.68)],[wait(-5.1,-4.9,Math.PI),wait(4.5,-5.2,Math.PI,2)])
});
