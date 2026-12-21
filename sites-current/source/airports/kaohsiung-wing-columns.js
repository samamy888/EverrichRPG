import {khhGateNumbers,khhGatePlacement} from './kaohsiung-gates.js';
import {retailFor} from './kaohsiung-retail.js';
import {concourseDepth} from './kaohsiung-wing-layout.js';

// The walkable game model follows the public panorama's structural rhythm,
// not a measured terminal drawing. Put a post in solid space between bays.
export const wingColumnFootprint=.52;
const clearance=wingColumnFootprint/2+.12;
export function wingColumnKeepouts(id){
 return [
  ...khhGateNumbers(id).map(n=>khhGatePlacement(id,n)).filter(p=>p.side===-1)
    .map(({x,n})=>({min:x-2.61-clearance,max:x+2.61+clearance,gate:n})),
  ...retailFor(id).filter(p=>p.dir<0).map(({x,w,key})=>({min:x-w/2-clearance,max:x+w/2+clearance,store:key})),
 ];
}
export function wingColumnPlan(id,bounds){
 const keep=wingColumnKeepouts(id),columns=[];
 const z=Math.max(bounds.minZ+.32,-4.98-concourseDepth.windowRetail);
 const clear=x=>x>bounds.minX+.35&&x<bounds.maxX-.35&&
  keep.every(o=>x<=o.min||x>=o.max)&&columns.every(o=>Math.abs(x-o.x)>=2.15);
 // Prefer original column axes where possible, otherwise slide to the nearest
 // unobstructed bay seam, preserving the open shop and gate apertures.
 for(let nominal=bounds.minX+1.45;nominal<bounds.maxX;nominal+=6.52){
  const candidates=[nominal,...keep.flatMap(o=>[o.min-.036,o.max+.036])]
   .filter(x=>Math.abs(x-nominal)<=3.05).sort((a,b)=>Math.abs(a-nominal)-Math.abs(b-nominal));
  const x=candidates.find(clear);
  if(x!==undefined)columns.push({x,z});
 }
 return columns;
}
export const wingColumnBlocks=(id,bounds)=>wingColumnPlan(id,bounds).map(({x,z})=>{
 const r=wingColumnFootprint/2;
 return {minX:x-r,maxX:x+r,minZ:z-r,maxZ:z+r};
});
