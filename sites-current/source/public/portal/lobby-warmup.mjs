// Download static entry assets into the normal browser HTTP cache. No
// service worker, navigation interception, account requests or required wait.
export const warmupRevision='243';
export function warmupPolicy({connection={},deviceMemory,pointerCoarse=false}={}){
 if(connection.saveData||['slow-2g','2g'].includes(connection.effectiveType))return 'off';
 if(connection.effectiveType==='3g'||(Number.isFinite(deviceMemory)&&deviceMemory<=2)||pointerCoarse)return 'light';
 return 'full';
}
export function safeWarmupPaths(manifest,revision=warmupRevision){
 if(manifest?.revision!==revision)return {airport:[],knowledge:[]};
 const airport=(Array.isArray(manifest.airportCore)?manifest.airportCore:[]).filter(path=>typeof path==='string'&&/^\/assets\/[A-Za-z0-9_-]+\.(?:js|css)$/.test(path)).slice(0,6);
 const allowed=new Set(['flight.css','flight.mjs','flight-renderer.mjs','flight-rules.mjs','security-bank.mjs','runway-motion.mjs','runway-scene.mjs','flight-speed-visuals.mjs','race-client.mjs','auth-client.mjs','excel-bank.mjs','excel-template-data.mjs'].map(name=>'/portal/'+name+'?v='+revision));
 const knowledge=(Array.isArray(manifest.knowledgeCore)?manifest.knowledgeCore:[]).filter(path=>allowed.has(path)).slice(0,12);
 return {airport:[...new Set(airport)],knowledge:[...new Set(knowledge)]};
}
export function createLobbyWarmup({fetcher=fetch,policy='full',signal,visible=()=>true,revision=warmupRevision}={}){
 let manifestPromise=null,chain=Promise.resolve();
 const queued=new Set();
 async function download(path){
  if(signal?.aborted||!visible())return false;
  try{
   const response=await fetcher(path,{cache:'force-cache',credentials:'same-origin',priority:'low',signal});
   if(!response.ok)return false;
   // Consume the complete resource so the browser can store it.
   await response.arrayBuffer();return true;
  }catch{return false}
 }
 function manifest(){
  if(!manifestPromise)manifestPromise=(async()=>{
   if(policy==='off'||signal?.aborted||!visible())return {airport:[],knowledge:[]};
   try{
    const r=await fetcher('/portal/warmup-manifest.json?v='+revision,{cache:'force-cache',credentials:'same-origin',priority:'low',signal});
    return r.ok?safeWarmupPaths(await r.json(),revision):{airport:[],knowledge:[]};
   }catch{return {airport:[],knowledge:[]}}
  })();
  return manifestPromise;
 }
 async function warm(which){
  if(policy==='off'||signal?.aborted||!visible())return;
  const paths=await manifest();
  const list=which==='airport'?paths.airport:which==='knowledge'?paths.knowledge:[...paths.knowledge,...paths.airport];
  for(const path of list){
   // Mobile / constrained devices warm only the lightweight entry + CSS.
   if(policy==='light'&&path.endsWith('.js'))continue;
   if(policy==='light'&&!path.includes('.css')&&!path.includes('/portal/flight.mjs?'))continue;
   if(queued.has(path))continue;
   queued.add(path);
   chain=chain.then(()=>download(path));
  }
  return chain;
 }
 return {warm};
}
if(typeof document!=='undefined'&&typeof window!=='undefined'){
 const controller=new AbortController();
 const policy=warmupPolicy({connection:navigator.connection,deviceMemory:navigator.deviceMemory,pointerCoarse:matchMedia('(pointer:coarse)').matches});
 const warmup=createLobbyWarmup({policy,signal:controller.signal,visible:()=>!document.hidden});
 if(policy!=='off'){
  const schedule=()=>{const run=()=>{void warmup.warm('all')};if('requestIdleCallback' in window)window.requestIdleCallback(run,{timeout:2200});else setTimeout(run,900)};
  if(document.readyState==='complete')schedule();else window.addEventListener('load',schedule,{once:true});
  for(const game of ['airport','knowledge'])for(const event of ['pointerenter','focusin']){
   document.querySelector('.game.'+game)?.addEventListener(event,()=>void warmup.warm(game),{passive:true,once:true});
  }
  window.addEventListener('pagehide',()=>controller.abort(),{once:true});
 }
}
