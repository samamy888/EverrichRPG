import {rules,validateBank,answerFlight} from '../public/portal/flight-rules.mjs';

// All questions are temporary room data. Never list the question bank on
// public endpoints or share it before the invited player accepts.
const flightRoomUidPattern=/^[A-HJ-NP-Z2-9]{12}$/;
const flightRoomIdPattern=/^[a-f0-9]{32}$/;
const flightRoomMaxBody=98_304;
const flightRoomPendingTtl=2*60_000;
const flightRoomReadyTtl=10*60_000;
const flightRoomRaceTtl=10*60_000;
const flightRoomFinishedTtl=20*60_000;
const flightRoomCancelledTtl=10*60_000;
const flightRoomInviteWindow=10*60_000;
const flightRoomInviteLimit=6;
const flightRoomIncomingLimit=5;
const flightRoomStartDelay=3_000;
const flightRoomQuery=(db,sql,...params)=>db.prepare(sql).bind(...params);
const flightRoomChanges=result=>result?.meta?.changes??0;
const flightRoomRandomId=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
const flightRoomNormalizeUid=v=>typeof v==='string'&&v.length<=32&&flightRoomUidPattern.test(v.trim().toUpperCase())?v.trim().toUpperCase():null;
const flightRoomValidId=v=>typeof v==='string'&&flightRoomIdPattern.test(v)?v:null;

async function flightRoomBody(req){
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')??''))return null;
 if(!req.body||Number(req.headers.get('content-length'))>flightRoomMaxBody)return null;
 const reader=req.body.getReader(),bytes=new Uint8Array(flightRoomMaxBody);
 let size=0;
 try{
  for(;;){
   const {done,value}=await reader.read();
   if(done)break;
   if(size+value.length>bytes.length){await reader.cancel();return null}
   bytes.set(value,size);size+=value.length;
  }
  const value=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(0,size)));
  return value&&typeof value==='object'&&!Array.isArray(value)?value:null;
 }catch{return null}
}
function flightRoomSummary(row){
 return {id:row.id,phase:row.phase,hostUid:row.host_uid,guestUid:row.guest_uid,
  hostName:row.host_name,guestName:row.guest_name,startAt:row.start_at,createdAt:row.created_at,expiresAt:row.expires_at};
}
const flightRoomFrom=' FROM flight_rooms r JOIN social_players h ON h.uid=r.host_uid JOIN social_players g ON g.uid=r.guest_uid';
const flightRoomSelect='SELECT r.*,h.nickname AS host_name,g.nickname AS guest_name'+flightRoomFrom;
const flightRoomSelectSummary='SELECT r.id,r.phase,r.host_uid,r.guest_uid,r.start_at,r.created_at,r.expires_at,h.nickname AS host_name,g.nickname AS guest_name'+flightRoomFrom;
const flightRoomGet=(db,uid,id,now)=>flightRoomQuery(db,flightRoomSelect+' WHERE r.id=? AND (r.host_uid=? OR r.guest_uid=?) AND r.expires_at>?',id,uid,uid,now).first();
function flightRoomFlight(questions,choices){
 let flight={questions,index:0,speed:rules.start,answers:[],outcome:null};
 for(const choice of choices){flight=answerFlight(flight,choice)}
 return flight;
}
function flightRoomProgress(uid,questions,choices,own){
 const state=flightRoomFlight(questions,choices);
 const value={uid,index:state.index,speed:state.speed,correct:state.answers.filter(a=>a.correct).length,outcome:state.outcome};
 if(own)value.choices=choices;
 return value;
}
function flightRoomSnapshot(row,uid){
 const host=uid===row.host_uid,available=['ready','running','finished'].includes(row.phase);
 const questions=available?JSON.parse(row.questions_json):[];
 const hostChoices=available?JSON.parse(row.host_choices):[],guestChoices=available?JSON.parse(row.guest_choices):[];
 return {...flightRoomSummary(row),
  ...(available?{questions}:{}),
  self:flightRoomProgress(uid,questions,host?hostChoices:guestChoices,true),
  peer:flightRoomProgress(host?row.guest_uid:row.host_uid,questions,host?guestChoices:hostChoices,false)};
}
async function flightRoomPurge(db,now){
 // Expired data is always excluded by the read filters even if the indexed
 // cleanup below fails. Bound cleanup work per request.
 await flightRoomQuery(db,'DELETE FROM flight_rooms WHERE id IN (SELECT id FROM flight_rooms WHERE expires_at<=? ORDER BY expires_at LIMIT 80)',now).run();
}
async function flightRoomFinishIfDone(db,row,now){
 if(row.phase!=='running')return row;
 const questions=JSON.parse(row.questions_json),host=flightRoomFlight(questions,JSON.parse(row.host_choices)),guest=flightRoomFlight(questions,JSON.parse(row.guest_choices));
 if(!host.outcome||!guest.outcome)return row;
 // The exact choice strings are a CAS guard; separate player writes may race.
 await flightRoomQuery(db,"UPDATE flight_rooms SET phase='finished',expires_at=? WHERE id=? AND phase='running' AND host_choices=? AND guest_choices=? AND expires_at>?",
  now+flightRoomFinishedTtl,row.id,row.host_choices,row.guest_choices,now).run();
 return flightRoomGet(db,row.host_uid,row.id,now);
}
export async function handleFlightRooms(request,env,session){
 const url=new URL(request.url),path=url.pathname,method=request.method;
 const headers={'content-type':'application/json; charset=utf-8','cache-control':'private, no-store','x-content-type-options':'nosniff'};
 const reply=(status,value)=>new Response(JSON.stringify(value),{status,headers});
 const fail=(status,error)=>reply(status,{error});
 const success=(row,uid,now,status=200)=>reply(status,{room:flightRoomSnapshot(row,uid),serverTime:now});
 const origin=request.headers.get('origin');
 if((origin!==null&&origin!==url.origin)||(method==='POST'&&origin!==url.origin))return fail(403,'origin_not_allowed');
 if(!['GET','POST'].includes(method))return fail(405,'method_not_allowed');
 const uid=flightRoomNormalizeUid(session?.uid);
 if(!uid)return fail(401,'sign_in_required');
 const db=env?.DB;
 if(!db)return fail(503,'storage_unavailable');
 try{
  const now=Date.now();
  // Session verification is done by the Worker dispatch, but protect
  // against deleted/revoked account mappings between auth and this handler.
  if(!await flightRoomQuery(db,'SELECT uid FROM auth_accounts WHERE uid=?',uid).first())return fail(401,'sign_in_required');
  try{await flightRoomPurge(db,now)}catch{/* indexed expiry filters still apply */}
  if(path==='/api/flight/rooms'&&method==='GET'){
   const list=await flightRoomQuery(db,flightRoomSelectSummary+
    " WHERE (r.host_uid=? OR r.guest_uid=?) AND r.expires_at>? ORDER BY CASE WHEN r.phase IN ('pending','ready','running') THEN 0 ELSE 1 END,r.created_at DESC LIMIT 20",uid,uid,now).all();
   return reply(200,{rooms:list.results.map(flightRoomSummary),serverTime:now});
  }
  if(path.startsWith('/api/flight/room/')&&method==='GET'){
   const id=flightRoomValidId(path.slice('/api/flight/room/'.length));
   let row=id&&await flightRoomGet(db,uid,id,now);
   if(row)row=await flightRoomFinishIfDone(db,row,now);
   return row?success(row,uid,now):fail(404,'room_not_found');
  }
  if(method!=='POST')return fail(404,'not_found');
  if(!['/api/flight/invite','/api/flight/respond','/api/flight/start','/api/flight/answer','/api/flight/leave'].includes(path))return fail(404,'not_found');
  const input=await flightRoomBody(request);
  if(!input)return fail(400,'invalid_request');
  if(path==='/api/flight/invite'){
   const guest=flightRoomNormalizeUid(input.uid);
   if(!guest||guest===uid)return fail(400,'invalid_uid');
   let questions;
   try{
    if(!Array.isArray(input.questions)||input.questions.length!==rules.rounds)throw new Error();
    questions=validateBank(input.questions);
   }catch{return fail(400,'invalid_bank')}
   const target=await flightRoomQuery(db,'SELECT uid FROM auth_accounts WHERE uid=?',guest).first();
   if(!target)return fail(404,'uid_not_found');
   const id=flightRoomRandomId();
   const created=await flightRoomQuery(db,`INSERT INTO flight_rooms(id,host_uid,guest_uid,phase,questions_json,created_at,expires_at)
     SELECT ?,?,?,'pending',?,?,?
     WHERE NOT EXISTS (SELECT 1 FROM flight_rooms WHERE expires_at>? AND
       ((phase IN ('ready','running') AND (host_uid IN (?,?) OR guest_uid IN (?,?))) OR
        (phase='pending' AND host_uid=?)))
     AND (SELECT count(*) FROM flight_rooms WHERE host_uid=? AND created_at>?)<?
     AND (SELECT count(*) FROM flight_rooms WHERE guest_uid=? AND expires_at>? AND phase='pending')<?
    `,id,uid,guest,JSON.stringify(questions),now,now+flightRoomPendingTtl,now,
     uid,guest,uid,guest,uid,uid,now-flightRoomInviteWindow,flightRoomInviteLimit,guest,now,flightRoomIncomingLimit).run();
   if(flightRoomChanges(created)!==1){
    const quota=await flightRoomQuery(db,'SELECT count(*) AS count FROM flight_rooms WHERE host_uid=? AND created_at>?',uid,now-flightRoomInviteWindow).first();
    if(Number(quota?.count??0)>=flightRoomInviteLimit)return fail(429,'invite_limit');
    return fail(409,'player_busy');
   }
   return success(await flightRoomGet(db,uid,id,now),uid,now,201);
  }

  const id=flightRoomValidId(input.roomId);
  let row=id&&await flightRoomGet(db,uid,id,now);
  if(!row)return fail(404,'room_not_found');
  const host=uid===row.host_uid;
  if(path==='/api/flight/respond'){
   if(host||typeof input.accept!=='boolean')return fail(403,'response_not_allowed');
   if(row.phase!=='pending'){
    if((input.accept&&['ready','running','finished'].includes(row.phase))||(!input.accept&&row.phase==='cancelled'))return success(row,uid,now);
    return fail(409,'room_not_pending');
   }
   const result=input.accept?
    await flightRoomQuery(db,`UPDATE flight_rooms SET phase='ready',expires_at=?
      WHERE id=? AND phase='pending' AND expires_at>? AND NOT EXISTS(
       SELECT 1 FROM flight_rooms AS other WHERE other.id<>? AND other.expires_at>? AND other.phase IN ('ready','running')
       AND (other.host_uid IN (?,?) OR other.guest_uid IN (?,?)))`,
     now+flightRoomReadyTtl,id,now,id,now,row.host_uid,row.guest_uid,row.host_uid,row.guest_uid).run():
    await flightRoomQuery(db,"UPDATE flight_rooms SET phase='cancelled',questions_json='[]',expires_at=? WHERE id=? AND phase='pending' AND expires_at>?",
     now+flightRoomCancelledTtl,id,now).run();
   row=await flightRoomGet(db,uid,id,now);
   if(!row)return fail(404,'room_not_found');
   if(flightRoomChanges(result)!==1){
    if((input.accept&&row.phase==='ready')||(!input.accept&&row.phase==='cancelled'))return success(row,uid,now);
    return fail(409,input.accept&&row.phase==='pending'?'player_busy':'room_not_pending');
   }
   return success(row,uid,now);
  }
  if(path==='/api/flight/start'){
   if(!host)return fail(403,'host_required');
   if(['running','finished'].includes(row.phase))return success(row,uid,now);
   if(row.phase!=='ready')return fail(409,'room_not_ready');
   await flightRoomQuery(db,"UPDATE flight_rooms SET phase='running',start_at=?,expires_at=? WHERE id=? AND phase='ready' AND expires_at>?",
    now+flightRoomStartDelay,now+flightRoomStartDelay+flightRoomRaceTtl,id,now).run();
   row=await flightRoomGet(db,uid,id,now);
   return row&&['running','finished'].includes(row.phase)?success(row,uid,now):fail(409,'room_not_ready');
  }
  if(path==='/api/flight/leave'){
   if(['finished','cancelled'].includes(row.phase))return success(row,uid,now);
   await flightRoomQuery(db,"UPDATE flight_rooms SET phase='cancelled',questions_json='[]',host_choices='[]',guest_choices='[]',expires_at=? WHERE id=? AND phase IN ('pending','ready','running') AND expires_at>?",
    now+flightRoomCancelledTtl,id,now).run();
   row=await flightRoomGet(db,uid,id,now);
   return row?success(row,uid,now):fail(404,'room_not_found');
  }
  if(path==='/api/flight/answer'){
   const {index,choice}=input;
   if(!Number.isInteger(index)||index<0||index>=rules.rounds||(choice!==null&&!Number.isInteger(choice)))return fail(400,'invalid_answer');
   if(!['running','finished'].includes(row.phase))return fail(409,'race_not_running');
   if(!row.start_at||row.start_at>now)return fail(409,'race_not_started');
   const questions=JSON.parse(row.questions_json),q=questions[index];
   if(!q||(choice!==null&&(choice<0||choice>=q.options.length)))return fail(400,'invalid_answer');
   const col=host?'host_choices':'guest_choices',prior=JSON.parse(row[col]);
   // Once scored, retries cannot change history or accumulate more speed.
   if(index<prior.length){
    if(prior[index]!==choice)return fail(409,'answer_conflict');
    row=await flightRoomFinishIfDone(db,row,now);
    return row?success(row,uid,now):fail(404,'room_not_found');
   }
   if(index!==prior.length)return fail(409,'answer_out_of_order');
   if(row.phase!=='running'||flightRoomFlight(questions,prior).outcome)return fail(409,'race_finished');
   const next=JSON.stringify([...prior,choice]);
   const result=await flightRoomQuery(db,`UPDATE flight_rooms SET ${col}=? WHERE id=? AND phase='running' AND start_at<=? AND expires_at>? AND ${col}=?`,
     next,id,now,now,row[col]).run();
   row=await flightRoomGet(db,uid,id,now);
   if(!row)return fail(404,'room_not_found');
   if(flightRoomChanges(result)!==1){
    if(['running','finished'].includes(row.phase)&&JSON.parse(row[col])[index]===choice)return success(row,uid,now);
    return fail(409,'answer_conflict');
   }
   row=await flightRoomFinishIfDone(db,row,now);
   return row?success(row,uid,now):fail(404,'room_not_found');
  }
  return fail(404,'not_found');
 }catch{return fail(503,'storage_unavailable')}
}
