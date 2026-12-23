import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {handleLeaderboard} from './leaderboard.mjs';
import {seedAccount} from './test-accounts.mjs';

const origin='https://airport-rpg.example.test';
function setup(){
 const db=new DatabaseSync(':memory:');
 db.exec('PRAGMA foreign_keys=ON');
 for(const migration of ['0000_social','0001_presence','0002_player_signature','0003_chat','0004_google_auth','0005_flight_rooms','0006_flight_leaderboard'])db.exec(readFileSync(new URL('./drizzle/'+migration+'.sql',import.meta.url),'utf8'));
 const DB={prepare(sql){return {bind(...args){const q=db.prepare(sql);return {async first(){return q.get(...args)??null},async all(){return {results:q.all(...args)}},async run(){return {meta:q.run(...args)}}}}}}};
 const alice=seedAccount(db,'排名甲'),bob=seedAccount(db,'排名乙');
 const client=account=>async(path='',input,otherOrigin=origin)=>{
  const req=new Request(origin+'/api/flight/leaderboard'+path,input===undefined?{}:{method:'POST',headers:{origin:otherOrigin,'content-type':'application/json'},body:JSON.stringify(input)});
  const r=await handleLeaderboard(req,{DB},account?{uid:account.player.uid}:null);
  return {status:r.status,...await r.json()};
 };
 return {db,A:client(alice),B:client(bob),G:client(null),alice,bob};
}
test('guests can read empty board but cannot submit; only built-in ranked topics accepted',async()=>{
 const {A,G}=setup();
 assert.deepEqual(await G('?topic=security'),{status:200,topic:'security',entries:[],self:null,signedIn:false});
 assert.equal((await G('/start',{topic:'security'})).status,401);
 assert.equal((await A('/start',{topic:'custom'})).status,400);
 assert.equal((await A('?topic=custom')).status,400);
 assert.equal((await A('/start',{topic:'demo'},'https://other.test')).status,403);
});
test('server issues questions, validates answer sequence, protects ownership, and ranks best scores independently by topic',async()=>{
 const {A,B,G,alice,bob}=setup();
 const a=await A('/start',{topic:'security'}),b=await B('/start',{topic:'security'});
 assert.equal(a.status,201);assert.equal(a.questions.length,8);
 const choices=a.questions.map(q=>q.answer);
 assert.equal((await B('/finish',{id:a.id,choices})).status,404);
 assert.equal((await A('/finish',{id:a.id,choices:choices.slice(0,2)})).status,400);
 assert.equal((await A('/finish',{id:a.id,choices:[99,...choices.slice(1)]})).status,400);
 const aDone=await A('/finish',{id:a.id,choices,speed:999999,nickname:'冒名'});
 assert.equal(aDone.result.speed,356);assert.equal(aDone.self.rank,1);assert.equal(aDone.self.nickname,'排名甲');
 assert.equal((await A('/finish',{id:a.id,choices})).status,200);
 const alt=[...choices];alt[0]=(alt[0]+1)%a.questions[0].options.length;
 assert.equal((await A('/finish',{id:a.id,choices:alt})).status,409);
 const bChoices=b.questions.map(q=>q.answer);bChoices[0]=(bChoices[0]+1)%b.questions[0].options.length;
 const bDone=await B('/finish',{id:b.id,choices:bChoices});
 assert.equal(bDone.self.rank,2);assert.equal(bDone.result.speed,296);assert.equal(bDone.self.correct,7);
 const another=await A('/start',{topic:'security'});
 const low=await A('/finish',{id:another.id,choices:[null,null,null]});
 assert.equal(low.result.outcome,'stalled');assert.equal(low.self.speed,356);
 const board=await G('?topic=security');
 assert.deepEqual(board.entries.map(x=>[x.rank,x.nickname,x.speed,x.correct,x.own]),[[1,'排名甲',356,8,false],[2,'排名乙',296,7,false]]);
 assert.ok(!JSON.stringify(board).includes(alice.player.uid));assert.ok(!JSON.stringify(board).includes(bob.player.uid));
 assert.deepEqual((await G('?topic=demo')).entries,[]);
 const demo=await B('/start',{topic:'demo'});await B('/finish',{id:demo.id,choices:demo.questions.map(q=>q.answer)});
 assert.equal((await G('?topic=demo')).entries[0].nickname,'排名乙');
});
test('expired run cannot submit, and the current player sees own rank beyond top 30',async()=>{
 const {A,G,db,alice}=setup();
 const run=await A('/start',{topic:'demo'});
 db.prepare('UPDATE flight_rank_runs SET expires_at=0 WHERE id=?').run(run.id);
 assert.equal((await A('/finish',{id:run.id,choices:run.questions.map(q=>q.answer)})).status,404);
 const mine=await A('/start',{topic:'demo'});
 await A('/finish',{id:mine.id,choices:[null,null,null]});
 for(let i=0;i<31;i++){let account=seedAccount(db,'旅人'+i);db.prepare("INSERT INTO flight_best(uid,topic,speed,correct,outcome,achieved_at) VALUES (?,'demo',356,8,'success',?)").run(account.player.uid,i)}
 const board=await A('?topic=demo');
 assert.equal(board.entries.length,30);assert.equal(board.self.rank,32);assert.equal(board.self.own,true);
 assert.equal((await G('?topic=demo')).self,null);
});
