import {readGameplayMode} from './gameplay-mode.js';

// Adapter dispatch only. No room ID, airport name, save field, UI, or THREE
// dependency belongs in this layer. Unknown and planned targets fail closed.
export function createAirportSession(registry){
 const playable=id=>{
  const owned=registry.owner(id);
  return owned?.airport.status==='playable'?owned:null;
 };
 const pack=id=>playable(id)?.airport;
 const owns=(airport,id)=>typeof id==='string'&&pack(id)?.id===airport.id;
 function route({from=null,to,state={},context={},mode=state.gameplayMode,via='map'}){
  const airport=pack(to);
  if(!airport)return {destination:from,allowed:false,notice:null};
  const out=airport.passenger?.route?.({from,to,state,context,mode:readGameplayMode(mode),via});
  const destination=out===undefined?to:typeof out==='string'?out:out?.destination;
  const notice=typeof out==='object'&&out!==null?out.notice??null:null;
  if(destination===null&&from===null)return {destination:airport.entryZone,allowed:false,notice};
  if(destination===null&&owns(airport,from))return {destination:from,allowed:false,notice};
  if(!owns(airport,destination))return {destination:owns(airport,from)?from:airport.entryZone,allowed:false,notice};
  return {destination,allowed:destination===to,notice};
 }
 function normalize(state){
  const patch={};
  for(const a of registry.values())if(a.status==='playable'&&a.passenger?.normalize)Object.assign(patch,a.passenger.normalize(state));
  return patch;
 }
 function resume(state,{requested=null,fallback=null}={}){
  let best=null,rank=-Infinity;
  for(const a of registry.values()){
   if(a.status!=='playable')continue;
   const result=a.passenger?.resume?.(state,requested);
   if(!result||!owns(a,result.zone)||!Number.isFinite(result.priority)||result.priority<=rank)continue;
   best=result.zone;rank=result.priority;
  }
  return best??fallback;
 }
 function changeMode(zone,current,next,state,context={}){
  const gameplayMode=readGameplayMode(next),changed=gameplayMode!==readGameplayMode(current);
  if(!changed)return {gameplayMode,changed,relocateTo:null};
  const airport=pack(zone);
  const relocation=airport?.passenger?.relocate?.({zone,current,gameplayMode,state,context});
  return {gameplayMode,changed,relocateTo:relocation!==zone&&airport&&owns(airport,relocation)?relocation:null};
 }
 return Object.freeze({
  route,normalize,resume,changeMode,
  points:(zone,state,base)=>pack(zone)?.passenger?.points?.(zone,state,base)??base,
  markers:(zone,state)=>pack(zone)?.passenger?.markers?.(zone,state)??[],
  mapLinks:(zone,fallback)=>pack(zone)?.passenger?.mapLinks?.(zone,fallback)??fallback,
  hint:(zone,state)=>pack(zone)?.passenger?.hint?.(zone,state)??null,
  interaction(zone,point,state){
   const airport=pack(zone),task=point&&airport?.passenger?.interaction?.(zone,point,state);
   if(!task)return null;
   const destination=task.action?.destination;
   return destination&&!owns(airport,destination)?null:task;
  },
 });
}
