// Original game junctions anchored to the authored portal registry. Their
// flared gallery floors, wall-mounted signs and map cues are not surveyed.
import {taoyuanDoors} from './taoyuan-doors.js';
import {worldAt} from '../engine/passages.js';
const zones=new Set(['atrium','dPier','gateWalk']);
export function galleryEntries(zone){
 if(!zones.has(zone))return [];
 return taoyuanDoors[zone].filter(p=>p.pair?.startsWith('t2-central-')).map(p=>{
  // D remains conservative next to the moving walkway and seating bays.
  const depth=zone==='dPier'?2.6:zone==='gateWalk'?3.9:3.6;
  const slices=Array.from({length:6},(_,i)=>{
   const along=(i+.5)*depth/6,half=p.width+.18+i*.21;
   return {center:worldAt(p,-along),along,half,depth:depth/6};
  });
  return {portal:p,depth,slices};
 });
}
export function galleryShape(entry,project){
 const {portal:p,slices,depth}=entry;
 const a=[worldAt(p,-.05,-p.width-.18),...slices.map(s=>worldAt(p,-s.along,-s.half)),worldAt(p,-depth,-slices.at(-1).half)];
 const b=[worldAt(p,-depth,slices.at(-1).half),...slices.slice().reverse().map(s=>worldAt(p,-s.along,s.half)),worldAt(p,-.05,p.width+.18)];
 return [...a,...b].map((q,i)=>{const v=project(q.x,q.z);return(i?'L':'M')+v.x+' '+v.y}).join(' ')+'Z';
}
export function buildJunctionGallery(zone,{g,box,sign}){
 for(const e of galleryEntries(zone)){
  const {portal:p,slices,depth}=e,alongX=p.axis==='x';
  for(const s of slices){
   const q=s.center;
   box(g,0xb3c4c6,q.x,.014,q.z,alongX?s.depth:s.half*2,.018,alongX?s.half*2:s.depth).name='TPE gallery floor';
   for(const side of [-1,1]){
    const r=worldAt(p,-s.along,side*(s.half-.065));
    box(g,0x718f98,r.x,.028,r.z,alongX?s.depth:.055,.014,alongX?.055:s.depth);
   }
  }
  // The widened physical portal already supplies shared collision and frame.
  // Low wayfinding mat is walk-through, never introduces a blocker.
  const q=worldAt(p,-depth*.55);
  const mat=sign(g,zone==='atrium'?(p.to==='dPier'?'D 區':'C 區'):'中央免稅中庭',q.x,.045,q.z,1.7,'#456975');
  if(mat?.rotation)mat.rotation.x=-Math.PI/2;
 }
}
