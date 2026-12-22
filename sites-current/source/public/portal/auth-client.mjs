// Google Identity Services runs only after a visitor opts in. Google account
// identity is verified by /api/auth/google; no client-side token is trusted.
export async function authApi(path,input){
 const r=await fetch('/api/auth/'+path,{method:input===undefined?'GET':'POST',credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(6500),headers:input===undefined?{Accept:'application/json'}:{Accept:'application/json','Content-Type':'application/json'},...(input===undefined?{}:{body:JSON.stringify(input)})});
 let data;try{data=await r.json()}catch{throw Error('service_unavailable')}
 if(!r.ok||data.error)throw Error(data.error||'service_unavailable');
 return data;
}
export const authStatus=()=>authApi('status');
const guestKey='everrich-guest-choice-v1',legacyKey='everrich-rpg-social-token-v1';
const getStored=(key,store)=>{try{return store.getItem(key)}catch{return null}};
const putStored=(key,value,store)=>{try{value==null?store.removeItem(key):store.setItem(key,value)}catch{}};
const errors={google_not_configured:'Google 登入尚未完成設定，仍可使用訪客遊玩',invalid_legacy_token:'這台裝置的舊 UID 已失效，可以選擇建立新 UID',legacy_already_linked:'這個舊 UID 已綁定其他 Google 帳號，可以選擇建立新 UID',invalid_google_token:'登入驗證未通過，請再試一次',challenge_expired:'登入已逾時，請重新開始',google_unavailable:'目前無法連接 Google，請稍後再試',invalid_challenge:'登入已逾時，請重新開始'};
let loadingGoogle;
function googleScript(){
 if(window.google?.accounts?.id)return Promise.resolve();
 if(!loadingGoogle)loadingGoogle=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='https://accounts.google.com/gsi/client';script.async=true;
  script.onload=()=>resolve();script.onerror=()=>{loadingGoogle=null;script.remove();reject(Error('google_unavailable'))};document.head.append(script);
 });
 return loadingGoogle;
}
export async function mountLobbyAuth(root,games){
 const status=root.querySelector('#entryStatus'),actions=root.querySelector('#entryActions'),googleBox=root.querySelector('#googleButton'),uid=root.querySelector('#entryUid'),copy=root.querySelector('#copyUid'),login=root.querySelector('#loginGoogle'),guest=root.querySelector('#guestPlay'),logout=root.querySelector('#logoutGoogle'),skip=root.querySelector('#skipLegacy');
 let current=null,configured=false,discardLegacy=false,loading=false,nonceExpires=0;
 const setStatus=text=>{status.textContent=text};
 const showGames=on=>{games.hidden=!on};
 const clearButton=()=>{googleBox.hidden=true;googleBox.replaceChildren();nonceExpires=0;};
 function render(user){
  current=user;clearButton();skip.hidden=true;logout.hidden=!user;
  login.hidden=!!user;login.disabled=!configured;guest.hidden=!!user;
  const legacyAvailable=/^[a-f0-9]{64}$/.test(getStored(legacyKey,localStorage)||'');if(!user&&legacyAvailable&&configured){skip.hidden=false;skip.textContent='登入並使用新 UID';login.textContent='Google 登入（沿用舊 UID）'}else login.textContent='Google 登入';
  uid.hidden=!user;copy.hidden=!user;
  uid.textContent=user?'UID '+user.uid:'';
  if(user){showGames(true);setStatus('已登入 · '+user.nickname+'　多人連線已開放');return;}
  const chosen=getStored(guestKey,sessionStorage)==='yes';
  showGames(true);setStatus(!configured?'Google 登入尚未設定，訪客可單人遊玩':chosen?'訪客模式 · 單人遊戲':'使用 Google 登入多人連線，或以訪客身分單人遊玩');
 }
 async function beginLogin(){
  if(loading||!configured)return;
  loading=true;login.disabled=true;skip.hidden=true;clearButton();setStatus('載入 Google 登入…');
  try{
   const {nonce,expiresAt}=await authApi('challenge',{});
   await googleScript();nonceExpires=expiresAt;googleBox.hidden=false;
   google.accounts.id.initialize({client_id:currentConfig.clientId,nonce,auto_select:false,callback:async response=>{
    if(!response.credential||Date.now()>nonceExpires){setStatus('登入已逾時，請再按一次 Google 登入');clearButton();return}
    try{
     const legacy=getStored(legacyKey,localStorage);
     const data=await authApi('google',{credential:response.credential,...(!discardLegacy&&/^[a-f0-9]{64}$/.test(legacy||'')?{legacyToken:legacy}:{})});
     putStored(legacyKey,null,localStorage);putStored(guestKey,null,sessionStorage);render(data.user);
    }catch(err){clearButton();setStatus(errors[err.message]||'登入失敗，請稍後再試');if(['invalid_legacy_token','legacy_already_linked'].includes(err.message))skip.hidden=false;}
   }});
   google.accounts.id.renderButton(googleBox,{theme:'outline',size:'large',text:'signin_with',shape:'pill',width:228,locale:'zh_TW'});
   setStatus('請點選 Google 按鈕完成登入');
  }catch(e){setStatus(errors[e.message]||'目前無法載入 Google，請稍後再試');}
  finally{loading=false;login.disabled=!configured}
 }
 let currentConfig;
 login.addEventListener('click',()=>{discardLegacy=false;void beginLogin()});
 skip.addEventListener('click',()=>{discardLegacy=true;void beginLogin()});
 guest.addEventListener('click',()=>{putStored(guestKey,'yes',sessionStorage);clearButton();showGames(true);setStatus('訪客模式 · 單人遊戲')});
 copy.addEventListener('click',async()=>{if(!current)return;try{await navigator.clipboard.writeText(current.uid);setStatus('已複製 UID')}catch{setStatus('UID：'+current.uid)}});
 logout.addEventListener('click',async()=>{logout.disabled=true;try{await authApi('logout',{});window.google?.accounts?.id?.disableAutoSelect();putStored(guestKey,null,sessionStorage);render(null)}catch{setStatus('登出失敗，請稍後重試')}finally{logout.disabled=false}});
 try{currentConfig=await authStatus();configured=currentConfig.configured;render(currentConfig.user);}
 catch{configured=false;render(null);setStatus('目前連不上登入服務，仍可訪客遊玩');}
 actions.hidden=false;
}
