export const normalizeFriendUid=value=>String(value??'').trim().toUpperCase().replace(/[\s-]+/g,'').slice(0,64);
export const validFriendUid=value=>/^[A-HJ-NP-Z2-9]{12}$/.test(value);
const safeText=(value,max,fallback='')=>[...String(value??'').replace(/\p{C}/gu,'').trim()].slice(0,max).join('')||fallback;
const profile=input=>({nickname:safeText(input.nickname,12,'旅人'),islandName:safeText(input.islandName,12,'初始之島'),greeting:safeText(input.greeting,40)});

export function createSocialClient({request=(...args)=>fetch(...args),onUnauthorized=()=>{},storage=()=>globalThis.localStorage}={}){
 let cached=null,operation=null,lastProfile=null;
 function reset(){cached=null;lastProfile=null;}
 async function api(path,payload,options={}){
  const headers={'Accept':'application/json'};
  if(payload!==undefined)headers['Content-Type']='application/json';
  const r=await request('/api/social/'+path,{method:options.method??(payload===undefined?'GET':'POST'),headers,
   ...(payload===undefined?{}:{body:JSON.stringify(payload)}),cache:'no-store',credentials:'same-origin',...(options.signal?{signal:options.signal}:{}),...(options.keepalive?{keepalive:true}:{})});
  let data;try{data=await r.json();}catch{data=null;}
  if(!r.ok||!data||data.error){
   const code=data?.error??(r.status===429?'rate_limited':'storage_unavailable');
   if(r.status===401){reset();onUnauthorized();}
   const e=new Error(code);e.code=code;e.status=r.status;
   const retry=r.headers?.get('retry-after')?.trim();
   if(retry){
    const wait=/^\d+$/.test(retry)?Number(retry)*1000:Date.parse(retry)-Date.now();
    if(Number.isFinite(wait))e.retryAfterMs=Math.min(2_000_000_000,Math.max(0,wait));
   }
   throw e;
  }
  return data;
 }
 const adopt=data=>{
  if(!validFriendUid(data.player?.uid))throw new Error('storage_unavailable');
  cached=data.player;return cached;
 };
 async function resolve(){
  try{const next=await api('me');if(next.player?.uid!==cached?.uid)lastProfile=null;return adopt(next);}
  catch(error){
   if(error.status!==401)throw error;
   let legacyToken=null;try{legacyToken=storage()?.getItem('everrich-rpg-social-token-v1');}catch{}
   const data=await api('guest',/^[a-f0-9]{64}$/.test(legacyToken||'')?{legacyToken}:{});
   return adopt(data);
  }
 }
 async function refresh(){
  if(operation)return operation;
  operation=resolve().finally(()=>{operation=null;});return operation;
 }
 async function provision(){
  if(cached)return cached;
  if(operation)return operation;
  operation=resolve().finally(()=>{operation=null;});
  return operation;
 }
 async function sync(input){
  await provision();
  const normalized=profile(input),fingerprint=JSON.stringify(normalized);
  if(fingerprint===lastProfile)return cached;
  const player=adopt(await api('me',normalized));lastProfile=fingerprint;
  return player;
 }
 async function friend(path,uid,accept){
  const normalized=normalizeFriendUid(uid);
  if(!validFriendUid(normalized)){const e=new Error('invalid_uid');e.code='invalid_uid';throw e;}
  if(path==='visit')return api('visit/'+normalized);
  return api(path,accept===undefined?{uid:normalized}:{uid:normalized,accept});
 }
 return {provision,sync,reset,refresh,onlineRoster:()=>api('online',undefined,{signal:AbortSignal.timeout(6500)}),presence:data=>api('presence',data,{signal:AbortSignal.timeout(6500),keepalive:data.background===true}),
  chatHistory:(scope,room)=>api('chat?'+new URLSearchParams({scope,...(scope==='scene'?{room}:{})}),undefined,{signal:AbortSignal.timeout(6500)}),
  postChat:(scope,room,message)=>api('chat',{scope,room,message},{signal:AbortSignal.timeout(6500)}),
  playerCard:avatar=>api('presence/profile/'+encodeURIComponent(avatar),undefined,{signal:AbortSignal.timeout(6500)}),
  ownSignature:()=>api('signature',undefined,{signal:AbortSignal.timeout(6500)}),
  saveSignature:signature=>api('signature',{signature},{signal:AbortSignal.timeout(6500)}),
  leavePresence:()=>api('presence',undefined,{method:'DELETE',keepalive:true}),current:()=>cached,friends:()=>api('friends'),requestFriend:uid=>friend('invite',uid),
  publicIsland:uid=>{const id=normalizeFriendUid(uid);if(!validFriendUid(id)){const e=new Error('invalid_uid');e.code='invalid_uid';return Promise.reject(e);}return api('public-island/'+id);},
  respond:(uid,accept)=>friend('respond',uid,accept),remove:uid=>friend('remove',uid),visit:uid=>friend('visit',uid)};
}
