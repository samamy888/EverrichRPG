import {readStarterPractice,starterQuestStage} from './starter-practice.js';
import {issueStarterKit} from './paper-doll.js';
import {looks,normalizeLook} from './character-looks.js';

export const starterDestinations=registry=>registry.values().filter(a=>a.status==='playable'&&a.kind!=='landmark').map(a=>({
 id:a.id,name:a.label,code:a.code,zone:a.entryZone,
}));
export function cleanPlayerName(value){
 if(typeof value!=='string')return null;
 const s=value.trim().replace(/\s+/gu,' ');
 return !s||[...s].length>12||/[\p{C}]/u.test(s)?null:s;
}
export function readStarterProfile(saved){
 const fresh=!saved||typeof saved!=='object'||Array.isArray(saved)||!Object.keys(saved).length;
 const phase=['new','training','departing','settled'].includes(saved?.profilePhase)?saved.profilePhase:fresh||saved?.onboardingStage==='choose'?'new':'settled';
 return {profilePhase:phase,playerName:cleanPlayerName(saved?.playerName)??'旅人',startAirport:typeof saved?.startAirport==='string'?saved.startAirport:null,starterPractice:readStarterPractice(saved?.starterPractice)};
}
export function startOnIsland(profile,flags){
 return profile.profilePhase==='training'||profile.profilePhase==='new'&&!['zone','airport','debug','art'].some(k=>flags.has(k));
}
export function prepareStarterProfile(state,{appearance,name}){
 if(state.profilePhase!=='new'||!Object.hasOwn(looks,appearance))return false;
 const cleaned=cleanPlayerName(name);
 if(!cleaned)return false;
 Object.assign(state,{profilePhase:'training',appearance:normalizeLook(appearance),playerName:cleaned,startAirport:null,starterPractice:0});
 issueStarterKit(state);
 return true;
}
export function departStarterProfile(state,airport,options,{atStop=false}={}){
 if(state.profilePhase!=='training'||!atStop||starterQuestStage(state.starterPractice)!=='done')return null;
 const target=options.find(a=>a.id===airport);
 if(!target)return null;
 Object.assign(state,{profilePhase:'departing',startAirport:target.id,onboardingStage:'guide'});
 return target;
}
export function settleStarterArrival(state){
 if(state.profilePhase!=='departing')return false;
 state.profilePhase='settled';return true;
}
