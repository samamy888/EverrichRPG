import {rules,sampleBank,makeFlight,answerFlight} from '../public/portal/flight-rules.mjs';
import {securityBank} from '../public/portal/security-bank.mjs';

// Public boards contain only game nicknames and best arcade results.
// Only server-issued runs from a curated bank can be ranked.
const lbBanks={security:securityBank,demo:sampleBank};
const lbTopic=v=>typeof v==='string'&&Object.hasOwn(lbBanks,v)?v:null;
const lbQuery=(db,sql,...args)=>db.prepare(sql).bind(...args);
const lbTtl=2*60*60_000;
const lbId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
const lbOrder='speed DESC,correct DESC,achieved_at ASC,uid ASC';
function lbReplay(questions,choices){
 if(!Array.isArray(choices)||choices.length>rules.rounds)return null;
 let flight={questions,index:0,speed:rules.start,answers:[],outcome:null};
 for(const choice of choices){
  const next=answerFlight(flight,choice);
  if(next===flight)return null;
  flight=next;
 }
 if(!flight.outcome)return null;
 return {speed:flight.speed,correct:flight.answers.filter(a=>a.correct).length,outcome:flight.outcome};
}
async function lbRead(db,topic,uid){
 const results=await lbQuery(db,`SELECT r.uid,p.nickname,r.speed,r.correct,r.outcome
 FROM flight_best r JOIN social_players p ON p.uid=r.uid
 WHERE r.topic=? ORDER BY r.speed DESC,r.correct DESC,r.achieved_at ASC,r.uid ASC LIMIT 30`,topic).all();
 const entries=results.results.map((r,i)=>({rank:i+1,nickname:r.nickname,speed:r.speed,correct:r.correct,outcome:r.outcome,own:r.uid===uid}));
 let self=entries.find(r=>r.own)??null;
 if(uid&&!self){
  const row=await lbQuery(db,`SELECT r.*,p.nickname FROM flight_best r JOIN social_players p ON p.uid=r.uid WHERE r.topic=? AND r.uid=?`,topic,uid).first();
  if(row){
   const count=await lbQuery(db,`SELECT count(*) AS n FROM flight_best WHERE topic=? AND
    (speed>? OR (speed=? AND correct>?) OR (speed=? AND correct=? AND achieved_at<?) OR
     (speed=? AND correct=? AND achieved_at=? AND uid<?))`,topic,row.speed,row.speed,row.correct,row.speed,row.correct,row.achieved_at,row.speed,row.correct,row.achieved_at,uid).first();
   self={rank:Number(count.n)+1,nickname:row.nickname,speed:row.speed,correct:row.correct,outcome:row.outcome,own:true};
  }
 }
 return {topic,entries,self,signedIn:!!uid};
}
export async function handleLeaderboard(request,env,session){
 const url=new URL(request.url),path=url.pathname,method=request.method;
 const reply=(status,data)=>Response.json(data,{status,headers:{'cache-control':'private, no-store','x-content-type-options':'nosniff'}});
 const fail=(status,error)=>reply(status,{error});
 const origin=request.headers.get('origin');
 if((origin!==null&&origin!==url.origin)||(method==='POST'&&origin!==url.origin))return fail(403,'origin_not_allowed');
 const db=env?.DB;if(!db)return fail(503,'storage_unavailable');
 try{
  const uid=session?.uid??null,now=Date.now();
  if(method==='GET'&&path==='/api/flight/leaderboard'){
   const topic=lbTopic(url.searchParams.get('topic'));
   return topic?reply(200,await lbRead(db,topic,uid)):fail(400,'invalid_topic');
  }
  if(method!=='POST')return fail(405,'method_not_allowed');
  if(!uid||!await lbQuery(db,'SELECT uid FROM auth_accounts WHERE uid=?',uid).first())return fail(401,'sign_in_required');
  if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type')??'')||Number(request.headers.get('content-length'))>4096)return fail(400,'invalid_request');
  // Read a bounded stream rather than accepting arbitrary upload sizes.
  const reader=request.body?.getReader();if(!reader)return fail(400,'invalid_request');
  const buf=new Uint8Array(4096);let size=0;
  for(;;){const {done,value}=await reader.read();if(done)break;if(size+value.length>buf.length){await reader.cancel();return fail(400,'invalid_request')}buf.set(value,size);size+=value.length}
  let input;try{input=JSON.parse(new TextDecoder().decode(buf.subarray(0,size)))}catch{return fail(400,'invalid_request')}
  if(!input||typeof input!=='object'||Array.isArray(input))return fail(400,'invalid_request');
  if(path==='/api/flight/leaderboard/start'){
   const topic=lbTopic(input.topic);if(!topic)return fail(400,'invalid_topic');
   await lbQuery(db,'DELETE FROM flight_rank_runs WHERE id IN (SELECT id FROM flight_rank_runs WHERE expires_at<=? LIMIT 100)',now).run();
   const questions=makeFlight(lbBanks[topic]).questions,id=lbId();
   const created=await lbQuery(db,`INSERT INTO flight_rank_runs(id,uid,topic,questions_json,created_at,expires_at)
   SELECT ?,?,?,?,?,? WHERE (SELECT count(*) FROM flight_rank_runs WHERE uid=? AND created_at>?)<20`,
    id,uid,topic,JSON.stringify(questions),now,now+lbTtl,uid,now-10*60_000).run();
   if(created?.meta?.changes!==1)return fail(429,'rank_limit');
   return reply(201,{id,topic,questions});
  }
  if(path==='/api/flight/leaderboard/finish'){
   if(typeof input.id!=='string'||!/^[a-f0-9]{32}$/.test(input.id))return fail(400,'invalid_run');
   const row=await lbQuery(db,'SELECT * FROM flight_rank_runs WHERE id=? AND uid=? AND expires_at>?',input.id,uid,now).first();
   if(!row)return fail(404,'run_not_found');
   const result=lbReplay(JSON.parse(row.questions_json),input.choices);
   if(!result)return fail(400,'incomplete_run');
   const choices=JSON.stringify(input.choices);
   await lbQuery(db,'UPDATE flight_rank_runs SET final_choices=?,finished_at=? WHERE id=? AND uid=? AND final_choices IS NULL',choices,now,row.id,uid).run();
   const accepted=await lbQuery(db,'SELECT final_choices,finished_at FROM flight_rank_runs WHERE id=? AND uid=?',row.id,uid).first();
   if(accepted?.final_choices!==choices)return fail(409,'run_already_finished');
   // Idempotent retries, no client-supplied speed or nickname, one best row per topic.
   await lbQuery(db,`INSERT INTO flight_best(uid,topic,speed,correct,outcome,achieved_at) VALUES (?,?,?,?,?,?)
    ON CONFLICT(uid,topic) DO UPDATE SET speed=excluded.speed,correct=excluded.correct,outcome=excluded.outcome,achieved_at=excluded.achieved_at
    WHERE excluded.speed>flight_best.speed OR (excluded.speed=flight_best.speed AND excluded.correct>flight_best.correct)`,
    uid,row.topic,result.speed,result.correct,result.outcome,accepted.finished_at).run();
   return reply(200,{result,...await lbRead(db,row.topic,uid)});
  }
  return fail(404,'not_found');
 }catch{return fail(503,'storage_unavailable')}
}
