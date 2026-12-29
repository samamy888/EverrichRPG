// Shared GAME coordinate relation for the public 3F/4F atrium. The two rooms
// still load separately, and the existing paired game escalator is unchanged.
// This is not a surveyed building model or official facility placement.
import {t2PublicEscalator} from './taoyuan-public-vertical.js';
const {lower,upper}=t2PublicEscalator;
export const publicStack=Object.freeze({height:3.42,offsetX:lower.x-upper.x,offsetZ:lower.z-upper.z});
export const upperToLower=(x,z)=>({x:x+publicStack.offsetX,z:z+publicStack.offsetZ});
export const lowerToUpper=(x,z)=>({x:x-publicStack.offsetX,z:z-publicStack.offsetZ});
const clipped=(x,z,w,d,b)=>{
 const left=Math.max(x-w/2,b.minX),right=Math.min(x+w/2,b.maxX),top=Math.max(z-d/2,b.minZ),bottom=Math.min(z+d/2,b.maxZ);
 return right-left>.05&&bottom-top>.05?{x:(left+right)/2,z:(top+bottom)/2,w:right-left,d:bottom-top}:null;
};
// The same slab boundaries used by 4F's real collisions are visible from 3F.
export function buildUpperGalleryEcho(c,upperSpace,lowerBounds){
 const y=publicStack.height;
 for(const f of upperSpace.solids.filter(s=>s.kind==='floor')){
  const p=upperToLower(f.x,f.z),a=clipped(p.x,p.z,f.width,f.depth,lowerBounds);
  if(!a)continue;
  c(0xcad6d4,a.x,y-.16,a.z,a.w,.31,a.d).name='4F gallery slab above 3F';
  c(0x8babb6,a.x,y-.30,a.z,a.w,.055,a.d).name='4F gallery underside';
 }
 const v=upperSpace.solids.find(s=>s.id==='atrium-void');
 if(!v)return;
 const q=upperToLower(v.x,v.z);
 for(const side of [-1,1]){
  const x=q.x+side*v.width/2;
  if(x>lowerBounds.minX&&x<lowerBounds.maxX)c(0x7498a7,x,y+.47,q.z,.055,.94,v.depth).name='4F void balustrade above 3F';
  const z=q.z+side*v.depth/2;
  if(z>lowerBounds.minZ&&z<lowerBounds.maxZ)c(0x7498a7,q.x,y+.47,z,v.width,.94,.055).name='4F void balustrade above 3F';
 }
}
// A lower-floor scenic echo uses the actual game hall bank data; not a second
// traversable space. Clip it inside the real 4F void, below the walk surface.
export function buildHallBelowVoid(c,upperSpace,hall){
 const v=upperSpace.solids.find(s=>s.id==='atrium-void');if(!v)return;
 const b={minX:v.x-v.width/2,maxX:v.x+v.width/2,minZ:v.z-v.depth/2,maxZ:v.z+v.depth/2},y=-publicStack.height;
 c(0xd6dfe0,v.x,y-.06,v.z,v.width,.12,v.depth).name='3F hall below 4F void';
 for(let x=b.minX+1;x<b.maxX-.03;x+=1.8)c(0xb4c6ca,x,y+.006,v.z,.035,.008,v.depth);
 for(let z=b.minZ+1;z<b.maxZ-.03;z+=1.8)c(0xb4c6ca,v.x,y+.006,z,v.width,.008,.035);
 for(const bank of hall.banks){
  const p=lowerToUpper(bank.x,bank.z),a=clipped(p.x,p.z,hall.bankHalfWidth*2,hall.bankHalfDepth*2,b);
  if(!a)continue;
  c(0x3f5964,a.x,y+.42,a.z,a.w,.84,a.d).name='3F check-in bank below 4F';
  c(0xa9bac0,a.x,y+.88,a.z,a.w,.105,a.d);
  for(let x=a.x-a.w/2+.32;x<a.x+a.w/2-.18;x+=.85)c(0x263f50,x,y+1.08,a.z,.36,.22,.1);
 }
}

// Public and airside spaces retain separate scene IDs. These game plotting
// rectangles express their relation to the lower terminal, not exact dimensions.
export const t2UpperMapLayout=Object.freeze({
 dining:Object.freeze({originX:153,originY:245,width:356,height:210}),
 deck:Object.freeze({originX:238,originY:137,width:184,height:53,bounds:Object.freeze({minX:-2.02,maxX:9.62,minZ:-5.49,maxZ:-2.92})}),
 garden:Object.freeze({originX:516,originY:77,width:119,height:112,bounds:Object.freeze({minX:-10.2,maxX:10.2,minZ:-5.35,maxZ:5.35})})
});
const normalize=(p,lo,hi)=>Number.isFinite(p)?Math.max(0,Math.min(1,(p-lo)/(hi-lo))):.5;
export const t2SpecialUpperProject=(id,p)=>{
 const m=id==='atriumDeck'?t2UpperMapLayout.deck:id==='garden'?t2UpperMapLayout.garden:null;
 if(!m)return null;
 return {x:m.originX+m.width*normalize(p?.x,m.bounds.minX,m.bounds.maxX),y:m.originY+m.height*normalize(p?.z,m.bounds.minZ,m.bounds.maxZ)};
};
