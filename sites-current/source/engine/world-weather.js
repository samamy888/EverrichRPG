// A single gameplay clock for weather. Zones change exposure, not forecast.
// Independent of quests, saved games, movement and graphics backends.
export const weatherNames=Object.freeze({auto:'自動輪替',clear:'晴天',cloudy:'陰天',rain:'小雨'});
export const weatherOptions=Object.freeze(['auto','clear','cloudy','rain']);
const phases=Object.freeze([['clear',95],['cloudy',65],['rain',55],['cloudy',40]]);
const samples=Object.freeze({clear:[0,0],cloudy:[.63,0],rain:[1,1]});
const span=phases.reduce((n,p)=>n+p[1],0);
const fade=3.6;
export function forecastAt(seconds){
 let time=((seconds%span)+span)%span;
 for(const [preset,duration] of phases){
  if(time<duration)return preset;
  time-=duration;
 }
 return 'clear';
}
export function createWorldWeather(){
 let elapsed=0,mode='auto',target='clear',previous='clear',progress=fade;
 let source=samples.clear,cloud=0,rain=0;
 const snapshot=()=>({mode,condition:progress>=fade*.5?target:previous,cloud,rain,elapsed});
 const retarget=next=>{
  if(next===target)return;
  previous=snapshot().condition;source=[cloud,rain];target=next;progress=0;
 };
 return {
  get:snapshot,
  set(next){
   if(!weatherOptions.includes(next))return false;
   mode=next;retarget(mode==='auto'?forecastAt(elapsed):mode);return true;
  },
  tick(seconds){
   const dt=Number.isFinite(seconds)?Math.max(0,seconds):0;
   elapsed+=dt;
   retarget(mode==='auto'?forecastAt(elapsed):mode);
   progress=Math.min(fade,progress+dt);
   const f=progress/fade, a=f*f*(3-2*f),finish=samples[target];
   cloud=source[0]+(finish[0]-source[0])*a;
   rain=source[1]+(finish[1]-source[1])*a;
   return snapshot();
  }
 };
}

// UTC 00:00 on Dec 20, 2026. Keep the epoch stable across releases.
export const sharedWeatherEpoch=Date.UTC(2026,11,20);
export function sharedForecastAt(serverTime){
 const elapsed=(serverTime-sharedWeatherEpoch)/1000;
 let time=((elapsed%span)+span)%span;
 for(const [i,[preset,duration]] of phases.entries()){
  if(time<duration){
   const prior=phases[(i+phases.length-1)%phases.length][0];
   const f=Math.min(1,time/fade), a=f*f*(3-2*f);
   const [oldCloud,oldRain]=samples[prior], [cloud,rain]=samples[preset];
   return {mode:'auto',condition:f>=.5?preset:prior,cloud:oldCloud+(cloud-oldCloud)*a,rain:oldRain+(rain-oldRain)*a,elapsed};
  }
  time-=duration;
 }
 return {mode:'auto',condition:'clear',cloud:0,rain:0,elapsed};
}
