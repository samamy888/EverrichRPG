import {khh2fShop} from './airports/kaohsiung-2f-shop.js';

// A directed shop threshold, not a proximity circle.
export function shopDoorFor(mode,point){
 const s=point.shop;
 if(s?.door)return s.door;
 if(mode==='khh-arrival-corridor'&&s?.key===khh2fShop.key)return {axis:'x',x:s.thresholdX,z:(s.minZ+s.maxZ)/2,dir:1,half:(s.maxZ-s.minZ)/2-.26};
 if(point.id==='khh-retail'&&mode==='khh-airside-u'&&s)return {x:s.x,z:-2.78,dir:-1,half:s.w/2-.27};
 if(point.id==='khh-retail'&&['khh-east','khh-lounge'].includes(mode)&&s){
  const pilot=s.layout.openSide!==undefined;
  return {x:s.x,z:s.z+(pilot?.25:0),dir:s.dir,half:s.w/2-(s.layout.boutique?.61:.31)};
 }
 if(mode==='terminal'&&point.id==='shop')return {x:-4,z:-2.25,dir:-1,half:1.78};
 return null;
}
export function inwardDoorFraction(door,before,after){
 const axis=door.axis??'z',across=axis==='x'?'z':'x';
 const a=(before[axis]-door[axis])*door.dir,b=(after[axis]-door[axis])*door.dir;
 if(!(a<=0&&b>0))return null;
 const fraction=-a/(b-a),p=before[across]+(after[across]-before[across])*fraction;
 return Math.abs(p-door[across])<door.half?fraction:null;
}
export function shopDoorCrossing(mode,before,after,points){
 let match=null,earliest=Infinity;
 for(const p of points){
  const door=shopDoorFor(mode,p);
  const fraction=door?inwardDoorFraction(door,before,after):null;
  if(fraction!==null&&fraction<earliest){match=p;earliest=fraction;}
 }
 return match;
}
