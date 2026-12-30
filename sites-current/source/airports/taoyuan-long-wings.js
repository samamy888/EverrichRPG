// Original game geometry, not a surveyed airport plan. The user's dual-H
// sketch defines the coarse visual topology; lengths/tenants are authored
// gameplay assumptions and keep all existing mission fixtures in place.
import {markSeat} from '../engine/seat-interaction.js';
import {markStaticFloor} from '../engine/static-floor-batch.js';
import {insideRect,walkBelt} from '../engine/room-movement.js';
import {verifiedGateLayout} from './taoyuan-gate-layout.js';

import {calibratedWings} from './taoyuan-scale.js';
export const longWing=calibratedWings;
export const wingIds=Object.freeze(Object.keys(longWing));
export const wingRange=id=>longWing[id]?.range;
export const wingTransferPairs=Object.freeze([['dPier','t1a'],['gateWalk','t1gates']].map(Object.freeze));
export const isWingTransfer=(from,to)=>wingTransferPairs.some(([a,b])=>(from===a&&to===b)||(from===b&&to===a));
export const transferEnd=id=>id==='gateWalk'?1:-1;
export const wingEnd=(id,dir)=>longWing[id].range[dir>0?1:0]-.16*dir;
const rect=(x,z,w,d)=>({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
const split=(a,b)=>{if(b-a<.03)return [];const n=Math.ceil((b-a)/9);return Array.from({length:n},(_,i)=>[a+(b-a)*i/n,a+(b-a)*(i+1)/n]);};
// Distinct original game art direction. These are not official tenant names
// or assertions about real gate themes; they make repeated extensions recognizable.
export const wingProfiles=Object.freeze({
 t1a:Object.freeze({seat:0x85725f,back:0x655749,trim:0xbba07c,floor:[0xd4cbba,0xe0d9cc],accent:0xa87b53,display:'工藝小展',sign:'#79583e',info:'從陶器、木作到旅行紀念品，欣賞台灣工藝的小型遊戲展覽。'}),
 t1gates:Object.freeze({seat:0x6f8a90,back:0x4f747b,trim:0x9fb6b1,floor:[0xc2d2cb,0xd6ded6],accent:0x507b78,display:'閱讀角',sign:'#38676a',info:'走累了就找個位置坐下，看看旅行途中可以閱讀的遊戲書刊。'}),
 gateWalk:Object.freeze({seat:0xa4877d,back:0x79665f,trim:0xd2bb9e,floor:[0xe2dcd4,0xf0e9dd],accent:0xb99778,display:'香氛選物展',sign:'#8b695b',info:'用不同香調感受旅途記憶。這裡是原創的遊戲展示區，不代表真實商家位置。'}),
 dPier:Object.freeze({seat:0x52748b,back:0x3e5a70,trim:0x89a7b7,floor:[0xb9c8d1,0xd3dee5],accent:0x527990,display:'航空小展',sign:'#2d5873',info:'候機時看看原創民航主題模型與旅遊意象，體驗機場的天空與遠方。'})
});
function create(id){
 const w=longWing[id],theme=wingProfiles[id], [lo,hi]=w.range,[a,b]=w.base,[z0,z1]=w.z;
 // Preserve every existing chunk's coordinate, identity and furniture.
 const [oldLo,oldHi]=w.previous;
 const pieces=[...split(oldLo,a),...split(b,oldHi),...split(lo,oldLo),...split(oldHi,hi)].map(([minX,maxX],i)=>{
  const x=(minX+maxX)/2,width=maxX-minX,door=w.sideDoor;
  const avoid=door&&Math.abs(x-door.x)<width/2+2.4;
  const seatZ=z1-1.02,shopZ=z0+.98;
  const seats=width<3.2||avoid&&door.dir>0?[]:[{x,z:seatZ,width:Math.min(3.5,width-.8)}];
  // Generic in-game retail, not a claim about current real-world tenants.
  const type=[{label:'旅行選物',key:'tpe-t1-travel'},{label:'旅途補給',key:'tpe-4f-snacks'},{label:'伴手禮',key:'east-gifts'}][Math.floor(i/2)%3];
  const title=w.letter+' 區'+type.label;
  const shop=width>=4.5&&i%2===0&&!avoid?{id:id+'-extension-shop-'+i,x,z:shopZ+1.1,h:'逛'+title,mapStoreName:title,
   shop:{key:type.key,title,door:{x,z:shopZ+1.05,dir:-1,half:1.8}}}:null;
  const belt=width>=6.7&&!avoid?{minX:minX+.65,maxX:maxX-.65,minZ:1.58,maxZ:2.56,dir:i%2?1:-1,speed:1.85}:null;
  const exhibit=!shop&&!avoid&&width>=5.0?{id:id+'-exhibit-'+i,x,z:z0+.68,width:1.82,depth:.65,point:{id:'fixture-public-info',fixtureId:id+'-exhibit-'+i,x,z:z0+1.77,h:w.letter+' 區 '+theme.display,info:theme.info,radius:1.05,mapLabel:theme.display}}:null;
  const blocks=[...(exhibit?[rect(exhibit.x,exhibit.z,exhibit.width,exhibit.depth)]:[]),...seats.map(s=>rect(s.x,s.z,s.width,.87)),...(shop?[rect(x,shopZ-.38,3.8,.78)]:[]),
   ...(belt?[rect(x,belt.minZ-.05,belt.maxX-belt.minX-.5,.10),rect(x,belt.maxZ+.05,belt.maxX-belt.minX-.5,.10)]:[])];
  return {id:i,minX,maxX,x,width,z0,z1,seats,shop,belt,exhibit,blocks,door};
 });
 return {pieces,points:pieces.flatMap(p=>p.shop?[p.shop]:[]),publicPoints:pieces.flatMap(p=>p.exhibit?[p.exhibit.point]:[]),blocks:pieces.flatMap(p=>p.blocks),belts:pieces.flatMap(p=>p.belt?[p.belt]:[])};
}
export const wingExtensions=Object.freeze(Object.fromEntries(wingIds.map(id=>[id,create(id)])));
export const extensionBlocked=(id,x,z)=>wingExtensions[id]?.blocks.some(b=>insideRect(b,x,z))??false;
export const extensionPoints=id=>wingExtensions[id]?.points??[];
export const extensionPublicPoints=id=>wingExtensions[id]?.publicPoints??[];
export const extensionBlocks=id=>wingExtensions[id]?.blocks??[];
export const extensionBelts=id=>wingExtensions[id]?.belts??[];
export function rideExtension(id,p,dt){
 const b=extensionBelts(id).find(b=>insideRect(b,p.x,p.z));return b?walkBelt(b,p,dt):p.x;
}
export const extensionHeight=(id,p)=>extensionBelts(id).some(b=>insideRect(b,p.x,p.z)) ? .08 : 0;
const visibleDistance=31;
export function updateLongWing(groups,x,firstPerson=false){
 for(const p of groups??[]){
  p.group.visible=x>=p.minX-visibleDistance&&x<=p.maxX+visibleDistance;
  if(p.overhead)p.overhead.visible=firstPerson;
 }
 for(const p of groups?.referenceRoofs??[])p.roof.visible=firstPerson&&x>=p.minX-visibleDistance&&x<=p.maxX+visibleDistance;
}
// Sampled 2019 street-view cues. They are deliberately restricted to the
// neighboring game gate-area pieces, not claimed across a full real pier.
const streetProfiles=Object.freeze({
 t1a:{gate:'A7',kind:'t1',floor:[0x8f8d87,0x95928b],edge:0xd1c6b3,fascia:0xf0e5d2},
 t1gates:{gate:'B5',kind:'t1',floor:[0x99948b,0xa39e92],edge:0xd0c6b6,fascia:0xf1e4cc},
 gateWalk:{gate:'C4',kind:'c',floor:[0xd9b66e,0xdfbe7c],edge:0xcda367,fascia:0xc94b39},
 dPier:{gate:'D5',kind:'d',floor:[0xb9bdba,0xc5c8c2],edge:0x989d99,fascia:0xf4f1e6}
});
function sampleCenter(id){return verifiedGateLayout[id].find(p=>p.label===streetProfiles[id].gate).x;}
function streetOverhead(id,{T,g,box},minX,maxX,z0,z1){
 const {kind}=streetProfiles[id],L=maxX-minX,x=(minX+maxX)/2,mid=(z0+z1)/2,W=z1-z0;
 const roof=new T.Group();roof.name='TPE street · '+streetProfiles[id].gate+' ceiling';roof.visible=false;g.add(roof);
 const c=(...a)=>box(roof,...a);
 if(kind==='d'){
  c(0xf1ede6,x,3.73,mid,L,.13,W-.15).name='D5 · flat pale ceiling';
  for(const z of [z0+.55,mid,z1-.55])c(0xfff7e9,x,3.64,z,L-.14,.048,.13,true);
  for(let xx=minX+1;xx<maxX;xx+=2.8)c(0xf6f1e5,xx,3.60,mid,1.60,.036,.24,true);
 }else{
  const tiles=kind==='c'?10:6,step=W/tiles;
  const profile=z=>kind==='c'?3.42+1.10*Math.sin((z-z0)/W*Math.PI):3.34+.63*Math.sin(Math.abs(z-mid)/(W*.5)*Math.PI);
  for(let i=0;i<tiles;i++){
   const za=z0+i*step,zb=za+step,ya=profile(za),yb=profile(zb),zz=(za+zb)/2,yy=(ya+yb)/2;
   const panel=c(kind==='c'?0xd6b68b:0xe6d7bc,x,yy,zz,L,.075,Math.hypot(step,yb-ya)-.01);
   panel.rotation.x=-Math.atan2(yb-ya,step);panel.name=kind==='c'?'C4 · timber vault':'T1 · curved soffit';
   for(let xx=minX+1;xx<maxX;xx+=2.65){
    const rib=c(kind==='c'?0xf1dfc5:0x82a8ed,xx,yy-.085,zz,.075,.045,Math.hypot(step,yb-ya),kind==='t1');
    rib.rotation.x=-Math.atan2(yb-ya,step);
   }
  }
  if(kind==='t1')c(0xd2c5b1,x,3.35,mid,L,.14,.82).name='T1 · central ceiling spine';
  if(kind==='c')for(const z of [z0+.58,z1-.58])c(0xffe7b2,x,3.19,z,L,.05,.10,true);
 }
 return roof;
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
 const room=wingExtensions[id],theme=wingProfiles[id];if(!room)return [];
 const out=[],glass=new T.MeshBasicMaterial({color:0x92bdd0,transparent:true,opacity:.19,side:T.DoubleSide,depthWrite:false});
 const style=streetProfiles[id],centre=sampleCenter(id),base=longWing[id].base;
 // Recreate the observed segment even if it is part of the original core;
 // it is not another playable room. Only elevated scenery is introduced.
 const a=Math.max(base[0],centre-4.6),b=Math.min(base[1],centre+4.6),[z0,z1]=longWing[id].z;
 out.referenceRoofs=b>a?[{minX:a,maxX:b,roof:streetOverhead(id,{T,g,box},a,b,z0,z1)}]:[];
 if(id==='gateWalk'){
  // Adjacent C5–C4 sampled segment; legacy C5 art at its own coordinates
  // is retained for save and interaction compatibility.
  const c5=verifiedGateLayout[id].find(p=>p.label==='C5').x,lo=c5-3.5,hi=Math.min(c5+3.5,a);
  if(hi>lo)out.referenceRoofs.push({minX:lo,maxX:hi,roof:streetOverhead(id,{T,g,box},lo,hi,z0,z1)});
 }
 for(const p of room.pieces){
  const group=new T.Group();group.name='TPE · '+longWing[id].letter+' '+theme.display+' section '+p.id;g.add(group);out.push({...p,group});
  const c=(...a)=>box(group,...a),{x,width,z0,z1,minX,maxX}=p,depth=z1-z0,mid=(z0+z1)/2;
  const sampled=Math.abs(x-centre)<=width/2+4.6;
  if(sampled)out.at(-1).overhead=streetOverhead(id,{T,g:group,box},minX,maxX,z0,z1);
  c(0x667983,x,-.36,mid,width,.69,depth);
  for(let i=0;i<Math.ceil(width/2);i++)for(let j=0;j<Math.ceil(depth/2);j++){
   const a=minX+i*2,b=Math.min(maxX,a+2),z=z0+j*2,t=Math.min(z1,z+2);
   const aisle=(z+t)/2>z0+depth*.19&&(z+t)/2<z1-depth*.19;
   const color=sampled?(aisle?style.floor[(i+j)%2]:style.edge):theme.floor[(i+j)%2];
   markStaticFloor(c(color,(a+b)/2,-.047,(z+t)/2,b-a-.014,.104,t-z-.014));
  }
  for(const z of [z0-.045,z1+.045])frontage(p,z,(a,b)=>{
   const q=(a+b)/2,L=b-a;
   c(0x8a9ea8,q,.13,z,L,.26,.15);
   c(0x9baeb5,q,3.15,z,L,.17,.16);
   const pane=new T.Mesh(new T.PlaneGeometry(L,2.75),glass);pane.name="TPE long wing glazing";pane.position.set(q,1.65,z);group.add(pane);
   for(let m=a+.06;m<b;m+=2.1)c(0x768e9b,m,1.68,z,.085,3.32,.13);
  });
  c(theme.trim,x,3.18,z0+.57,width,.12,.91);
  // Thin floor inlay (above tile surface), no obstacle or flashing animation.
  c(theme.accent,x,.014,z0+.36,Math.max(.10,width-.05),.008,.13).name='Wing identity floor inlay';
  c(0xe9f4f3,x,3.09,z0+1.0,width-.26,.05,.11,true);
  c(theme.trim,x,3.12,z1-.17,width-.18,.15,.34);
  c(0xe4e5d8,x,3.03,z1-.17,width-.35,.04,.17,true);
  for(const s of p.seats)for(let k=0,n=Math.max(1,Math.floor((s.width+.09)/.78));k<n;k++){
   const cx=s.x+(k-(n-1)/2)*.78;
   markSeat(c(theme.seat,cx,.43,s.z,.69,.15,.66),Math.PI);
   c(theme.back,cx,.70,s.z+.28,.69,.38,.10);
   c(0x71838b,cx,.19,s.z,.12,.38,.48);
  }
  if(p.shop){
   const s=p.shop,zz=s.z-1.43;
   c(theme.back,x,1.25,zz,4.15,2.46,.21);
   c(sampled?style.fascia:theme.trim,x,2.36,s.z-.32,4.15,.32,1.64);
   // A lit, open storefront rather than a wall across the door. These are
   // game shop IDs, not a claim that an archived brand still trades here.
   if(sampled){
    c(0xffedc7,x,2.18,s.z+.33,4.03,.055,.12,true);
    for(const off of [-1.88,1.88]){
     c(0x705d4b,x+off,1.25,zz+.12,.12,2.30,.15);
     c(0xfff0d6,x+off,1.25,zz+.23,.055,2.16,.05,true);
    }
    for(const dx of [-1.06,1.06])for(const y of [.56,1.08,1.60]){
     c(0xe1cdb3,x+dx,y,zz+.16,.85,.06,.29);
     c(0xd0a078,x+dx,y+.14,zz+.15,.32,.22,.20);
    }
   }
   sign(group,s.mapStoreName,x,2.48,s.z+.55,3.5,theme.sign);
   for(let k=-1;k<=1;k++){c(0xc8a886,x+k*1.15,.65,zz+.2,.99,.10,.38);c(0xe8dbbd,x+k*1.15,.85,zz+.2,.28,.27,.27);}
  }else if(p.exhibit){
   const e=p.exhibit,zz=e.z;
   c(theme.back,e.x,.42,zz,e.width,.84,e.depth).name='Wing exhibit footprint';
   c(theme.trim,e.x,.87,zz,e.width,.09,e.depth);
   for(let i=0;i<4;i++){
    const px=e.x-.62+i*.41;
    if(id==='t1gates')c([0xb9a58f,0x577c88,0xd8c8ae,0x718a79][i],px,1.08,zz,.19,.37,.33);
    else if(id==='gateWalk'){
     c([0xd9c6a4,0xabc7be,0xb3a2c1,0xdfbdab][i],px,1.04,zz,.22,.25,.21);
     c(0xd7c9b4,px,1.20,zz,.12,.08,.12);
    }else if(id==='t1a'){
     const block=c([0xae845e,0xc5a47a,0x839c8e,0xa88d6f][i],px,1.08,zz,.22,.36,.24);block.rotation.y=i*.22;
    }else{
     c(0xe6edec,px,1.03,zz,.15,.10,.42);const wing=c(0xc4d8e0,px,1.02,zz,.33,.035,.14);wing.rotation.y=.15;
    }
   }
   sign(group,longWing[id].letter+' 區 · '+theme.display,e.x,2.15,zz+.02,2.2,theme.sign);
  }else sign(group,longWing[id].letter+' 區 · 候機休息',x,2.69,z0+1,3.25,theme.sign);
  if(p.belt){
   const b=p.belt,L=b.maxX-b.minX,C=(b.minX+b.maxX)/2,Z=(b.minZ+b.maxZ)/2;
   c(0x405a63,C,.036,Z,L,.08,b.maxZ-b.minZ);
   for(let m=b.minX+.12;m<b.maxX;m+=.34)c(0x697b80,m,.083,Z,.045,.018,.89);
   for(let m=b.minX+1.1;m<b.maxX-.8;m+=3.1){
    c(0xb6d4ce,m,.107,Z,.50,.013,.055).name='Walkway travel direction';
    for(const side of [-1,1]){const edge=c(0xb6d4ce,m+b.dir*.17,.107,Z+side*.105,.31,.013,.055);edge.rotation.y=side*b.dir*.70;edge.name='Walkway travel direction';}
   }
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
