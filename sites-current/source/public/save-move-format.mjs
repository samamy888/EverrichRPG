// The old and new public Sites belong to the same browser game. Only this game
// slot moves. No account data, server request body, or analytics is involved.
export const oldOrigin='https://airport-rpg-t2-preview.wenhui.chatgpt.site';
export const newOrigin='https://airport-rpg.wenhui.chatgpt.site';
export const saveKey='everrich-webgpu-demo-v1';
const object=v=>v&&typeof v==='object'&&!Array.isArray(v);
const label=v=>typeof v==='string'&&/^[a-z0-9-]{1,48}$/.test(v);
const count=v=>Number.isSafeInteger(v)&&v>=0;
export function cleanSave(raw){
 if(typeof raw!=='string'||raw.length>16000)return null;
 let v;try{v=JSON.parse(raw);}catch{return null;}
 if(!object(v)||!count(v.coins))return null;
 const s={coins:v.coins};
 for(const k of ['crystals','hp'])if(count(v[k]))s[k]=v[k];
 for(const k of ['earned','hat','hatEquipped','khhMirrorReward','khhStamp','stamp','visited'])if(typeof v[k]==='boolean')s[k]=v[k];
 if(label(v.appearance))s.appearance=v.appearance;
 if(['debug','formal'].includes(v.gameplayMode))s.gameplayMode=v.gameplayMode;
 if(Array.isArray(v.wardrobeOwned))s.wardrobeOwned=[...new Set(v.wardrobeOwned.filter(label))].slice(0,80);
 if(object(v.outfit))s.outfit=Object.fromEntries(['head','top','feet','bag'].filter(k=>label(v.outfit[k])).map(k=>[k,v.outfit[k]]));
 if(object(v.journey))s.journey=Object.fromEntries(['flight','errand'].filter(k=>label(v.journey[k])).map(k=>[k,v.journey[k]]));
 if(object(v.expedition))s.expedition={...(label(v.expedition.stage)?{stage:v.expedition.stage}:{}),...(count(v.expedition.runs)?{runs:v.expedition.runs}:{})};
 return s;
}
export function destination(parts){
 const target=new URL(newOrigin);
 if(typeof parts?.pathname==='string'&&parts.pathname.startsWith('/')&&!['/move-save.html','/save-move-format.mjs'].includes(parts.pathname))target.pathname=parts.pathname;
 if(typeof parts?.search==='string')target.search=parts.search;
 if(typeof parts?.hash==='string')target.hash=parts.hash;
 return target;
}
export function moveLink(location,raw){
 const target=destination(location),save=cleanSave(raw);
 if(!save)return target;
 const handoff=new URL('/move-save.html',newOrigin);
 handoff.hash='move='+encodeURIComponent(JSON.stringify({pathname:target.pathname,search:target.search,hash:target.hash,save}));
 return handoff;
}
export function receiveMove(fragment,referrer,storage){
 try{
  if(new URL(referrer).origin!==oldOrigin||!fragment.startsWith('#move=')||fragment.length>32000)return destination(null);
  const payload=JSON.parse(decodeURIComponent(fragment.slice(6)));
  const save=cleanSave(JSON.stringify(payload?.save));
  try{if(save&&storage?.getItem(saveKey)===null)storage.setItem(saveKey,JSON.stringify(save));}catch{}
  return destination(payload);
 }catch{return destination(null);}
}
