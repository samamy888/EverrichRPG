import {longWing} from './taoyuan-long-wings.js';
import {markSeat} from '../engine/seat-interaction.js';
// Gameplay dimensions. Preserve the existing centre aisle and exhibit positions.
const make=(x,minZ,maxZ)=>Object.freeze({minX:-x,maxX:x,minZ,maxZ});
export const t2CorridorBounds=Object.freeze({
 terminal:make(13.1,-5.65,7.9),
 gateWalk:make(longWing.gateWalk.range[1],-4.5,7.15)
});
export const t2CorridorEdges=Object.freeze(Object.fromEntries(Object.entries(t2CorridorBounds).map(([id,b])=>[id,
 Object.freeze({side:b.maxX-.16,front:b.maxZ-.16})])));
export const t2SeatBays=Object.freeze({
 terminal:Object.freeze([[-9.64,6.35],[9.44,6.35]].map(Object.freeze)),
 gateWalk:Object.freeze([[-12.2,5.90],[-5.68,5.90],[7.30,5.90],[13.18,5.90]].map(Object.freeze))
});
export const corridorSeatBlocks=Object.freeze(Object.fromEntries(Object.entries(t2SeatBays).map(([id,bays])=>[id,
 Object.freeze(bays.map(([x,z])=>Object.freeze({minX:x-1.43,maxX:x+1.43,minZ:z-.41,maxZ:z+.41}))) ])));

export function dressCorridorExpansion(id,{g,box,sign}){
 const b=id==='gateWalk'?make(18,-4.5,7.15):t2CorridorBounds[id],width=b.maxX-b.minX,depth=b.maxZ-b.minZ;
 const c=(...args)=>box(g,...args);
 // The new slab fills out the existing scene; old tile and inlay art layers
 // remain just above this continuation wherever they already existed.
 c(0x697c86,0,-.49,(b.maxZ+b.minZ)/2,width+.44,.68,depth+.35).name='T2 · retail expanded slab';
 for(let x=b.minX;x<b.maxX;x+=2)for(let z=b.minZ;z<b.maxZ;z+=2){
  const w=Math.min(2,b.maxX-x),d=Math.min(2,b.maxZ-z);
  c((Math.round((x+z-b.minX-b.minZ)/2)%2)?0xc8d1d1:0xc1cecf,x+w*.5,-.053,z+d*.5,w-.018,.100,d-.018);
 }
 for(const side of [-1,1]){
  // Quiet glazed end bays join the old long rear wall to the longer floor.
  const w=id==='terminal'?2.95:3.13,x=side*(b.maxX-w*.5),z=id==='terminal'?-6.47:-4.81;
  c(0xb1c7ce,x,2.10,z,w,2.68,.11);
  c(0x72909a,x,.43,z,w,.72,.20);
  c(0x879fa6,x,3.49,z,w,.12,.23);
  for(const u of [-.47,0,.47])c(0x859da5,x+w*u,1.97,z+.077,.077,3.07,.12);
 }
 const bandZ=id==='terminal'?5.47:4.96;
 c(0xa8b8b9,0,.011,bandZ,width-.83,.020,.069);
 for(const [x,z] of t2SeatBays[id]){
  c(0xbcc3ba,x,.011,z,3.09,.018,1.34);
  for(const side of [-1,1])c(0x667b82,x+side*1.10,.23,z,.11,.41,.37);
  for(const dx of [-1.02,-.34,.34,1.02]){
   markSeat(c(0x526f78,x+dx,.437,z,.61,.118,.59),Math.PI).name='TPE · inset waiting seat';
   c(0x6d8787,x+dx,.626,z+.235,.61,.37,.115);
  }
 }
 if(id==='terminal'){
  sign(g,'← 中庭・D 區',-10.87,2.51,-1.89,2.43,'#244963');
  sign(g,'C 區候機 →',10.84,2.51,-1.89,2.88,'#244963');
 }else sign(g,'往中央免稅中庭',15.30,2.53,-1.86,3.33,'#244963');
}
