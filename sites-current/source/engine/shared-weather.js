import {sharedForecastAt} from './world-weather.js';

export function createSharedWeather({
 fetchWeather=()=>fetch('/api/social/weather',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(5000)}),
 wallNow=()=>Date.now(),
 clockNow=()=>globalThis.performance?.now?.()??Date.now(),
 visible=()=>!globalThis.document?.hidden,
 refreshMs=60_000,
 retryMs=15_000,
}={}){
 // The local UTC clock is only a starting estimate. After a valid response,
 // advance server time using a monotonic clock so changing the system clock
 // or the frame rate cannot change the weather.
 let anchorClock=clockNow(),anchorServer=wallNow(),retryAt=anchorClock,inFlight=null;
 const get=()=>sharedForecastAt(anchorServer+clockNow()-anchorClock);
 function sync(){
  if(inFlight)return inFlight;
  const sentAt=clockNow();
  retryAt=sentAt+retryMs;
  inFlight=Promise.resolve().then(fetchWeather).then(async response=>{
   if(!response.ok)return false;
   const {serverTime}=await response.json();
   if(!Number.isFinite(serverTime)||serverTime<0||serverTime>8.64e15)return false;
   const receivedAt=clockNow(),rtt=receivedAt-sentAt;
   // A suspended or heavily delayed request is not a usable clock sample.
   if(!Number.isFinite(rtt)||rtt<0||rtt>5000)return false;
   anchorClock=receivedAt;
   anchorServer=serverTime+rtt/2;
   retryAt=receivedAt+refreshMs;
   return true;
  }).catch(()=>false).finally(()=>{inFlight=null;});
  return inFlight;
 }
 return Object.freeze({
  get,
  tick(){
   if(visible()&&clockNow()>=retryAt)void sync();
   return get();
  },
  sync,
 });
}
