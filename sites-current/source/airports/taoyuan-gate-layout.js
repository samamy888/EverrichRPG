// The order is confirmed by the official public indoor map, T1/T2 3F.
// Positions are compressed game-space approximations, not navigation or surveyed
// measurements. T1 endpoint clusters and lower waiting rooms need further
// confirmation; no fictitious numbered gates are added from those clusters.
import {calibratedWings} from './taoyuan-scale.js';
const layout=Object.freeze({
 dPier:[['D10',46],['D9',39],['D8',30],['D7',20],['D6',10],['D5',0],['D4',-12],['D3',-22],['D2',-32],['D1',-40]],
 gateWalk:[['C10',-38],['C9',-29],['C8',-19],['C7',-9],['C6',0],['C5',10],['C4',20],['C3',30],['C2',40],['C1',48]],
 t1a:[['A9',-52],['A8',-32.5],['A7',-21],['A6',-10],['A5',2]],
 t1gates:[['B7',-27.5],['B6',-15.5],['B5',-4.2],['B4',7.2]]
});
export const verifiedGateLayout=Object.freeze(Object.fromEntries(Object.entries(layout).map(([id,rows])=>{
 const w=calibratedWings[id],z=.25;
 return [id,Object.freeze(rows.map(([label,x])=>Object.freeze({
  id:label.toLowerCase(),label,x,z,kind:'gate-area',width:1.50,terminal:w.terminal,floor:'3F',
  // Gate info stays in the unobstructed aisle, not inside modelled furniture.
  actionZ:.25,supportZ:((id==='gateWalk'||id==='dPier')&&Math.abs(x)<2)?w.z[0]-.03:w.z[1]+.03
 })))];
})));
export const gateInfoPoints=id=>(verifiedGateLayout[id]??[])
 .filter(p=>p.label!=='C5') // existing boarding quest agent serves this game gate
 .map(p=>({id:'fixture-tpe-gate',gateLabel:p.label,terminal:p.terminal,x:p.x,z:p.actionZ,radius:.95,h:'查看 '+p.label+' 候機區',mapHidden:true}));


export function buildVerifiedGateSign({g,box,sign,p,height=2.66}){
 const {x,z,label,supportZ}=p;
 box(g,0x315969,x,height,z,1.68,.46,.14).name='WAYFINDING · '+label;
 const front=sign(g,label,x,height,z+.09,1.46,'#24465b',{plain:true,fontSize:92,aspect:4});
 const back=sign(g,label,x,height,z-.09,1.46,'#24465b',{plain:true,fontSize:92,aspect:4});
 if(back?.rotation)back.rotation.y=Math.PI;
 if(front?.scale)front.scale.y=.92;
 if(Number.isFinite(supportZ)){
  box(g,0x8a9ba3,x,3.08,(z+supportZ)/2,.078,.085,Math.abs(supportZ-z));
  box(g,0x9cabb0,x,1.54,supportZ,.10,3.08,.10);
  for(const dx of [-.52,.52]){
   box(g,0x8a9ba3,x+dx,2.99,z,.05,.19,.05);
  }
  box(g,0x8a9ba3,x,3.07,z,1.22,.085,.095);
 }
 if(back?.scale)back.scale.y=.92;
 // Low-contrast flat marker remains readable from the oblique camera without
 // creating an invisible obstacle or protruding into the aisle.
 const floor=sign(g,label,x,.079,z-.8,1.05,'#365761',{plain:true,fontSize:92,aspect:4});
 if(floor?.rotation)floor.rotation.x=-Math.PI/2;
 box(g,0x9faeae,x,.04,z-.8,1.12,.022,.34);
 box(g,0xd1b478,x,.035,z-.52,1.14,.018,.05);
}
