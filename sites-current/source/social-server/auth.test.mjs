import assert from 'node:assert/strict';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {createHash,generateKeyPairSync,sign} from 'node:crypto';
import {handleAuth,getAuthSession} from './auth.mjs';

const schema=['0000_social','0001_presence','0002_player_signature','0003_chat','0004_google_auth'].map(id=>readFileSync(new URL('./drizzle/'+id+'.sql',import.meta.url),'utf8')).join('\n');
const app='https://airport-rpg.example.test';
const clientId='12345-web.apps.googleusercontent.com';
const good=generateKeyPairSync('rsa',{modulusLength:2048});
const evil=generateKeyPairSync('rsa',{modulusLength:2048});
const jwk={...good.publicKey.export({format:'jwk'}),kid:'test-login-key',alg:'RS256',use:'sig'};
const asBase64=value=>Buffer.from(JSON.stringify(value)).toString('base64url');
const sha=value=>createHash('sha256').update(value).digest('hex');
function jwt(nonce,overrides={},key=good,extraHeader={}){
 const now=Math.floor(Date.now()/1000);
 const header=asBase64({alg:'RS256',kid:jwk.kid,typ:'JWT',...extraHeader});
 const payload=asBase64({iss:'https://accounts.google.com',sub:'google-sub-one',aud:clientId,iat:now,exp:now+3500,nonce,name:'測試 旅客',email:'PRIVATE@example.test',...overrides});
 const data=header+'.'+payload;
 return data+'.'+sign('RSA-SHA256',Buffer.from(data),key.privateKey).toString('base64url');
}
function setup(){
 const sql=new DatabaseSync(':memory:');sql.exec(schema);
 const env={GOOGLE_CLIENT_ID:clientId,DB:{
  prepare(query){return {bind(...args){const q=sql.prepare(query);return{
   async first(){return q.get(...args)??null;},
   async all(){return {results:q.all(...args)};},
   async run(){return {meta:q.run(...args)};},
  };}};},
 }};
 const request=(path,{data,method=data===undefined?'GET':'POST',cook,origin=app,configuration=env,headers={}}={})=>{
  const hdr=new Headers(headers);
  if(origin!==null)hdr.set('origin',origin);
  if(data!==undefined)hdr.set('content-type','application/json');
  if(cook)hdr.set('cookie',cook);
  return {req:new Request(app+path,{method,headers:hdr,body:data===undefined?undefined:JSON.stringify(data)}),configuration};
 };
 const call=(path,opts)=>{const {req,configuration}=request(path,opts);return handleAuth(req,configuration)};
 return {sql,env,call,request};
}
const cookies=res=>Object.fromEntries(res.headers.getSetCookie().map(s=>s.split(';')[0].split('=')));
const nonceCookie=val=>'__Host-everrich_nonce='+val;
const sessionCookie=val=>'__Host-everrich_session='+val;
async function begin(call){
 const response=await call('/api/auth/challenge',{data:{}});
 assert.equal(response.status,200);
 const json=await response.json();
 assert.match(json.nonce,/^[0-9a-f]{64}$/);
 assert.equal(cookies(response)['__Host-everrich_nonce'],json.nonce);
 assert.match(response.headers.get('set-cookie'),/HttpOnly; Secure; SameSite=Lax/);
 return {nonce:json.nonce,cook:nonceCookie(json.nonce)};
}
async function logIn(call,{claims={},legacyToken}={}){
 const {nonce,cook}=await begin(call);
 const response=await call('/api/auth/google',{cook,data:{credential:jwt(nonce,claims),legacyToken}});
 return {response,body:await response.json(),token:cookies(response)['__Host-everrich_session']};
}

test('unconfigured or malformed Client ID acts as guest and forbids login; strict same-origin POST',async()=>{
 const {call,env}=setup();
 for(const id of [undefined,'not-a-client-id']){
  const config={...env,GOOGLE_CLIENT_ID:id};
  const status=await call('/api/auth/status',{configuration:config});
  assert.deepEqual(await status.json(),{configured:false,clientId:null,user:null});
  for(const path of ['/api/auth/challenge','/api/auth/google'])assert.equal((await call(path,{configuration:config,data:{}})).status,503);
 }
 assert.equal((await call('/api/auth/challenge',{data:{},origin:'https://evil.example.test'})).status,403);
 assert.equal((await call('/api/auth/challenge',{data:{},origin:null})).status,403);
 assert.equal((await call('/api/auth/status',{origin:'https://evil.example.test'})).status,403);
 assert.equal((await call('/api/auth/challenge')).status,405);
});

test('verified account, strict JWT and nonce checks, UID stability, legacy migration, and session revocation',async t=>{
 t.mock.method(globalThis,'fetch',async url=>{
  assert.equal(url,'https://www.googleapis.com/oauth2/v3/certs');
  return new Response(JSON.stringify({keys:[jwk]}),{headers:{'cache-control':'public, max-age=300'}});
 });
 const {sql,env,call,request}=setup();
 const status=await call('/api/auth/status');
 assert.deepEqual(await status.json(),{configured:true,clientId,user:null});
 const {nonce,cook}=await begin(call);
 const attempt=credential=>call('/api/auth/google',{data:{credential},cook});
 const now=Math.floor(Date.now()/1000);
 for(const invalid of [
  jwt(nonce,{aud:'wrong.apps.googleusercontent.com'}),
  jwt(nonce,{azp:'wrong.apps.googleusercontent.com'}),
  jwt(nonce,{iss:'https://evil.example.test'}),
  jwt(nonce,{exp:now-1}),
  jwt(nonce,{iat:now+600}),
  jwt('wrong-nonce'),
  jwt(nonce,{},evil),
  jwt(nonce,{},good,{alg:'none'}),
  jwt(nonce,{},good,{kid:'unknown'}),
  'bad.jwt.value',
 ]){
  const result=await attempt(invalid);
  assert.equal(result.status,401);
 }
 // A copied real token cannot be consumed without the challenge cookie.
 assert.equal((await call('/api/auth/google',{data:{credential:jwt(nonce)}})).status,400);
 const login=await attempt(jwt(nonce));
 assert.equal(login.status,200);
 const account=(await login.json()).user;
 const token=cookies(login)['__Host-everrich_session'];
 assert.match(account.uid,/^[A-HJ-NP-Z2-9]{12}$/);
 assert.equal(account.nickname,'旅客','the Google display name is not used as a public game nickname');
 assert.deepEqual(Object.keys(account).sort(),['nickname','uid']);
 assert.ok(token);
 const sc=login.headers.getSetCookie().find(s=>s.startsWith('__Host-everrich_session='));
 assert.match(sc,/Max-Age=604800; HttpOnly; Secure; SameSite=Lax/);
 assert.deepEqual(sql.prepare('SELECT uid,nickname FROM social_players').get(),Object.assign(Object.create(null),account));
 assert.equal(sql.prepare('SELECT token_hash FROM auth_sessions').get().token_hash,sha(token));
 assert.ok(!JSON.stringify(sql.prepare('SELECT * FROM auth_accounts').all()).includes('PRIVATE@example.test'));
 assert.equal((await attempt(jwt(nonce))).status,401,'challenge may be consumed only once');
 assert.equal(sql.prepare('SELECT count(*) AS n FROM auth_sessions').get().n,1);
 assert.deepEqual(await getAuthSession(request('/api/auth/status',{cook:sessionCookie(token)}).req,env),account);
 for(const forged of [
  request('/api/auth/status',{cook:sessionCookie('0'.repeat(64))}).req,
  request('/api/auth/status',{headers:{authorization:'Bearer '+token}}).req,
  request('/api/auth/status',{cook:sessionCookie(token)+'; '+sessionCookie(token)}).req,
  request('/api/auth/status?uid='+account.uid).req,
 ])assert.equal(await getAuthSession(forged,env),null);
 assert.equal(await getAuthSession(request('/api/auth/status',{cook:sessionCookie(token)}).req,{...env,GOOGLE_CLIENT_ID:'new.apps.googleusercontent.com'}),null);
 // Another browser proves the same Google account; its gameplay UID is stable.
 const again=await logIn(call);
 assert.equal(again.response.status,200);
 assert.deepEqual(again.body.user,account);
 assert.notEqual(again.token,token);
 assert.equal(sql.prepare('SELECT count(*) AS n FROM social_players').get().n,1);
 // Revoke only this session; an account can be signed in on a second device.
 const logout=await call('/api/auth/logout',{cook:sessionCookie(token),data:{}});
 assert.equal(logout.status,200);
 assert.match(logout.headers.getSetCookie()[0],/Max-Age=0; HttpOnly; Secure; SameSite=Lax/);
 assert.equal(await getAuthSession(request('/api/auth/status',{cook:sessionCookie(token)}).req,env),null);
 assert.ok(await getAuthSession(request('/api/auth/status',{cook:sessionCookie(again.token)}).req,env));
 sql.prepare('UPDATE auth_sessions SET expires_at=0').run();
 assert.equal(await getAuthSession(request('/api/auth/status',{cook:sessionCookie(again.token)}).req,env),null);
 // Legacy account migration needs the original random token, not a supplied UID.
 const legacyUid='3456789ABCDE',legacyToken='a'.repeat(64);
 sql.prepare('INSERT INTO social_players(uid,credential_hash,nickname,island_name) VALUES (?,?,?,?)').run(legacyUid,sha(legacyToken),'原有玩家','原島');
 let linked=await logIn(call,{claims:{sub:'new-sub'},legacyToken:'b'.repeat(64)});
 assert.equal(linked.response.status,400);
 assert.equal(sql.prepare('SELECT count(*) AS n FROM auth_accounts').get().n,1);
 linked=await logIn(call,{claims:{sub:'new-sub'},legacyToken});
 assert.equal(linked.response.status,200);
 assert.deepEqual(linked.body.user,{uid:legacyUid,nickname:'原有玩家'});
 assert.equal(sql.prepare('SELECT island_name FROM social_players WHERE uid=?').get(legacyUid).island_name,'原島');
 const steal=await logIn(call,{claims:{sub:'third-sub'},legacyToken});
 assert.equal(steal.response.status,409);
 assert.equal(steal.body.error,'legacy_already_linked');
 const keep=await logIn(call,{legacyToken});
 assert.deepEqual(keep.body.user,account,'existing Google account never switches UID');
 const stale=await begin(call);
 sql.prepare('UPDATE auth_challenges SET expires_at=0').run();
 assert.equal((await call('/api/auth/google',{cook:stale.cook,data:{credential:jwt(stale.nonce)}})).status,401);
});
