// Shared world-space input for procedural rooms, map projections and navigation.
// Units are game units; authors document when public references do not establish scale.
import {door,worldAt} from './passages.js';

const finite=Number.isFinite;
const limit=(x,a,b)=>Math.max(a,Math.min(b,x));
const inside=(b,x,z)=>x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ;
const part=(v,a,b)=>finite(v)?limit((v-a)/(b-a),0,1):.5;
const freezeAll=rows=>Object.freeze(rows.map(r=>Object.freeze({...r})));

export function defineTerminalSpace({id,floor,bounds,solids=[],fixtures=[],portals=[],paths=[],map={}}){
 const b=Object.freeze({...bounds});
 if(!id||!floor||![b.minX,b.maxX,b.minZ,b.maxZ].every(finite)||b.minX>=b.maxX||b.minZ>=b.maxZ)throw new Error('Invalid terminal bounds: '+id);
 const mats=freezeAll(solids);
 const blocks=Object.freeze(mats.filter(m=>m.collision!==false).map(m=>{
  if(![m.x,m.z,m.width,m.depth].every(finite)||m.width<=0||m.depth<=0)throw new Error('Invalid terminal solid: '+id);
  return Object.freeze({minX:m.x-m.width/2,maxX:m.x+m.width/2,minZ:m.z-m.depth/2,maxZ:m.z+m.depth/2});
 }));
 const items=freezeAll(fixtures),byId=new Map(items.map(p=>[p.id,p]));
 if(byId.size!==items.length||items.some(p=>!p.id||![p.x,p.z].every(finite)))throw new Error('Invalid terminal fixture: '+id);
 const links=Object.freeze(portals.map(({id:link,to,edge,dir,axis,center,kind,landing,...spec})=>{
  if(!link||!to||!['x','z'].includes(axis)||![-1,1].includes(dir)||![edge,center].every(finite))throw new Error('Invalid terminal portal: '+id);
  return Object.freeze({...door(id,to,edge,dir,axis,center,kind,landing),...spec,id:link});
 }));
 const {originX=0,originY=0,width=1,height=1,reverseX=false,reverseZ=false,swapAxes=false}=map;
 function project(x,z){
  const u=part(x,b.minX,b.maxX),v=part(z,b.minZ,b.maxZ);
  const a=swapAxes?v:u,c=swapAxes?u:v;
  return {x:originX+(reverseX?1-a:a)*width,y:originY+(reverseZ?1-c:c)*height};
 }
 return Object.freeze({id,floor,bounds:b,solids:mats,blocks,fixtures:items,fixture:n=>byId.get(n),portals:links,paths:freezeAll(paths),project,
  projectPortal:(p,offset=0)=>{const q=worldAt(p,offset);return project(q.x,q.z);},
  blocked:(x,z)=>blocks.some(o=>inside(o,x,z)),
  contains:(x,z)=>x>=b.minX&&x<=b.maxX&&z>=b.minZ&&z<=b.maxZ});
}

export function drawSpatialSolids(space,{g,box}){
 for(const s of space.solids){
  if(s.render===false)continue;
  const h=s.height??.85;
  const mesh=box(g,s.color??0x82929a,s.x,(s.y??0)+h/2,s.z,s.width,h,s.depth);
  if(s.id)mesh.name=s.id;
 }
}

export function svgSpaceRect(space,solid){
 const a=space.project(solid.x-solid.width/2,solid.z-solid.depth/2);
 const b=space.project(solid.x+solid.width/2,solid.z+solid.depth/2);
 return {x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),width:Math.abs(a.x-b.x),height:Math.abs(a.y-b.y)};
}
