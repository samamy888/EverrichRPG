// Original game geometry, not a surveyed airport plan. The user's dual-H
// sketch defines the coarse visual topology; lengths/tenants are authored
// gameplay assumptions and keep all existing mission fixtures in place.
import {markSeat} from '../engine/seat-interaction.js';
import {markStaticFloor} from '../engine/static-floor-batch.js';
import {insideRect,walkBelt} from '../engine/room-movement.js';

export const longWing=Object.freeze({
 dPier:{base:[-10.2,10.2],range:[-26,26],z:[-5.35,8.25],sideDoor:null,letter:'D',transfer:'t1a'},
 gateWalk:{base:[-18,18],range:[-43,43],z:[-4.5,7.15],sideDoor:{x:31,z:6.99,dir:1},letter:'C',transfer:'t1gates'},
 t1a:{base:[-22.83,22.77],range:[-56,22.77],z:[-4.48,4.48],sideDoor:{x:-27.5,z:-4.32,dir:-1},letter:'A',transfer:'dPier'},
 t1gates:{base:[-13.6,13.6],range:[-43,13.6],z:[-4.05,4.95],sideDoor:{x:-18.5,z:4.79,dir:1},letter:'B',transfer:'gateWalk'},
});
export const wingIds=Object.freeze(Object.keys(longWing));
export const wingRange=id=>longWing[id]?.range;
export const wingTransferPairs=Object.freeze([['dPier','t1a'],['gateWalk','t1gates']].map(Object.freeze));
export const isWingTransfer=(from,to)=>wingTransferPairs.some(([a,b])=>(from===a&&to===b)||(from===b&&to===a));
export const transferEnd=id=>id==='gateWalk'?1:-1;
export const wingEnd=(id,dir)=>longWing[id].range[dir>0?1:0]-.16*dir;
const rect=(x,z,w,d)=>({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
const split=(a,b)=>{if(b-a<.03)return [];const n=Math.ceil((b-a)/9);return Array.from({length:n},(_,i)=>[a+(b-a)*i/n,a+(b-a)*(i+1)/n]);};
function create(id){
 const w=longWing[id], [lo,hi]=w.range,[a,b]=w.base,[z0,z1]=w.z;
 const pieces=[...split(lo,a),...split(b,hi)].map(([minX,maxX],i)=>{
  const x=(minX+maxX)/2,width=maxX-minX,door=w.sideDoor;
  const avoid=door&&Math.abs(x-door.x)<width/2+2.4;
  const seatZ=z1-1.02,shopZ=z0+.98;
  const seats=avoid&&door.dir>0?[]:[{x,z:seatZ,width:Math.min(3.5,width-.8)}];
  // Generic in-game retail, not a claim about current real-world tenants.
  const type=[{label:'旅行選物',key:'tpe-t1-travel'},{label:'旅途補給',key:'tpe-4f-snacks'},{label:'伴手禮',key:'east-gifts'}][Math.floor(i/2)%3];
  const title=w.letter+' 區'+type.label;
  const shop=i%2===0&&!avoid?{id:id+'-extension-shop-'+i,x,z:shopZ+1.1,h:'逛'+title,mapStoreName:title,
   shop:{key:type.key,title,door:{x,z:shopZ+1.05,dir:-1,half:1.8}}}:null;
  const belt=width>=6.7&&!avoid?{minX:minX+.65,maxX:maxX-.65,minZ:1.58,maxZ:2.56,dir:i%2?1:-1,speed:1.85}:null;
  const blocks=[...seats.map(s=>rect(s.x,s.z,s.width,.87)),...(shop?[rect(x,shopZ-.38,3.8,.78)]:[]),
   ...(belt?[rect(x,belt.minZ-.05,belt.maxX-belt.minX-.5,.10),rect(x,belt.maxZ+.05,belt.maxX-belt.minX-.5,.10)]:[])];
  return {id:i,minX,maxX,x,width,z0,z1,seats,shop,belt,blocks,door};
 });
 return {pieces,points:pieces.flatMap(p=>p.shop?[p.shop]:[]),blocks:pieces.flatMap(p=>p.blocks),belts:pieces.flatMap(p=>p.belt?[p.belt]:[])};
}
export const wingExtensions=Object.freeze(Object.fromEntries(wingIds.map(id=>[id,create(id)])));
export const extensionBlocked=(id,x,z)=>wingExtensions[id]?.blocks.some(b=>insideRect(b,x,z))??false;
export const extensionPoints=id=>wingExtensions[id]?.points??[];
export const extensionBlocks=id=>wingExtensions[id]?.blocks??[];
export const extensionBelts=id=>wingExtensions[id]?.belts??[];
export function rideExtension(id,p,dt){
 const b=extensionBelts(id).find(b=>insideRect(b,p.x,p.z));return b?walkBelt(b,p,dt):p.x;
}
export const extensionHeight=(id,p)=>extensionBelts(id).some(b=>insideRect(b,p.x,p.z)) ? .08 : 0;
const visibleDistance=31;
export function updateLongWing(groups,x){
 for(const p of groups??[])p.group.visible=x>=p.minX-visibleDistance&&x<=p.maxX+visibleDistance;
}
function frontage(p,z,draw){
 // Skip the authored side doorway rather than hiding a wall or railing
 // through which the avatar would logically walk.
 const door=p.door;
 if(door&&Math.sign(z)===door.dir){
  for(const [a,b] of [[p.minX,Math.min(p.maxX,door.x-2.1)],[Math.max(p.minX,door.x+2.1),p.maxX]])if(b>a+.08)draw(a,b);
 }else draw(p.minX,p.maxX);
}
export function buildLongWing(id,{T,g,box,sign}){
 const room=wingExtensions[id];if(!room)return [];
 const out=[],glass=new T.MeshBasicMaterial({color:0x92bdd0,transparent:true,opacity:.19,side:T.DoubleSide,depthWrite:false});
 for(const p of room.pieces){
  const group=new T.Group();group.name='TPE · concourse section '+p.id;g.add(group);out.push({...p,group});
  const c=(...a)=>box(group,...a),{x,width,z0,z1,minX,maxX}=p,depth=z1-z0,mid=(z0+z1)/2;
  c(0x667983,x,-.36,mid,width,.69,depth);
  for(let i=0;i<Math.ceil(width/2);i++)for(let j=0;j<Math.ceil(depth/2);j++){
   const a=minX+i*2,b=Math.min(maxX,a+2),z=z0+j*2,t=Math.min(z1,z+2);
   markStaticFloor(c((i+j)%2?0xc9d0d0:0xbdc8cb,(a+b)/2,-.047,(z+t)/2,b-a-.014,.104,t-z-.014));
  }
  for(const z of [z0-.045,z1+.045])frontage(p,z,(a,b)=>{
   const q=(a+b)/2,L=b-a;
   c(0x8a9ea8,q,.13,z,L,.26,.15);
   c(0x9baeb5,q,3.15,z,L,.17,.16);
   const pane=new T.Mesh(new T.PlaneGeometry(L,2.75),glass);pane.name="TPE long wing glazing";pane.position.set(q,1.65,z);group.add(pane);
   for(let m=a+.06;m<b;m+=2.1)c(0x768e9b,m,1.68,z,.085,3.32,.13);
  });
  c(0xc5d4d6,x,3.18,z0+.57,width,.12,.91);
  c(0xe9f4f3,x,3.09,z0+1.0,width-.26,.05,.11,true);
  c(0xf4e8c9,x,3.31,.25,width-.35,.046,.10,true);
  for(const s of p.seats)for(let k=-1.5;k<=1.5;k++){
   const cx=s.x+k*.78;
   markSeat(c(0x617e89,cx,.43,s.z,.69,.15,.66),Math.PI);
   c(0x536970,cx,.70,s.z+.28,.69,.38,.10);
   c(0x71838b,cx,.19,s.z,.12,.38,.48);
  }
  if(p.shop){
   const s=p.shop,zz=s.z-1.43;
   c(0x637d86,x,1.25,zz,4.15,2.46,.21);
   c(0xc5b18d,x,2.36,s.z-.32,4.15,.32,1.64);
   sign(group,s.mapStoreName,x,2.48,s.z+.55,3.5,'#264b63');
   for(let k=-1;k<=1;k++){c(0xc8a886,x+k*1.15,.65,zz+.2,.99,.10,.38);c(0xe8dbbd,x+k*1.15,.85,zz+.2,.28,.27,.27);}
  }else sign(group,longWing[id].letter+' 區 · 候機休息',x,2.69,z0+1,3.25,'#31586a');
  if(p.belt){
   const b=p.belt,L=b.maxX-b.minX,C=(b.minX+b.maxX)/2,Z=(b.minZ+b.maxZ)/2;
   c(0x405a63,C,.036,Z,L,.08,b.maxZ-b.minZ);
   for(let m=b.minX+.12;m<b.maxX;m+=.34)c(0x697b80,m,.083,Z,.045,.018,.89);
   for(const z of [b.minZ,b.maxZ]){
    c(0x6a848c,C,.48,z,L-.45,.072,.08);
    for(let m=b.minX+.27;m<b.maxX-.27;m+=1.65)c(0x879fa4,m,.25,z,.055,.50,.065);
   }
  }
 }
 return out;
}
export function disposeLongWing(groups){
 const disposed=new Set();for(const {group} of groups??[]){group.traverse(o=>{
  if(o.name==='TPE long wing glazing'){o.geometry.dispose();if(!disposed.has(o.material)){disposed.add(o.material);o.material.dispose();}}
 });}
}
