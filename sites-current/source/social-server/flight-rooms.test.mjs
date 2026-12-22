import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {handleFlightRooms} from './flight-rooms.mjs';
import {rules} from '../public/portal/flight-rules.mjs';
const origin='https://airport-rpg.example.test';
const alice='ABCDEFGHJKLM',bob='NPQRSTUVWXYZ',charlie='23456789ABCD',legacy='EFGHJKLMNPQR';
const questions=Array.from({length:8},(_,i)=>({
 question:'內部範本第 '+(i+1)+' 題',options:i%2===0?['對','錯']:['錯','對','不一定'],answer:i%2===0?0:1,
 explanation:'私有解析'+i,source:'雙人測試教材',category:'測試',
}));
const migrations=['0000_social','0001_presence','0002_player_signature','0003_chat','0004_google_auth','0005_flight_rooms'];
function setup(){
 const db=new DatabaseSync(':memory:');
 db.exec('PRAGMA foreign_keys=ON;');
 for(const id of migrations)db.exec(readFileSync(new URL('./drizzle/'+id+'.sql',import.meta.url),'utf8'));
 const DB={prepare(sql){return {bind(...args){const q=db.prepare(sql);return {
  async first(){return q.get(...args)??null},async all(){return {results:q.all(...args)}},async run(){return {meta:q.run(...args)}}
 }}}}};
 for(const [i,uid,name] of [[1,alice,'房主'],[2,bob,'隊友'],[3,charlie,'旁觀者'],[4,legacy,'未登入的舊 UID']]){
  db.prepare('INSERT INTO social_players(uid,credential_hash,nickname) VALUES (?,?,?)').run(uid,String(i).padStart(64,'0'),name);
  if(uid!==legacy)db.prepare('INSERT INTO auth_accounts(google_sub,uid,created_at) VALUES (?,?,?)').run('google-'+i,uid,Date.now());
 }
 const client=uid=>async(route,data,opts={})=>{
  const method=opts.method??(data===undefined?'GET':'POST');
  const headers=new Headers(opts.headers??{});
  if(method==='POST'){headers.set('content-type','application/json');if(opts.origin!==null)headers.set('origin',opts.origin??origin)}
  const response=await handleFlightRooms(new Request(origin+'/api/flight'+route,{method,headers,body:opts.raw??(data===undefined?undefined:JSON.stringify(data))}),{DB},uid?{uid,nickname:'verified'}:null);
  assert.match(response.headers.get('cache-control'),/no-store/);
  return {status:response.status,...await response.json()};
 };
 const A=client(alice),B=client(bob),C=client(charlie),G=client(null),L=client(legacy);
 const open=async()=>{
  const invited=await A('/invite',{uid:bob,questions});assert.equal(invited.status,201);return invited.room.id;
 };
 const start=async id=>{
  assert.equal((await B('/respond',{roomId:id,accept:true})).status,200);
  const started=await A('/start',{roomId:id});assert.equal(started.status,200);
  db.prepare('UPDATE flight_rooms SET start_at=? WHERE id=?').run(Date.now()-1,id);
  return started;
 };
 return {db,A,B,C,G,L,open,start};
}
test('private room requires verified UID and explicit recipient acceptance; list never includes question data',async()=>{
 const {A,B,C,G,L,open}=setup();
 assert.equal((await G('/rooms')).status,401);
 assert.equal((await L('/rooms')).status,401);
 assert.equal((await A('/invite',{uid:legacy,questions})).status,404);
 assert.equal((await A('/invite',{uid:alice,questions})).status,400);
 assert.equal((await A('/invite',{uid:bob,questions:questions.slice(0,7)})).status,400);
 assert.equal((await A('/invite',{uid:bob,questions:[...questions.slice(0,7),{question:'破壞驗證'}]})).status,400);
 assert.equal((await A('/invite',{uid:bob,questions},{origin:'https://evil.example'})).status,403);
 assert.equal((await A('/invite',{uid:bob,questions},{origin:null})).status,403);
 const id=await open();
 const a=await A('/rooms'),b=await B('/rooms'),c=await C('/rooms');
 assert.deepEqual(a.rooms,b.rooms);assert.equal(a.rooms[0].phase,'pending');assert.equal(c.rooms.length,0);
 assert.equal(JSON.stringify(a).includes('私有解析'),false);
 assert.equal((await A('/room/'+id)).room.questions,undefined);
 assert.equal((await B('/room/'+id)).room.questions,undefined);
 assert.equal((await C('/room/'+id)).status,404);
 assert.equal((await C('/respond',{roomId:id,accept:true})).status,404);
 assert.equal((await A('/respond',{roomId:id,accept:true})).status,403);
 assert.equal((await A('/start',{roomId:id})).status,409);
 assert.equal((await B('/respond',{roomId:id,accept:true})).room.phase,'ready');
 assert.deepEqual((await A('/room/'+id)).room.questions,questions);
 assert.deepEqual((await B('/room/'+id)).room.questions,questions);
 assert.equal((await C('/room/'+id)).status,404);
 assert.equal((await B('/start',{roomId:id})).status,403);
 const start=await A('/start',{roomId:id});
 assert.ok(start.room.startAt-start.serverTime>=3000);
 assert.equal((await A('/start',{roomId:id})).room.startAt,start.room.startAt);
 assert.equal((await B('/room/'+id)).room.startAt,start.room.startAt);
 assert.deepEqual(await A('/answer',{roomId:id,index:0,choice:0}),{status:409,error:'race_not_started'});
});
test('two independent clients progress through same ordered 8 questions and server computes both authoritative scores',async()=>{
 const {A,B,C,open,start}=setup(),id=await open();await start(id);
 assert.equal((await C('/answer',{roomId:id,index:0,choice:0})).status,404);
 assert.equal((await A('/answer',{roomId:id,index:2,choice:0})).error,'answer_out_of_order');
 assert.equal((await A('/answer',{roomId:id,index:0,choice:4})).error,'invalid_answer');
 const first=await A('/answer',{roomId:id,index:0,choice:0,speed:9999});
 assert.equal(first.room.self.speed,rules.start+rules.correct);
 assert.equal(first.room.peer.speed,rules.start);
 assert.equal(first.room.self.index,1);
 assert.deepEqual(first.room.self.choices,[0]);
 assert.equal(first.room.peer.choices,undefined);
 const retry=await A('/answer',{roomId:id,index:0,choice:0});
 assert.equal(retry.room.self.speed,first.room.self.speed);
 assert.equal((await A('/answer',{roomId:id,index:0,choice:1})).error,'answer_conflict');
 await B('/answer',{roomId:id,index:0,choice:null});
 const synced=await A('/room/'+id);
 assert.equal(synced.room.peer.speed,rules.start-rules.timeout);
 for(let i=1;i<8;i++){
  const a=await A('/answer',{roomId:id,index:i,choice:questions[i].answer});
  assert.equal(a.status,200);
  const b=await B('/answer',{roomId:id,index:i,choice:questions[i].answer});
  assert.equal(b.status,200);
  if(i===7)assert.equal(b.room.phase,'finished');
 }
 const endA=await A('/room/'+id),endB=await B('/room/'+id);
 assert.equal(endA.room.self.outcome,'success');
 assert.equal(endB.room.self.outcome,'success');
 assert.equal(endA.room.self.correct,8);
 assert.equal(endB.room.self.correct,7);
 assert.equal(endA.room.self.speed,rules.max);
 assert.equal(endB.room.self.speed,100-28+7*32);
 assert.equal(endA.room.peer.speed,endB.room.self.speed);
 assert.equal(endB.room.peer.speed,endA.room.self.speed);
 assert.equal((await A('/answer',{roomId:id,index:7,choice:questions[7].answer})).status,200);
});
test('concurrent retries cannot duplicate progress, early stall is final for one player and both outcomes finalize room',async()=>{
 const {A,B,open,start}=setup(),id=await open();await start(id);
 const [one,two]=await Promise.all([A('/answer',{roomId:id,index:0,choice:1}),A('/answer',{roomId:id,index:0,choice:1})]);
 assert.equal(one.status,200);assert.equal(two.status,200);
 assert.equal((await A('/room/'+id)).room.self.speed,72);
 await A('/answer',{roomId:id,index:1,choice:0});
 const stalled=await A('/answer',{roomId:id,index:2,choice:null});
 assert.equal(stalled.room.self.outcome,'stalled');
 assert.equal(stalled.room.self.speed,16);
 assert.equal(stalled.room.phase,'running');
 assert.equal((await A('/answer',{roomId:id,index:3,choice:1})).error,'race_finished');
 for(let i=0;i<8;i++)await B('/answer',{roomId:id,index:i,choice:questions[i].answer});
 const done=await A('/room/'+id);
 assert.equal(done.room.phase,'finished');assert.equal(done.room.self.outcome,'stalled');assert.equal(done.room.peer.outcome,'success');
});
test('declines/leave wipe room bank, stale rooms inaccessible, invite quota and busy participants enforced',async()=>{
 const {A,B,C,db,open}=setup(),id=await open();
 assert.equal((await A('/invite',{uid:charlie,questions})).error,'player_busy');
 assert.equal((await B('/respond',{roomId:id,accept:false})).room.phase,'cancelled');
 assert.equal((await A('/room/'+id)).room.questions,undefined);
 assert.equal(db.prepare('SELECT questions_json FROM flight_rooms WHERE id=?').get(id).questions_json,'[]');
 const second=await open();await B('/respond',{roomId:second,accept:true});
 assert.equal((await C('/invite',{uid:bob,questions})).error,'player_busy');
 assert.equal((await A('/leave',{roomId:second})).room.phase,'cancelled');
 assert.equal((await B('/room/'+second)).room.questions,undefined);
 const third=await open();
 db.prepare('UPDATE flight_rooms SET created_at=?, expires_at=? WHERE id=?').run(Date.now()-1000,Date.now()-1,third);
 assert.equal((await A('/room/'+third)).status,404);
 assert.equal(db.prepare('SELECT count(*) AS count FROM flight_rooms WHERE id=?').get(third).count,0);
 for(let i=0;i<4;i++){
  const pending=await open();await A('/leave',{roomId:pending});
 }
 assert.equal((await A('/invite',{uid:bob,questions})).status,429);
});
test('bounded body and malformed JSON do not create invitations',async()=>{
 const {A,db}=setup();
 const over=await A('/invite',{}, {raw:JSON.stringify({uid:bob,questions,extra:'x'.repeat(110_000)})});
 assert.equal(over.status,400);
 const invalid=await A('/invite',{}, {raw:'not JSON'});
 assert.equal(invalid.status,400);
 assert.equal(db.prepare('SELECT count(*) AS count FROM flight_rooms').get().count,0);
});
