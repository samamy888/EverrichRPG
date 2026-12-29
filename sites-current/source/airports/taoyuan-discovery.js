// Optional authored RPG exploration, independent of flight and access quests.
import {extensionPublicPoints,wingProfiles} from './taoyuan-long-wings.js';
export const tpeDiscoveryCatalog=Object.freeze([
 {zone:'t1a',letter:'A',title:'工藝探索章',color:'#c29c73'},
 {zone:'t1gates',letter:'B',title:'閱讀探索章',color:'#75a99f'},
 {zone:'gateWalk',letter:'C',title:'香氛探索章',color:'#cf9e9e'},
 {zone:'dPier',letter:'D',title:'航空探索章',color:'#83b1cf'}
].map(p=>Object.freeze({...p,id:'tpe-discovery-'+p.letter,hint:p.letter+' 區・'+wingProfiles[p.zone].display,description:'在'+p.letter+' 區的特色遊戲展區取得的航廈探索紀念章。'})));
export const tpeDiscoveryReward=20;
export function readTpeDiscovery(state){
 const saved=Array.isArray(state?.tpeDiscovery)?state.tpeDiscovery:[];
 return tpeDiscoveryCatalog.filter(p=>saved.includes(p.id)).map(p=>p.id);
}
export function tpeDiscoveryAt(zone,point){
 const match=tpeDiscoveryCatalog.find(p=>p.zone===zone);
 return match&&extensionPublicPoints(zone).some(p=>p.fixtureId===point?.fixtureId)?match:null;
}
export function collectTpeDiscovery(state,zone,point){
 const entry=tpeDiscoveryAt(zone,point),owned=readTpeDiscovery(state);
 if(!entry||owned.includes(entry.id))return {changed:false,coins:0};
 const next=[...owned,entry.id],coins=next.length===tpeDiscoveryCatalog.length?tpeDiscoveryReward:0;
 state.tpeDiscovery=next;
 if(coins)state.coins=(Number.isFinite(state.coins)?Math.max(0,state.coins):0)+coins;
 return {changed:true,coins,entry,done:next.length,total:tpeDiscoveryCatalog.length};
}
