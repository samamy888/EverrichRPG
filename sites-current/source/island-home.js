import {t2ArrivalTaxi} from './airports/taoyuan-arrivals.js';
import {tpeMeetingHall} from './airports/taoyuan-journey.js';
import {t1Curb,t1CurbTaxi} from './airports/taoyuan-t1-curb.js';
// The home trip is a local game action, not an actual ride booking.
const taxi=(x,z)=>Object.freeze({id:'island-home-taxi',x,z,radius:1.56,h:'搭計程車'});
const stops=(...entries)=>Object.freeze(entries);
export const khhDepartureTaxiBays=Object.freeze([
 Object.freeze({model:'altis',label:'ALTIS',x:-7.37,z:3.60,width:4.52,depth:2.00,paint:0xe0bd4b}),
 Object.freeze({model:'cross',label:'COROLLA CROSS',x:7.77,z:3.60,width:4.52,depth:2.00,paint:0xe0bd4b}),
]);
const homeTaxis=Object.freeze({'khh-curb':stops(...khhDepartureTaxiBays.map(b=>taxi(b.x,1.52))),'khh-pickup':stops(taxi(6,.77)),'hq-street':stops(taxi(9.6,4.36)),plaza:stops(taxi(7.4,2.12)),[t1Curb]:stops(taxi(t1CurbTaxi.x,t1CurbTaxi.z)),[tpeMeetingHall]:stops(taxi(t2ArrivalTaxi.x,t2ArrivalTaxi.z)),'starter-island':stops(taxi(3.52,-.87))});
export const islandTaxiStopsFor=zone=>Object.hasOwn(homeTaxis,zone)?homeTaxis[zone]:[];
export const islandTaxiFor=zone=>islandTaxiStopsFor(zone)[0]??null;
export const canUseIslandHome=state=>state?.profilePhase==='settled';
export const isIslandHome=state=>canUseIslandHome(state)&&state.islandHome===true;
// Home/tutorial bootstrap takes precedence over any saved airport map jump.
// Resolve the ordinary airport route only when neither resume target applies.
export function resolveBootDestination({bootstrapIsland,restoredMapZone,route}){
 return bootstrapIsland?'starter-island':restoredMapZone??route().destination;
}
export function enterIslandHome(state,zone){
 if(!canUseIslandHome(state)||isIslandHome(state)||!islandTaxiFor(zone))return false;
 state.islandHome=true;
 return true;
}
export function leaveIslandHome(state,target,airports){
 if(!isIslandHome(state)||!target||!airports.some(a=>a.id===target.id&&a.zone===target.zone))return false;
 delete state.islandHome;
 return true;
}

export const districtDestinations=Object.freeze([
 {id:'khh-curb',name:'高雄機場 · 3F 下車區',area:'khh'},
 {id:'plaza',name:'桃園機場 · 二航 3F 下車區',area:'tpe'},
 {id:'hq-street',name:'昇恆昌總部 · 1F 室外',area:'everrich-hq'},
 {id:'starter-island',name:'初始之島',area:'starter-island'},
].map(Object.freeze));
const taxiArea=zone=>(zone===t1Curb||zone===tpeMeetingHall)?'tpe':zone==='khh-pickup'?'khh':districtDestinations.find(d=>d.id===zone)?.area;
export function taxiChoices(zone){
 const area=taxiArea(zone);
 return islandTaxiFor(zone)&&area?districtDestinations.filter(d=>d.area!==area):[];
}
export function atTaxiStop(zone,position){
 return !!position&&islandTaxiStopsFor(zone).some(p=>Math.hypot(position.x-p.x,position.z-p.z)<p.radius);
}
export function taxiTrip(state,from,to,position){
 if(!canUseIslandHome(state)||!atTaxiStop(from,position)||!taxiChoices(from).some(d=>d.id===to))return false;
 if(to==='starter-island')return enterIslandHome(state,from);
 if(from==='starter-island'&&!isIslandHome(state))return false;
 delete state.islandHome;
 return true;
}
