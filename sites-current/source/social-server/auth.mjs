// Google Identity Services, verified on the server. No Google access token,
// client secret, email address, or Google subject is exposed to game clients.
const gAuthSessionCookie='__Host-everrich_session';
const gAuthNonceCookie='__Host-everrich_nonce';
const gAuthClientIdPattern=/^[A-Za-z0-9_-]{1,200}\.apps\.googleusercontent\.com$/;
const gAuthSecretPattern=/^[a-f0-9]{64}$/;
const gAuthUidAlphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const gAuthNonceTtlMs=5*60*1000;
const gAuthSessionTtlMs=7*24*60*60*1000;
const gAuthJwksUrl='https://www.googleapis.com/oauth2/v3/certs';
const gAuthClientId=env=>typeof env?.GOOGLE_CLIENT_ID==='string'&&gAuthClientIdPattern.test(env.GOOGLE_CLIENT_ID)?env.GOOGLE_CLIENT_ID:null;
const gAuthHex=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,'0')).join('');
const gAuthRandomUid=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>gAuthUidAlphabet[b&31]).join('');
const gAuthHash=async value=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))),b=>b.toString(16).padStart(2,'0')).join('');
const gAuthQuery=(db,sql,...args)=>db.prepare(sql).bind(...args);
function gAuthGetCookie(request,name){
 const entries=(request.headers.get('cookie')||'').split(';').map(s=>s.trim()).filter(s=>s.startsWith(name+'='));
 if(entries.length!==1)return null;
 const value=entries[0].slice(name.length+1);
 return gAuthSecretPattern.test(value)?value:null;
}
const gAuthSetCookie=(name,value,maxAge)=>name+'='+value+'; Path=/; Max-Age='+maxAge+'; HttpOnly; Secure; SameSite=Lax';
function gAuthBody(request){
 if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type')??'')||
    !request.body||Number(request.headers.get('content-length'))>16384)return Promise.resolve(null);
 return (async()=>{
   const stream=request.body.getReader(),buffer=new Uint8Array(16384);
   let length=0;
   try{
    for(;;){
     const {done,value}=await stream.read();
     if(done)break;
     if(length+value.length>buffer.length){await stream.cancel();return null;}
     length+=value.length;buffer.set(value,length-value.length);
    }
    const parsed=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(buffer.subarray(0,length)));
    return parsed&&typeof parsed==='object'&&!Array.isArray(parsed)?parsed:null;
   }catch{return null;}
 })();
}
function gAuthBase64Url(value){
 if(typeof value!=='string'||!value.length||!/^[-_A-Za-z0-9]+$/.test(value)||value.length%4===1)throw Error('invalid_token');
 const s=value.replace(/-/g,'+').replace(/_/g,'/');
 return Uint8Array.from(atob(s+'='.repeat((4-s.length%4)%4)),x=>x.charCodeAt(0));
}
const gAuthDecodeJson=value=>JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(gAuthBase64Url(value)));
let gAuthKeyCache={expiresAt:0,loadedAt:-Infinity,keys:new Map()},gAuthKeyFetch=null;
async function gAuthRefreshKeys(){
 if(gAuthKeyFetch)return gAuthKeyFetch;
 gAuthKeyFetch=(async()=>{
  const res=await fetch(gAuthJwksUrl,{headers:{accept:'application/json'},redirect:'error',signal:AbortSignal.timeout(5000)});
  if(!res.ok)throw Error('google_unavailable');
  const json=await res.json();
  if(!Array.isArray(json.keys)||json.keys.length<1||json.keys.length>20)throw Error('google_unavailable');
  const entries=new Map();
  for(const key of json.keys){
   if(key.kty!=='RSA'||key.alg!=='RS256'||key.use!=='sig'||typeof key.kid!=='string')continue;
   try{
    const imported=await crypto.subtle.importKey('jwk',key,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
    entries.set(key.kid,imported);
   }catch{/* Ignore unsuitable keys. */}
  }
  if(!entries.size)throw Error('google_unavailable');
  const maxAge=Number((res.headers.get('cache-control')||'').match(/(?:^|,)\s*max-age=(\d+)/i)?.[1]||300);
  const age=Number(res.headers.get('age')||0),now=Date.now();
  gAuthKeyCache={keys:entries,loadedAt:now,expiresAt:now+Math.max(0,Math.min(24*60*60,maxAge-(Number.isFinite(age)?age:0)))*1000};
  return entries;
 })();
 try{return await gAuthKeyFetch;}
 catch{throw Error('google_unavailable');}
 finally{gAuthKeyFetch=null;}
}
async function gAuthSigningKey(kid){
 const now=Date.now();
 if(now>=gAuthKeyCache.expiresAt||(!gAuthKeyCache.keys.has(kid)&&now-gAuthKeyCache.loadedAt>=30_000))await gAuthRefreshKeys();
 return gAuthKeyCache.keys.get(kid)||null;
}
async function gAuthVerifyGoogle(credential,clientId,nonce){
 if(typeof credential!=='string'||credential.length>8192)throw Error('invalid_token');
 const parts=credential.split('.');
 if(parts.length!==3)throw Error('invalid_token');
 let header,claims,signature;
 try{header=gAuthDecodeJson(parts[0]);claims=gAuthDecodeJson(parts[1]);signature=gAuthBase64Url(parts[2]);}
 catch{throw Error('invalid_token');}
 if(!header||header.alg!=='RS256'||header.crit!==undefined||typeof header.kid!=='string'||header.kid.length>200||
    !claims||!['accounts.google.com','https://accounts.google.com'].includes(claims.iss)||
    claims.aud!==clientId||(claims.azp!==undefined&&claims.azp!==clientId)||
    typeof claims.sub!=='string'||!claims.sub.length||claims.sub.length>255||/\p{C}/u.test(claims.sub)||
    typeof claims.exp!=='number'||!Number.isFinite(claims.exp)||claims.exp<=Date.now()/1000||
    typeof claims.iat!=='number'||!Number.isFinite(claims.iat)||claims.iat>Date.now()/1000+60||
    claims.iat<Date.now()/1000-3600||claims.exp<=claims.iat||
    (claims.nbf!==undefined&&(!Number.isFinite(claims.nbf)||claims.nbf>Date.now()/1000+60))||
    claims.nonce!==nonce)throw Error('invalid_token');
 const key=await gAuthSigningKey(header.kid);
 if(!key||!await crypto.subtle.verify({name:'RSASSA-PKCS1-v1_5'},key,signature,new TextEncoder().encode(parts[0]+'.'+parts[1])))throw Error('invalid_token');
 return claims;
}
async function gAuthAccountFor(db,claims,legacyToken,now){
 // Existing Google identities are never switched to a UID provided by a client.
 const lookup=()=>gAuthQuery(db,'SELECT a.uid,p.nickname FROM auth_accounts a JOIN social_players p ON p.uid=a.uid WHERE a.google_sub=?',claims.sub).first();
 let account=await lookup();
 if(account)return account;
 if(legacyToken!==undefined&&legacyToken!==null&&legacyToken!==''){
  if(!gAuthSecretPattern.test(legacyToken))throw Error('invalid_legacy_token');
  const digest=await gAuthHash(legacyToken);
  const prior=await gAuthQuery(db,'SELECT uid FROM social_players WHERE credential_hash=?',digest).first();
  if(!prior)throw Error('invalid_legacy_token');
  // UID UNIQUE and subject PRIMARY KEY together make binding race-safe.
  await gAuthQuery(db,`INSERT OR IGNORE INTO auth_accounts(google_sub,uid,created_at)
   SELECT ?,p.uid,? FROM social_players p
   WHERE p.credential_hash=? AND NOT EXISTS(SELECT 1 FROM auth_accounts WHERE uid=p.uid)`,claims.sub,now,digest).run();
  account=await lookup();
  if(account)return account;
  throw Error('legacy_already_linked');
 }
 for(let attempt=0;attempt<5;attempt++){
  const uid=gAuthRandomUid(),nickname='旅客',credentialHash=await gAuthHash(gAuthHex(32));
  const created=await gAuthQuery(db,'INSERT OR IGNORE INTO social_players(uid,credential_hash,nickname) VALUES (?,?,?) RETURNING uid',uid,credentialHash,nickname).first();
  if(!created)continue;
  await gAuthQuery(db,'INSERT OR IGNORE INTO auth_accounts(google_sub,uid,created_at) VALUES (?,?,?)',claims.sub,uid,now).run();
  account=await lookup();
  if(!account||account.uid!==uid){
   // A racing login may have won. Delete only our own newly-inserted and
   // unbound row, identified by its private random hash.
   await gAuthQuery(db,'DELETE FROM social_players WHERE uid=? AND credential_hash=? AND NOT EXISTS(SELECT 1 FROM auth_accounts WHERE uid=?)',uid,credentialHash,uid).run();
  }
  if(account)return account;
 }
 throw Error('account_unavailable');
}
export async function getAuthSession(request,env){
 const clientId=gAuthClientId(env),token=gAuthGetCookie(request,gAuthSessionCookie);
 if(!clientId||!token||!env?.DB)return null;
 const digest=await gAuthHash(token);
 // Session bound to configured audience; switching Client IDs invalidates
 // sessions from an earlier deployment. Other people's session ids cannot
 // be supplied via JSON, bearer headers, UID or Google profile data.
 const row=await gAuthQuery(env.DB,`SELECT a.uid,p.nickname FROM auth_sessions s
  JOIN auth_accounts a ON a.google_sub=s.google_sub JOIN social_players p ON p.uid=a.uid
  WHERE s.token_hash=? AND s.client_id=? AND s.expires_at>?`,digest,clientId,Date.now()).first();
 return row?{uid:row.uid,nickname:row.nickname}:null;
}
export async function handleAuth(request,env){
 const path=new URL(request.url).pathname,origin=new URL(request.url).origin;
 const h=new Headers({'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer','vary':'Origin'});
 const reply=(code,body)=>new Response(JSON.stringify(body),{status:code,headers:h});
 const error=(code,name)=>reply(code,{error:name});
 if(request.headers.has('origin')&&request.headers.get('origin')!==origin)return error(403,'origin_not_allowed');
 if(request.method==='POST'&&request.headers.get('origin')!==origin)return error(403,'origin_not_allowed');
 const clientId=gAuthClientId(env),db=env?.DB,now=Date.now();
 if(path==='/api/auth/status'){
  if(request.method!=='GET')return error(405,'method_not_allowed');
  if(!clientId)return reply(200,{configured:false,clientId:null,user:null});
  if(!db)return error(503,'storage_unavailable');
  try{return reply(200,{configured:true,clientId,user:await getAuthSession(request,env)});}
  catch{return error(503,'storage_unavailable');}
 }
 if(!['/api/auth/challenge','/api/auth/google','/api/auth/logout'].includes(path))return error(404,'not_found');
 if(request.method!=='POST')return error(405,'method_not_allowed');
 if(!await (path==='/api/auth/google'?Promise.resolve({}):gAuthBody(request)))return error(400,'invalid_request');
 if(path==='/api/auth/logout'){
  const token=gAuthGetCookie(request,gAuthSessionCookie);
  h.append('set-cookie',gAuthSetCookie(gAuthSessionCookie,'',0));
  h.append('set-cookie',gAuthSetCookie(gAuthNonceCookie,'',0));
  if(token){
   if(!db)return error(503,'storage_unavailable');
   try{const actor=await getAuthSession(request,env);if(actor)await gAuthQuery(db,'DELETE FROM social_presence WHERE uid=?',actor.uid).run();await gAuthQuery(db,'DELETE FROM auth_sessions WHERE token_hash=?',await gAuthHash(token)).run();}
   catch{return error(503,'storage_unavailable');}
  }
  return reply(200,{ok:true});
 }
 if(!clientId)return error(503,'google_not_configured');
 if(!db)return error(503,'storage_unavailable');
 try{
  if(path==='/api/auth/challenge'){
   // Per-browser challenge invalidates its previous challenge, and expired
   // records are swept in bounded batches through the indexed expiry column.
   const previous=gAuthGetCookie(request,gAuthNonceCookie);
   if(previous)await gAuthQuery(db,'DELETE FROM auth_challenges WHERE nonce_hash=?',await gAuthHash(previous)).run();
   const nonce=gAuthHex(32),expiresAt=now+gAuthNonceTtlMs;
   await gAuthQuery(db,'INSERT INTO auth_challenges(nonce_hash,expires_at) VALUES (?,?)',await gAuthHash(nonce),expiresAt).run();
   await gAuthQuery(db,'DELETE FROM auth_challenges WHERE nonce_hash IN (SELECT nonce_hash FROM auth_challenges WHERE expires_at<=? ORDER BY expires_at LIMIT 64)',now).run();
   h.append('set-cookie',gAuthSetCookie(gAuthNonceCookie,nonce,gAuthNonceTtlMs/1000));
   return reply(200,{nonce,expiresAt});
  }
  const input=await gAuthBody(request),nonce=gAuthGetCookie(request,gAuthNonceCookie);
  if(!input||!nonce||typeof input.credential!=='string')return error(400,'invalid_request');
  if(input.legacyToken!==undefined&&input.legacyToken!==null&&typeof input.legacyToken!=='string')return error(400,'invalid_legacy_token');
  const digest=await gAuthHash(nonce);
  if(!await gAuthQuery(db,'SELECT 1 FROM auth_challenges WHERE nonce_hash=? AND expires_at>?',digest,now).first())return error(401,'challenge_expired');
  const claims=await gAuthVerifyGoogle(input.credential,clientId,nonce);
  // Single use even across concurrent requests. Signature validation before
  // consumption leaves retry possible for a transient JWKS outage.
  if(!await gAuthQuery(db,'DELETE FROM auth_challenges WHERE nonce_hash=? AND expires_at>? RETURNING nonce_hash',digest,Date.now()).first())return error(401,'challenge_expired');
  h.append('set-cookie',gAuthSetCookie(gAuthNonceCookie,'',0));
  const user=await gAuthAccountFor(db,claims,input.legacyToken,Date.now());
  const token=gAuthHex(32);
  await gAuthQuery(db,'INSERT INTO auth_sessions(token_hash,google_sub,client_id,expires_at) VALUES (?,?,?,?)',await gAuthHash(token),claims.sub,clientId,Date.now()+gAuthSessionTtlMs).run();
  const previous=gAuthGetCookie(request,gAuthSessionCookie);
  if(previous)await gAuthQuery(db,'DELETE FROM auth_sessions WHERE token_hash=?',await gAuthHash(previous)).run();
  await gAuthQuery(db,'DELETE FROM auth_sessions WHERE token_hash IN (SELECT token_hash FROM auth_sessions WHERE expires_at<=? ORDER BY expires_at LIMIT 64)',Date.now()).run();
  h.append('set-cookie',gAuthSetCookie(gAuthSessionCookie,token,gAuthSessionTtlMs/1000));
  return reply(200,{user});
 }catch(err){
  if(err.message==='invalid_token')return error(401,'invalid_google_token');
  if(err.message==='google_unavailable')return error(503,'google_unavailable');
  if(err.message==='legacy_already_linked')return error(409,'legacy_already_linked');
  if(err.message==='invalid_legacy_token')return error(400,'invalid_legacy_token');
  return error(503,'storage_unavailable');
 }
}
