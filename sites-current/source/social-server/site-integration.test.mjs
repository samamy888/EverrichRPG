import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {DatabaseSync} from 'node:sqlite';
import {sampleBank,makeFlight} from '../public/portal/flight-rules.mjs';
import {seedAccount,testGoogleClientId,testSessionCookie} from './test-accounts.mjs';
import {createSocialClient} from '../social-client.js';
import {warmupRevision} from '../public/portal/lobby-warmup.mjs';
const staleRevision=String(Number(warmupRevision)-1);

const workerUrl=new URL('../../dist/server/index.js',import.meta.url);
const workerSource=readFileSync(workerUrl); // release suite must build Worker first; never silently skip
const app='https://airport-rpg.wenhui.chatgpt.site';
test('built release serves the game and only approved browser identities can visit each other', async()=>{
 const {default:worker}=await import('data:text/javascript;base64,'+workerSource.toString('base64'));
 const db=new DatabaseSync(':memory:');
 for(const migration of ['0000_social.sql','0001_presence.sql','0002_player_signature.sql','0003_chat.sql','0004_google_auth.sql','0005_flight_rooms.sql','0006_flight_leaderboard.sql','0007_airport_guest.sql'])db.exec(readFileSync(new URL('./drizzle/'+migration,import.meta.url),'utf8'));
 const DB={prepare(sql){return {bind(...args){const q=db.prepare(sql);return {
  async first(){return q.get(...args)??null;},
  async all(){return {results:q.all(...args)};},
  async run(){return {meta:q.run(...args)};},
 };}};}};
 const from=(route,opts={},token=null)=>{
  const h=new Headers(opts.headers);
  if(['POST','DELETE'].includes(opts.method))h.set('origin',app);if(token)h.set('cookie',testSessionCookie(token));
  return worker.fetch(new Request(app+route,{...opts,headers:h}),{DB,GOOGLE_CLIENT_ID:testGoogleClientId});
 };
 const home=await (await from('/')).text();
 assert.match(home,/知識庫 RPG/);assert.match(home,/airport.html/);assert.match(home,/canvas id="runwayCover"/);assert.equal((await from(`/portal/lobby-cover.mjs?v=${warmupRevision}`)).status,200);assert.match((await from('/portal/airport-cover.webp')).headers.get('content-type'),/image\/webp/);assert.equal((await from('/knowledge.html')).status,200);
 const knowledgeHtml=await (await from('/knowledge.html')).text();assert.match(knowledgeHtml,new RegExp(String.raw`flight\.mjs\?v=${warmupRevision}(?![0-9])`));
 const script=await from(`/portal/flight.mjs?v=${warmupRevision}`);assert.equal(script.status,200);assert.match(script.headers.get('cache-control'),/immutable/);assert.match(await script.text(),/movementKey/);
 assert.match((await from('/portal/flight.mjs')).headers.get('cache-control'),/no-cache/);
 assert.match((await from(`/portal/flight.mjs?v=${staleRevision}`)).headers.get('cache-control'),/no-cache/);
 assert.match((await from(`/portal/flight.mjs?v=${warmupRevision}&other=1`)).headers.get('cache-control'),/no-cache/);
 assert.match((await from('/')).headers.get('cache-control'),/no-cache/);
 assert.match((await from('/api/auth/status')).headers.get('cache-control'),/no-store/);
 const warmup=await from(`/portal/warmup-manifest.json?v=${warmupRevision}`);
 assert.equal(warmup.status,200);assert.match(warmup.headers.get('cache-control'),/immutable/);
 const preload=await warmup.json();assert.equal(preload.revision,warmupRevision);assert.equal(preload.airportCore.length,2);assert.equal(preload.knowledgeCore.length,12);
 for(const path of [...preload.airportCore,...preload.knowledgeCore]){const asset=await from(path);assert.equal(asset.status,200,path);assert.match(asset.headers.get('cache-control'),/immutable/);}

 assert.ok(!preload.knowledgeCore.some(p=>p.includes('flight-gpu')));
 const gpu=await from(`/portal/flight-gpu.mjs?v=${warmupRevision}`);assert.equal(gpu.status,200);assert.match(gpu.headers.get('content-type'),/javascript/);assert.match(gpu.headers.get('cache-control'),/immutable/);
 const motion=await from(`/portal/runway-motion.mjs?v=${warmupRevision}`);assert.equal(motion.status,200);assert.match(await motion.text(),/KeyW/);
 const scene=await from(`/portal/runway-scene.mjs?v=${warmupRevision}`);assert.equal(scene.status,200);assert.match(await scene.text(),/drawRunway3D/);
 const html=await (await from('/airport.html')).text();
 assert.ok(html.includes(readFileSync(new URL('../airport.html',import.meta.url),'utf8').match(/v[0-9]+\.[0-9]+/)[0]));assert.match(html,/weatherLabel/);
 const path=html.match(/src="\.\/(assets\/[^"]+\.js)"/)[1];
 const raw=await from('/'+path,{headers:{'accept-encoding':'br, gzip, deflate'}});
 assert.equal(raw.headers.get('content-encoding'),'gzip');
 assert.match(gunzipSync(new Uint8Array(await raw.arrayBuffer())).toString(),/好友與訪島/);
 assert.match(await (await from('/'+path)).text(),/好友與訪島/);
 assert.doesNotMatch(html,/atlasButton|場景圖資|id="reset"/);
 const dateResponse=await from('/api/social/weather');
 assert.equal(dateResponse.status,200);
 const weather=await dateResponse.json();
 assert.ok(Number.isFinite(weather.serverTime));
 assert.ok(['clear','cloudy','rain'].includes(weather.condition));
 assert.equal((await from('/move-save.html')).status,200);
 assert.equal((await from('/.openai/hosting.json')).status,404);
 assert.equal((await from('/health')).status,200);
 const guest=await from('/api/auth/status');assert.deepEqual(await guest.json(),{configured:true,clientId:testGoogleClientId,user:null});
 for(const route of ['/api/social/me','/api/social/online','/api/social/chat?scope=world','/api/flight/rooms'])assert.equal((await from(route)).status,401);
 assert.equal((await from('/api/flight/leaderboard?topic=security')).status,200);
 assert.match(knowledgeHtml,/rankOpen/);assert.match(knowledgeHtml,/rankDialog/);
 assert.equal((await from('/api/social/me',{method:'POST',body:JSON.stringify({nickname:'假的'})})).status,401);
 const aStore=seedAccount(db,'旅人'),bStore=seedAccount(db,'旅人'),cStore=seedAccount(db,'旅人');
 const client=s=>createSocialClient({request:(route,opts)=>from(route,opts,s.token)});
 const alice=client(aStore),bob=client(bStore),third=client(cStore);
 const {uid:A}=await alice.provision(),{uid:B}=await bob.provision();
 assert.notEqual(A,B);
 assert.equal((await client(aStore).provision()).uid,A);
 await alice.sync({nickname:'測試甲',islandName:'潮汐島',greeting:'進來坐'});
 await bob.sync({nickname:'測試乙',islandName:'小陽台',greeting:'來喝茶'});
 await third.provision();
 await alice.requestFriend(B);
 assert.equal((await bob.friends()).incoming[0].uid,A);
 await assert.rejects(()=>alice.visit(B),{code:'visit_not_allowed'});
 await bob.respond(A,true);
 assert.equal((await alice.visit(B)).island.islandName,'小陽台');
 assert.equal((await bob.visit(A)).island.greeting,'進來坐');
 await assert.rejects(()=>third.visit(A),{code:'visit_not_allowed'});
 await bob.remove(A);
 await assert.rejects(()=>alice.visit(B),{code:'visit_not_allowed'});
 const frame=(room,x=1)=>({room,x,y:0,z:1,yaw:.25,moving:true,look:'male',wear:['hat']});
 const room='hq-7f';
 const entered=await alice.presence(frame(room,1));
 const connected=await bob.presence(frame(room,2));
 assert.equal(connected.players[0].id,entered.self);
 assert.equal(connected.players[0].name,'測試甲');
 assert.deepEqual(connected.players[0].wear,['hat']);
 assert.ok(!JSON.stringify(connected.players).includes(A));
 assert.ok((await alice.ownSignature()).signature);
 assert.equal((await alice.saveSignature('下一站看海')).signature,'下一站看海');
 assert.deepEqual((await bob.playerCard(entered.self)).card,{uid:A,name:'測試甲',signature:'下一站看海'});
 await assert.rejects(()=>third.playerCard(entered.self),{code:'player_not_nearby'});
 const localMessage=await alice.postChat('scene',room,'樓上見');
 assert.deepEqual((await bob.chatHistory('scene',room)).messages,[{...localMessage.message,own:false}]);
 await assert.rejects(()=>third.chatHistory('scene',room),{code:'chat_scene_pending'});
 const worldMessage=await bob.postChat('world',room,'全區打聲招呼');
 assert.deepEqual((await third.chatHistory('world')).messages,[{...worldMessage.message,own:false}]);


 assert.equal((await third.publicIsland(A)).island.greeting,'');
 assert.equal((await third.publicIsland(A)).island.islandName,'潮汐島');
 await alice.leavePresence();
 await new Promise(resolve=>setTimeout(resolve,480));
 const owner=await alice.presence(frame('home:'+A));
 assert.ok((await third.presence(frame('home:'+A))).players.some(p=>p.id===owner.self));
 await third.leavePresence();
 await alice.leavePresence();
 await new Promise(resolve=>setTimeout(resolve,480));
 assert.deepEqual((await bob.presence(frame(room,3))).players,[]);
 assert.deepEqual((await alice.presence(frame('khh-pickup',4))).players,[]);
 await alice.leavePresence();await bob.leavePresence();
 const flightApi=async(store,route,payload)=>{const r=await from('/api/flight/'+route,payload===undefined?{}:{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)},store.token);assert.ok(r.ok,route+' returned '+r.status);return r.json()};
 const ranked=await flightApi(aStore,'leaderboard/start',{topic:'security'});
 const rankedResult=await flightApi(aStore,'leaderboard/finish',{id:ranked.id,choices:ranked.questions.map(q=>q.answer)});
 assert.equal(rankedResult.self.rank,1);assert.equal(rankedResult.self.speed,356);
 const publicRanks=await (await from('/api/flight/leaderboard?topic=security')).json();
 assert.equal(publicRanks.entries[0].nickname,'測試甲');assert.equal(publicRanks.entries[0].speed,356);assert.equal(publicRanks.self,null);
 const questions=makeFlight(sampleBank,()=>.5).questions;
 const invitation=await flightApi(aStore,'invite',{uid:B,questions});
 assert.equal(invitation.room.phase,'pending');assert.ok(!invitation.room.questions);
 const pending=await flightApi(bStore,'rooms');assert.equal(pending.rooms[0].id,invitation.room.id);
 const roomId=invitation.room.id;
 assert.equal((await from('/api/flight/room/'+roomId,{},cStore.token)).status,404);
 const accepted=await flightApi(bStore,'respond',{roomId,accept:true});assert.deepEqual(accepted.room.questions,questions);
 const started=await flightApi(aStore,'start',{roomId});assert.equal(started.room.phase,'running');
 const peer=await flightApi(bStore,'room/'+roomId);assert.deepEqual(peer.room.questions,questions);assert.equal(peer.room.startAt,started.room.startAt);
 await new Promise(resolve=>setTimeout(resolve,Math.max(0,started.room.startAt-Date.now())+30));
 for(let index=0;index<questions.length;index++)await Promise.all([flightApi(aStore,'answer',{roomId,index,choice:questions[index].answer}),flightApi(bStore,'answer',{roomId,index,choice:questions[index].answer})]);
 const finished=await flightApi(bStore,'room/'+roomId);assert.equal(finished.room.phase,'finished');assert.equal(finished.room.self.speed,356);assert.equal(finished.room.peer.correct,8);
});

test('built Worker creates two isolated airport guest clients without Google; knowledge multiplayer is still protected',async()=>{
 const {default:worker}=await import('data:text/javascript;base64,'+workerSource.toString('base64'));
 const db=new DatabaseSync(':memory:');
 for(const migration of ['0000_social.sql','0001_presence.sql','0002_player_signature.sql','0003_chat.sql','0004_google_auth.sql','0005_flight_rooms.sql','0006_flight_leaderboard.sql','0007_airport_guest.sql'])db.exec(readFileSync(new URL('./drizzle/'+migration,import.meta.url),'utf8'));
 const DB={prepare(sql){return {bind(...args){const q=db.prepare(sql);return {async first(){return q.get(...args)??null;},async all(){return {results:q.all(...args)};},async run(){return {meta:q.run(...args)};}};}};}};
 const make=()=>{
  let cookie=null,creates=0;
  const request=async(route,opts={})=>{
   const h=new Headers(opts.headers);
   if(['POST','DELETE'].includes(opts.method))h.set('origin',app);
   if(cookie)h.set('cookie',cookie);
   const r=await worker.fetch(new Request(app+route,{...opts,headers:h}),{DB});
   if(r.headers.has('set-cookie')){cookie=r.headers.get('set-cookie').split(';')[0];creates++;}
   return r;
  };
  return {request,client:createSocialClient({request}),count:()=>creates};
 };
 const A=make(),B=make();
 const [a,aAgain]=await Promise.all([A.client.refresh(),A.client.refresh()]);
 assert.equal(a.uid,aAgain.uid);assert.equal(A.count(),1);
 const b=await B.client.refresh();assert.notEqual(a.uid,b.uid);
 assert.equal((await A.client.refresh()).uid,a.uid);assert.equal(A.count(),1);
 await A.client.sync({nickname:'訪客甲',islandName:'甲島'});await B.client.sync({nickname:'訪客乙'});
 const frame={room:'t2hall',x:1,y:0,z:1,yaw:0,moving:false,look:'male',wear:[]};
 const aFrame=await A.client.presence(frame),bFrame=await B.client.presence({...frame,x:2});
 assert.equal(bFrame.players[0].id,aFrame.self);
 assert.equal((await A.client.onlineRoster()).total,2);
 await B.client.postChat('world',frame.room,'測試訪客聊天');
 assert.equal((await A.client.chatHistory('world',frame.room)).messages.at(-1).text,'測試訪客聊天');
 assert.equal((await A.request('/api/flight/rooms')).status,401);
 assert.equal((await A.request('/api/flight/leaderboard/start',{method:'POST',headers:{'content-type':'application/json'},body:'{"topic":"security"}'})).status,401);
 assert.deepEqual(await (await A.request('/api/auth/status')).json(),{configured:false,clientId:null,user:null});
 assert.ok(db.prepare('SELECT count(*) AS n FROM auth_accounts').get().n===0);
});
