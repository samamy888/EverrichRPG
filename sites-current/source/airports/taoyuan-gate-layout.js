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
  actionZ:.25
 })))];
})));
export const gateInfoPoints=id=>(verifiedGateLayout[id]??[])
 .filter(p=>p.label!=='C5') // existing boarding quest agent serves this game gate
 .map(p=>({id:'fixture-tpe-gate',gateLabel:p.label,terminal:p.terminal,x:p.x,z:p.actionZ,radius:.95,h:'查看 '+p.label+' 候機區',mapHidden:true}));
