import {t1ControlSpace} from './taoyuan-t1-control-space.js';
import {drawSpatialSolids} from '../engine/terminal-space.js';
const gold=0xa98c63,steel=0x9daeb2,glass=0xbad8df,ink=0x364f5b;
export function dressT1DepartureControl({g,box,sign}){
 const c=(...args)=>box(g,...args);
 drawSpatialSolids(t1ControlSpace,{g,box});
 for(const s of t1ControlSpace.solids.filter(s=>s.kind==='floor')){
  for(let x=s.x-s.width/2+.46;x<s.x+s.width/2;x+=.92)c(0xc7cbc6,x,.002,s.z,.012,.011,s.depth);
  for(let z=s.z-s.depth/2+.48;z<s.z+s.depth/2;z+=.96)c(0xc7cbc6,s.x,.002,z,s.width,.011,.013);
 }
 // Stepped outline and paired glass stems, rather than one rectangular hall.
 for(const z of [-12,12])for(const x of [2.67,8.94]){
  c(glass,x,1.43,z,.14,2.76,5.82);
  for(const dz of [-2,0,2])c(steel,x,1.49,z+dz,.23,2.99,.15);
 }
 for(const x of [-11.3,-7.1,-2.9,1.3,11.25])for(const z of [-8.9,8.9]){
  c(glass,x,1.42,z,3.95,2.8,.145);
  c(steel,x+1.97,1.47,z,.12,2.94,.18);
  c(steel,x,3.05,z,4.03,.11,.19);
  c(0xefe6c6,x,3.034,z+.13,3.42,.03,.079,true);
 }
 for(const {x,z,toX,toZ} of t1ControlSpace.paths){
  const m=c(gold,(x+toX)/2,.025,(z+toZ)/2,.09,.018,Math.hypot(x-toX,z-toZ));
  m.rotation.y=Math.atan2(toX-x,toZ-z);
 }
 for(const [i,q] of t1ControlSpace.fixtures.entries()){
  const label=['出境安檢 · Security','證照查驗 · Immigration','旅行選物 · Travel Shop'][i];
  sign(g,label,q.npcFoot.x,2.35,q.npcFoot.z-.53,i===2?3.45:4.20,'#314e5a');
  if(i===2)for(let n=0;n<5;n++){
   c([0xcdbba0,0x9abfae,0xbba6a0][n%3],q.x-1+n*.48,1.11,q.npcFoot.z-.52,.25,.37,.20);
  }else{
   for(const dx of [-1.37,0,1.37])c(ink,q.x+dx,1.04,q.npcFoot.z-.61,.34,.24,.12);
  }
 }
 sign(g,'↑ A 區候機 · A Gates',5.8,2.66,-7.75,3.6,'#274e63');
 sign(g,'↓ B 區候機 · B Gates',5.8,2.66,7.9,3.6,'#274e63');
 sign(g,'← 1F 報到 · Check-in',-10.45,2.62,-.4,3.45,'#294e63');
}
