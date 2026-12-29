import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {handleSocial,presencePayload} from './api.mjs';
import {seedAccount,testGoogleClientId,testSessionCookie} from './test-accounts.mjs';
import {presenceRoomIds} from './presence-catalog.mjs';

const schema=['0000_social','0001_presence','0002_player_signature','0003_chat','0004_google_auth','0007_airport_guest'].map(id=>readFileSync(new URL('./drizzle/'+id+'.sql',import.meta.url),'utf8')).join('\n');
const app='https://airport-rpg.example.test',backend='https://game-social.example.test';
function setup(){
 const database=new DatabaseSync(':memory:');database.exec(schema);
 const env={GOOGLE_CLIENT_ID:testGoogleClientId,SOCIAL_ALLOWED_ORIGIN:app,DB:{
  prepare(sql){return {bind(...args){const q=database.prepare(sql);return {
   async first(){return q.get(...args)??null;},
   async all(){return {results:q.all(...args)};},
   async run(){return {meta:q.run(...args)};},
  };}};},
 }};
 const call=(path,{data,token,method=data===undefined?'GET':'POST',origin=app,raw,headers={},url=backend,configuration=env}={})=>{
  const h=new Headers(headers);
  if(origin!==null)h.set('origin',origin);
  if(token)h.set('cookie',testSessionCookie(token));
  if(data!==undefined)h.set('content-type','application/json');
  return handleSocial(new Request(url+path,{method,headers:h,body:raw??(data===undefined?undefined:JSON.stringify(data))}),configuration);
 };
 call.seed=(nickname,fields)=>seedAccount(database,nickname,fields);
 return {database,env,call};
}
const get=async response=>({status:response.status,...await response.json()});
const me='/api/social/me',invite='/api/social/invite',friends='/api/social/friends',respond='/api/social/respond',visit='/api/social/visit/';
const profile=async (call,nickname,more={})=>{const seeded=call.seed(nickname,more);return {...seeded,status:200};};

test('independent persistent player UIDs, stable profile edits, credentials hidden from reads',async()=>{
 const {call,database}=setup();
 const alice=await profile(call,'阿澄');
 const bob=await profile(call,'布丁');
 assert.equal(alice.status,200);assert.equal(bob.status,200);
 assert.match(alice.player.uid,/^[A-HJ-NP-Z2-9]{12}$/);
 assert.notEqual(alice.player.uid,bob.player.uid);
 assert.match(alice.token,/^[a-f0-9]{64}$/);
 const stored=database.prepare('SELECT credential_hash FROM social_players WHERE uid=?').get(alice.player.uid).credential_hash;
 assert.match(stored,/^[a-f0-9]{64}$/);assert.notEqual(stored,alice.token);
 assert.deepEqual(await get(await call(me)),{status:401,error:'sign_in_required'});
 assert.deepEqual(await get(await call(me,{token:alice.token})),{status:200,player:alice.player});
 assert.equal((await call(me,{headers:{authorization:'Bearer '+alice.legacy}})).status,401);
 assert.equal((await call(me,{data:{nickname:'訪客'}})).status,401);
 assert.deepEqual(await get(await call(me,{token:'invalid',data:{nickname:'假'}})),{status:401,error:'sign_in_required'});
 const update=await get(await call(me,{token:alice.token,data:{islandName:'海風小屋',greeting:'今天也歡迎回家'}}));
 assert.deepEqual(update,{status:200,player:{uid:alice.player.uid,nickname:'阿澄',islandName:'海風小屋',greeting:'今天也歡迎回家'}});
 assert.equal((await get(await call(me,{token:bob.token}))).player.islandName,'初始之島');
});
test('invite recipient alone may accept; mutual friends can visit but strangers and pending cannot',async()=>{
 const {call}=setup();
 const alice=await profile(call,'阿澄');
 const bob=await profile(call,'布丁',{islandName:'布丁島',greeting:'歡迎來住一晚'});
 const charlie=await profile(call,'小灰');
 const bShort={uid:bob.player.uid,nickname:'布丁'},aShort={uid:alice.player.uid,nickname:'阿澄'};
 assert.equal((await call(invite,{token:alice.token,data:{uid:bob.player.uid.toLowerCase()}})).status,200);
 assert.equal((await call(invite,{token:bob.token,data:{uid:alice.player.uid}})).status,409);
 assert.deepEqual(await get(await call(friends,{token:alice.token})),{status:200,friends:[],incoming:[],outgoing:[bShort]});
 assert.deepEqual(await get(await call(friends,{token:bob.token})),{status:200,friends:[],incoming:[aShort],outgoing:[]});
 assert.equal((await call(visit+bob.player.uid,{token:alice.token})).status,403);
 assert.equal((await call(respond,{token:alice.token,data:{uid:bob.player.uid,accept:true}})).status,404);
 assert.equal((await call(respond,{token:charlie.token,data:{uid:alice.player.uid,accept:true}})).status,404);
 assert.equal((await call(respond,{token:bob.token,data:{uid:alice.player.uid,accept:true}})).status,200);
 assert.deepEqual(await get(await call(friends,{token:alice.token})),{status:200,friends:[bShort],incoming:[],outgoing:[]});
 assert.deepEqual(await get(await call(visit+bob.player.uid,{token:alice.token})),{status:200,island:bob.player});
 assert.deepEqual(await get(await call(visit+alice.player.uid,{token:bob.token})),{status:200,island:alice.player});
 assert.equal((await call(visit+bob.player.uid,{token:charlie.token})).status,403);
 assert.equal((await call(visit+bob.player.uid)).status,401);
 assert.equal((await call(visit+bob.player.uid,{token:alice.token,data:{greeting:'不准改'}})).status,404);
 assert.deepEqual(await get(await call(visit+bob.player.uid,{token:alice.token})),{status:200,island:bob.player});
});
test('recipient can reject; quota applies even to repeatedly searched invalid targets',async()=>{
 const {call}=setup();
 const alice=await profile(call,'阿澄'),bob=await profile(call,'布丁');
 assert.equal((await call(invite,{token:alice.token,data:{uid:bob.player.uid}})).status,200);
 assert.equal((await call(respond,{token:bob.token,data:{uid:alice.player.uid,accept:false}})).status,200);
 assert.deepEqual(await get(await call(friends,{token:alice.token})),{status:200,friends:[],incoming:[],outgoing:[]});
 for(let i=0;i<17;i++)assert.equal((await call(invite,{token:alice.token,data:{uid:'222222222222'}})).status,404);
 assert.deepEqual(await get(await call(invite,{token:alice.token,data:{uid:bob.player.uid}})),{status:429,error:'invite_limit'});
});
test('exact CORS origin, bounded inputs, schema health, production-style same-origin defaults',async()=>{
 const {call,env}=setup();const {token}=await profile(call,'旅人');
 const ok=await call(me,{method:'OPTIONS'});
 assert.equal(ok.status,204);assert.equal(ok.headers.get('access-control-allow-origin'),app);
 const bad=await call(me,{method:'OPTIONS',origin:'https://evil.example.test'});
 assert.equal(bad.status,403);assert.equal(bad.headers.get('access-control-allow-origin'),null);
 assert.equal((await call(me,{origin:null,data:{nickname:'阿澄'}})).status,403);
 assert.equal((await call(me,{token,data:{nickname:'甲'.repeat(13)}})).status,400);
 assert.equal((await call(me,{token,data:{nickname:'阿澄\u202e'}})).status,400);
 assert.equal((await call(me,{token,data:{nickname:'阿澄',greeting:'x'.repeat(4000)}})).status,400);
 assert.equal((await call(me,{token,method:'POST',raw:'plain'})).status,400);
 assert.equal((await call('/health')).status,200);
 assert.equal((await call('/health',{configuration:{},origin:null})).status,503);
 assert.equal((await call(me,{url:app,configuration:{DB:env.DB,GOOGLE_CLIENT_ID:testGoogleClientId},token,data:{nickname:'布丁'}})).status,200);
});

const presencePath='/api/social/presence';
const at=(room,x=0)=>({room,x,y:0,z:0,yaw:0,moving:false,look:'female-city',wear:['tide-satchel']});
test('all playable rooms and split aircraft cabins are accepted, invalid private rooms and costumes rejected',()=>{
 for(const room of presenceRoomIds)assert.equal(presencePayload(at(room))?.room,room);
 for(const room of ['home:222222222222','sea-expedition-cabin-out','sea-expedition-cabin-back'])assert.equal(presencePayload(at(room))?.room,room);
 assert.equal(presencePayload(at('tpe-not-a-scene')),null);
 assert.equal(presencePayload(at('home:bad')),null);
 assert.equal(presencePayload({...at('starter-island',Infinity)}),null);
 assert.equal(presencePayload({...at('starter-island',1025)}),null);
 assert.equal(presencePayload({...at('starter-island'),wear:['fake']}),null);
 assert.equal(presencePayload({...at('starter-island'),wear:['tide-satchel','tide-satchel']}),null);
});
test('poll mirrors position between independent players, suppresses unchanged writes, expires and leaves',async t=>{
 t.mock.timers.enable({apis:['Date'],now:new Date('2026-12-21T00:00:00Z')});
 const {call,database}=setup();
 const alice=await profile(call,'阿澄'),bob=await profile(call,'布丁');
 const poll=async (user,data)=>get(await call(presencePath,{token:user.token,data}));
 const first=await poll(alice,at('starter-island'));
 assert.equal(first.status,200);assert.deepEqual(first.players,[]);
 const hello=await poll(bob,{...at('starter-island',2.015),moving:true});
 assert.deepEqual(hello.players,[{id:first.self,name:'阿澄',x:0,y:0,z:0,yaw:0,moving:false,look:'female-city',wear:['tide-satchel']}]);
 const stale=()=>{
  return database.prepare('SELECT seen_at FROM social_presence WHERE uid=?').get(alice.player.uid)?.seen_at;
 };
 const began=stale();
 const limited=await call(presencePath,{token:alice.token,data:at('starter-island')});
 assert.equal(limited.status,429);
 assert.equal(limited.headers.get('retry-after'),'1');
 t.mock.timers.tick(750);
 assert.deepEqual(await poll(alice,at('starter-island')),{
  status:200,self:first.self,players:[{id:hello.self,name:'布丁',x:2,y:0,z:0,yaw:0,moving:true,look:'female-city',wear:['tide-satchel']}],
 });
 assert.equal(stale(),began);
 t.mock.timers.tick(4250);
 await poll(alice,at('starter-island'));
 assert.equal(stale(),Date.now());
 t.mock.timers.tick(12_001);
 assert.deepEqual((await poll(bob,at('starter-island'))).players,[]);
 assert.equal(stale(),undefined);
 const roomChange=await poll(alice,at('sea-expedition-cabin-out'));
 assert.notEqual(roomChange.self,first.self);
 t.mock.timers.tick(500);
 const next=await poll(alice,at('sea-expedition-cabin-back'));
 assert.notEqual(roomChange.self,next.self);
 assert.equal((await call(presencePath,{token:alice.token,method:'DELETE',origin:null})).status,403);
 assert.deepEqual(await get(await call(presencePath,{token:alice.token,method:'DELETE'})),{status:200,ok:true});
 assert.equal(database.prepare('SELECT COUNT(*) AS n FROM social_presence WHERE uid=?').get(alice.player.uid).n,0);
});
test('background presence is idle, survives a throttled browser, and still expires',async t=>{
 t.mock.timers.enable({apis:['Date'],now:new Date('2026-12-23T00:00:00Z')});
 const {call}=setup(),alice=await profile(call,'甲'),bob=await profile(call,'乙');
 const poll=(user,data)=>call(presencePath,{token:user.token,data}).then(get);
 const data=at('starter-island');
 const hidden=await poll(alice,{...data,background:true,moving:true});
 t.mock.timers.tick(61_000);
 assert.equal((await poll(bob,data)).players.find(p=>p.id===hidden.self)?.moving,false);
 const renewed=await poll(alice,{...data,background:true});
 assert.equal(renewed.self,hidden.self);
 t.mock.timers.tick(75_001);
 assert.equal((await poll(bob,data)).players.length,0);
});
test('authenticated non-friends may join public island rooms; owner UIDs are distinct and must exist',async t=>{
 t.mock.timers.enable({apis:['Date'],now:new Date('2026-12-22T00:00:00Z')});
 const {call}=setup();
 const alice=await profile(call,'甲'),bob=await profile(call,'乙'),charlie=await profile(call,'丙');
 const room='home:'+alice.player.uid;
 const poll=async (user,atRoom=room)=>get(await call(presencePath,{token:user?.token,data:at(atRoom)}));
 assert.deepEqual(await poll(null),{status:401,error:'sign_in_required'});
 assert.deepEqual(await poll(charlie,'home:222222222222'),{status:404,error:'uid_not_found'});
 assert.deepEqual((await poll(alice)).players,[]);
 assert.equal((await poll(bob)).players[0].name,'甲');
 t.mock.timers.tick(500);
 assert.deepEqual((await poll(charlie,'home:'+charlie.player.uid)).players,[]);
 assert.equal((await call(invite,{token:alice.token,data:{uid:bob.player.uid}})).status,200);
 assert.equal((await call(respond,{token:bob.token,data:{uid:alice.player.uid,accept:true}})).status,200);
 assert.equal((await call('/api/social/remove',{token:alice.token,data:{uid:bob.player.uid}})).status,200);
 assert.equal((await poll(alice)).players[0].name,'乙','public visitors need not remain friends');
 t.mock.timers.tick(500);
 assert.deepEqual((await poll(charlie)).players.map(p=>p.name).sort(),['乙','甲']);
});
test('public island lookup strips greeting; authenticated friend lookup keeps its previous permission checks',async()=>{
 const {call}=setup();
 const owner=await profile(call,'甲',{islandName:'暖島',greeting:'私人招呼'}),guest=await profile(call,'乙');
 const target='/api/social/public-island/'+owner.player.uid;
 assert.deepEqual(await get(await call(target)),{status:401,error:'sign_in_required'});
 assert.deepEqual(await get(await call('/api/social/public-island/222222222222',{token:guest.token})),{status:404,error:'uid_not_found'});
 assert.equal((await call('/api/social/public-island/',{token:guest.token})).status,400);
 assert.deepEqual(await get(await call(target,{token:guest.token})),{status:200,island:{...owner.player,greeting:''}});
 assert.equal((await call(visit+owner.player.uid,{token:guest.token})).status,403);
 assert.equal((await call(invite,{token:owner.token,data:{uid:guest.player.uid}})).status,200);
 assert.equal((await call(respond,{token:guest.token,data:{uid:owner.player.uid,accept:true}})).status,200);
 assert.equal((await get(await call(visit+owner.player.uid,{token:guest.token}))).island.greeting,'私人招呼');
 assert.equal((await get(await call(target,{token:guest.token}))).island.greeting,'');
 assert.equal((await call(target,{token:guest.token,data:{islandName:'改名'}})).status,404);
 assert.equal((await get(await call(target,{token:guest.token}))).island.islandName,'暖島');
});

const online='/api/social/online';
test('online roster requires auth, lists active public locations, and hides home UIDs and simulation data',async t=>{
 t.mock.timers.enable({apis:['Date'],now:new Date('2026-12-24T00:00:00Z')});
 const {call,database}=setup();
 const alice=await profile(call,'甲'),bob=await profile(call,'乙'),charlie=await profile(call,'丙');
 assert.deepEqual(await get(await call(online)),{status:401,error:'sign_in_required'});
 assert.deepEqual(await get(await call(online,{token:'invalid'})),{status:401,error:'sign_in_required'});
 assert.equal((await call(online,{token:alice.token,data:{}})).status,404);
 for(const [person,room] of [[alice,'starter-island'],[bob,'home:'+alice.player.uid],[charlie,'plaza']]){
  assert.equal((await call(presencePath,{token:person.token,data:at(room)})).status,200);
 }
 database.prepare('UPDATE social_presence SET expires_at=? WHERE uid=?').run(Date.now(),charlie.player.uid);
 const response=await call(online,{token:alice.token});
 assert.equal(response.headers.get('cache-control'),'no-store');
 assert.deepEqual(await get(response),{status:200,players:[
  {name:'甲',room:'starter-island',self:true},{name:'乙',room:'public-island',self:false},
 ],total:2,more:false});
 database.prepare('UPDATE social_presence SET room=? WHERE uid=?').run('private-unsupported',bob.player.uid);
 assert.deepEqual(await get(await call(online,{token:bob.token})),{status:200,players:[
   {name:'甲',room:'starter-island',self:false},
 ],total:1,more:false});
});

test('online roster is capped at 48, includes an active caller even beyond the newest rows, and reports overflow',async t=>{
 t.mock.timers.enable({apis:['Date'],now:new Date('2026-12-25T00:00:00Z')});
 const {call,database}=setup();
 const own=await profile(call,'排行自己');
 assert.equal((await call(presencePath,{token:own.token,data:at('starter-island')})).status,200);
 t.mock.timers.tick(500);
 const addPlayer=database.prepare('INSERT INTO social_players (uid,credential_hash,nickname) VALUES(?,?,?)');
 const addPresence=database.prepare(`INSERT INTO social_presence (uid,avatar_id,room,x,y,z,yaw,moving,look,wear,seen_at,expires_at)
 VALUES (?,?,'plaza',0,0,0,0,0,'male','[]',?,?)`);
 for(let i=0;i<50;i++){
  const uid='other-'+i;
  addPlayer.run(uid,'scope-'+i,'訪客 '+i);database.prepare('INSERT INTO auth_accounts(google_sub,uid,created_at) VALUES (?,?,?)').run('test-other-'+i,uid,Date.now());
  addPresence.run(uid,'ephemeral-'+i,Date.now(),Date.now()+12000+i);
 }
 const roster=await get(await call(online,{token:own.token}));
 assert.equal(roster.status,200);assert.equal(roster.players.length,48);assert.equal(roster.more,true);assert.equal(roster.total,51);
 assert.deepEqual(roster.players[0],{name:'排行自己',room:'starter-island',self:true});
 assert.equal(roster.players.filter(p=>p.self).length,1);
 assert.equal(roster.players[1].name,'訪客 49');
 assert.ok(roster.players.every(player=>Object.keys(player).join(',')==='name,room,self'));
});

test('a signed-in nearby player can see a card; editing is private to its owner',async t=>{
 t.mock.timers.enable({apis:['Date'],now:new Date('2026-12-24T01:00:00Z')});
 const {call}=setup();
 const alice=await profile(call,'茗禾',{greeting:'不要放到名片上的島嶼招呼'}),bob=await profile(call,'榛果');
 const mine='/api/social/signature';
 const read=(path,token)=>call(path,{token}).then(get);
 const poll=(user,data)=>call(presencePath,{token:user.token,data}).then(get);
 const initial=await read(mine,alice.token);
 assert.equal(initial.uid,alice.player.uid);
 assert.ok(initial.signature);
 assert.equal((await read(mine,alice.token)).signature,initial.signature);
 assert.equal((await read(mine)).status,401);
 const edit=signature=>call(mine,{token:alice.token,data:{uid:bob.player.uid,signature}}).then(get);
 assert.equal((await edit('🌊 '.repeat(61))).status,400);
 const signed=(await edit('  窗邊看海  ')).signature;
 assert.equal(signed,'窗邊看海');
 assert.notEqual((await read(mine,bob.token)).signature,signed);
 const here=await poll(alice,at('hq-7f',2)),other=await poll(bob,at('hq-6f',2));
 const card='/api/social/presence/profile/'+here.self;
 assert.equal((await read(card)).status,401);
 assert.equal((await read(card,bob.token)).status,404);
 assert.equal((await read(card,alice.token)).status,404);
 t.mock.timers.tick(600);
 const far=await poll(bob,at('hq-7f',12));
 assert.notEqual(other.self,far.self);
 assert.equal((await read(card,bob.token)).status,404);
 assert.ok(far.players.every(p=>!('uid' in p)&&!('signature' in p)));
 t.mock.timers.tick(600);
 await poll(bob,at('hq-7f',3));
 assert.deepEqual(await read(card,bob.token),{status:200,card:{uid:alice.player.uid,name:'茗禾',signature:signed}});
 assert.equal((await edit('')).signature,initial.signature);
 assert.equal((await read(card,bob.token)).card.signature,initial.signature);
 t.mock.timers.tick(12_001);
 assert.equal((await read(card,bob.token)).status,404);
});

test('chat separates same-scene and world history, validates authorship, and limits sends',async t=>{
 t.mock.timers.enable({apis:['Date'],now:new Date('2026-12-26T01:00:00Z')});
 const {call,database}=setup();
 const [alice,bob,other]=await Promise.all(['小晴','阿海','旅人'].map(n=>profile(call,n)));
 const room='hq-7f',second='hq-6f',route='/api/social/chat';
 const poll=(user,zone)=>call(presencePath,{token:user.token,data:at(zone)}).then(get);
 await poll(alice,room);await poll(bob,room);await poll(other,second);
 const say=(sender,scope,place,message)=>call(route,{token:sender.token,data:{scope,room:place,message,name:'假名'}}).then(get);
 const read=(user,scope,place)=>call(route+'?'+new URLSearchParams({scope,room:place}),{token:user?.token}).then(get);
 assert.equal((await read(null,'world','')).status,401);
 assert.equal((await read(other,'scene',room)).status,409);
 assert.equal((await say(other,'scene',room,'不應進來')).status,409);
 assert.equal((await say(alice,'scene',room,'')).status,400);
 assert.equal((await say(alice,'scene',room,'海'.repeat(181))).status,400);
 const sent=await say(alice,'scene',room,'  到登機門等你  ');
 assert.equal(sent.status,201);
 assert.deepEqual(sent.message,{id:sent.message.id,name:'小晴',text:'到登機門等你',own:true});
 assert.equal((await say(alice,'world','','過快')).status,429);
 const received=(await read(bob,'scene',room)).messages;
 assert.deepEqual(received,[{...sent.message,own:false}]);
 assert.equal((await read(other,'scene',second)).messages.length,0);
 assert.equal((await read(bob,'world','')).messages.length,0);
 t.mock.timers.tick(1600);
 const broadcast=await say(alice,'world','','大家好');
 assert.equal(broadcast.status,201);
 assert.deepEqual((await read(other,'world','')).messages,[{...broadcast.message,own:false}]);
 assert.deepEqual((await read(bob,'scene',room)).messages,received);
 t.mock.timers.tick(24*60*60*1000+5);
 assert.deepEqual((await read(bob,'world','')).messages,[]);
 await say(alice,'world','','新訊息');
 assert.equal(database.prepare('SELECT count(*) AS n FROM social_chat').get().n,1);
});

test('airport guest identity restores old unbound UID and never authenticates a Google-bound UID',async()=>{
 const {call,database,env}=setup();
 const noGoogle={DB:env.DB,SOCIAL_ALLOWED_ORIGIN:app};
 const legacy='c'.repeat(64),guestUid='ABCD2345EFGH';
 const {createHash}=await import('node:crypto');
 database.prepare('INSERT INTO social_players(uid,credential_hash,nickname,island_name) VALUES (?,?,?,?)')
  .run(guestUid,createHash('sha256').update(legacy).digest('hex'),'原旅客','原島');
 const provision=(data,headers={})=>call('/api/social/guest',{data,headers,configuration:noGoogle});
 const restored=await provision({legacyToken:legacy});
 assert.equal(restored.status,200);
 const cookie=restored.headers.get('set-cookie');
 assert.match(cookie,/^__Host-everrich_guest=[a-f0-9]{64}; Path=\/; Max-Age=31536000; HttpOnly; Secure; SameSite=Lax$/);
 assert.equal((await restored.json()).player.uid,guestUid);
 const requestHeaders={cookie:cookie.split(';')[0]};
 assert.deepEqual((await (await call(me,{headers:requestHeaders,configuration:noGoogle})).json()).player,{uid:guestUid,nickname:'原旅客',islandName:'原島',greeting:''});
 const first=await provision({},requestHeaders);
 assert.equal((await first.json()).player.uid,guestUid);
 assert.equal((await call('/api/social/guest',{data:{},origin:'https://untrusted.example',configuration:noGoogle})).status,403);
 assert.equal((await call(me,{headers:{authorization:'Bearer '+legacy},configuration:noGoogle})).status,401);
 // Google-bound accounts cannot be read or impersonated by legacy tokens.
 database.prepare('INSERT INTO auth_accounts(google_sub,uid,created_at) VALUES (?,?,?)').run('google-linked',guestUid,Date.now());
 assert.equal((await call(me,{headers:requestHeaders,configuration:noGoogle})).status,401);
 const fresh=await provision({legacyToken:legacy});
 assert.equal(fresh.status,201);assert.notEqual((await fresh.json()).player.uid,guestUid);
 assert.equal(database.prepare('SELECT nickname FROM social_players WHERE uid=?').get(guestUid).nickname,'原旅客');
});

test('two guest browsers with Google unconfigured can see, chat, and befriend each other',async()=>{
 const {call,database,env}=setup();
 const config={DB:env.DB,SOCIAL_ALLOWED_ORIGIN:app};
 const make=async nickname=>{
  const provision=await call('/api/social/guest',{data:{},configuration:config});
  assert.equal(provision.status,201);
  const cookie=provision.headers.get('set-cookie').split(';')[0],{player}=await provision.json();
  const send=(path,data,method)=>call(path,{data,method,headers:{cookie},configuration:config});
  await send(me,{nickname});
  return {player,cookie,send};
 };
 const A=await make('旅客甲'),B=await make('旅客乙');
 assert.notEqual(A.player.uid,B.player.uid);
 const room='t2hall',a=await (await A.send(presencePath,at(room,1))).json(),b=await (await B.send(presencePath,at(room,2))).json();
 assert.ok(b.players.find(x=>x.id===a.self&&x.name==='旅客甲'));
 const roster=await (await A.send('/api/social/online')).json();assert.equal(roster.total,2);
 assert.equal((await A.send('/api/social/chat',{scope:'world',message:'全區你好'})).status,201);
 assert.equal((await (await B.send('/api/social/chat?scope=world')).json()).messages.at(-1).text,'全區你好');
 assert.equal((await B.send('/api/social/chat',{scope:'scene',room,message:'同區你好'})).status,201);
 assert.equal((await (await A.send('/api/social/chat?scope=scene&room='+room)).json()).messages.at(-1).text,'同區你好');
 assert.equal((await A.send('/api/social/invite',{uid:B.player.uid})).status,200);
 assert.equal((await B.send('/api/social/respond',{uid:A.player.uid,accept:true})).status,200);
 assert.equal((await A.send('/api/social/visit/'+B.player.uid)).status,200);
 assert.equal(database.prepare('SELECT count(*) AS n FROM auth_accounts').get().n,0);
 assert.equal((await A.send(presencePath,undefined,'DELETE')).status,200);
});
