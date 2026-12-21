const tokenKey='everrich-rpg-social-token-v1';
const validToken=value=>typeof value==='string'&&/^[a-f0-9]{64}$/.test(value);
const tokenSafe=value=>validToken(value)?value:null;
export const normalizeFriendUid=value=>String(value??'').trim().toUpperCase().replace(/[\s-]+/g,'').slice(0,64);
export const validFriendUid=value=>/^[A-HJ-NP-Z2-9]{12}$/.test(value);
const safeText=(value,max,fallback='')=>[...String(value??'').replace(/\p{C}/gu,'').trim()].slice(0,max).join('')||fallback;
const profile=input=>({nickname:safeText(input.nickname,12,'旅人'),islandName:safeText(input.islandName,12,'初始之島'),greeting:safeText(input.greeting,40)});

export function createSocialClient({request=(...args)=>fetch(...args),storage=()=>localStorage,locks=()=>globalThis.navigator?.locks}={}){
 let cached=null,operation=null,lastProfile=null,inMemoryToken=null;
 const read=()=>{try{return tokenSafe(storage().getItem(tokenKey))??inMemoryToken;}catch{return inMemoryToken;}};
 const write=token=>{inMemoryToken=token;try{storage().setItem(tokenKey,token);}catch{/* unavailable storage does not invalidate this session */}};
 async function api(path,payload,options={}){
  const token=read(),headers={'Accept':'application/json'};
  if(payload!==undefined)headers['Content-Type']='application/json';
  if(token)headers.Authorization='Bearer '+token;
  const r=await request('/api/social/'+path,{method:options.method??(payload===undefined?'GET':'POST'),headers,
   ...(payload===undefined?{}:{body:JSON.stringify(payload)}),cache:'no-store',credentials:'same-origin',...(options.signal?{signal:options.signal}:{}),...(options.keepalive?{keepalive:true}:{})});
  let data;try{data=await r.json();}catch{data=null;}
  if(!r.ok||!data||data.error){
   const code=data?.error??(r.status===429?'rate_limited':'storage_unavailable');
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
  if(validToken(data.token))write(data.token);
  cached=data.player;return cached;
 };
 async function provision(){
  if(cached)return cached;
  if(operation)return operation;
  const run=async()=>{
   if(read())return adopt(await api('me'));
   // Opening more than one game tab must not allocate more UIDs.
   return adopt(await api('me',{nickname:'旅人'}));
  };
  const lock=locks();
  operation=(lock?.request?lock.request(tokenKey,run):run()).finally(()=>{operation=null;});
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
 return {provision,sync,onlineRoster:()=>api('online',undefined,{signal:AbortSignal.timeout(6500)}),presence:data=>api('presence',data,{signal:AbortSignal.timeout(6500),keepalive:data.background===true}),
  chatHistory:(scope,room)=>api('chat?'+new URLSearchParams({scope,...(scope==='scene'?{room}:{})}),undefined,{signal:AbortSignal.timeout(6500)}),
  postChat:(scope,room,message)=>api('chat',{scope,room,message},{signal:AbortSignal.timeout(6500)}),
  playerCard:avatar=>api('presence/profile/'+encodeURIComponent(avatar),undefined,{signal:AbortSignal.timeout(6500)}),
  ownSignature:()=>api('signature',undefined,{signal:AbortSignal.timeout(6500)}),
  saveSignature:signature=>api('signature',{signature},{signal:AbortSignal.timeout(6500)}),
  leavePresence:()=>api('presence',undefined,{method:'DELETE',keepalive:true}),current:()=>cached,friends:()=>api('friends'),requestFriend:uid=>friend('invite',uid),
  publicIsland:uid=>{const id=normalizeFriendUid(uid);if(!validFriendUid(id)){const e=new Error('invalid_uid');e.code='invalid_uid';return Promise.reject(e);}return api('public-island/'+id);},
  respond:(uid,accept)=>friend('respond',uid,accept),remove:uid=>friend('remove',uid),visit:uid=>friend('visit',uid)};
}
