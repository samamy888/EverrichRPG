import {presenceRoomIds,presenceLookIds,presenceWearIds} from './presence-catalog.mjs';
import {sharedForecastAt} from '../engine/world-weather.js';
const headerMaxBytes=2048;
const uidAlphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const uidPattern=/^[A-HJ-NP-Z2-9]{12}$/;
const tokenPattern=/^[a-f0-9]{64}$/;
const defaultIslandName='初始之島';
const playerFields='uid,nickname,island_name AS islandName,greeting';
const text=(value,limit,empty=false)=>{
 if(typeof value!=='string'||/\p{C}/u.test(value))return null;
 const cleaned=value.trim().replace(/\s+/gu,' ');
 return (cleaned||empty)&&[...cleaned].length<=limit?cleaned:null;
};
const parseUid=value=>typeof value==='string'&&value.length<=20&&uidPattern.test(value.trim().toUpperCase())?value.trim().toUpperCase():null;
const randomHex=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>b.toString(16).padStart(2,'0')).join('');
const randomUid=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>uidAlphabet[b&31]).join('');
const tokenHash=async token=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))),b=>b.toString(16).padStart(2,'0')).join('');
const linksPair=(a,b)=>a<b?[a,b]:[b,a];
const dbQuery=(db,sql,...params)=>db.prepare(sql).bind(...params);
const changes=result=>result?.meta?.changes??0;

async function body(request){
 if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type')??''))return null;
 if(!request.body||Number(request.headers.get('content-length'))>headerMaxBytes)return null;
 const stream=request.body.getReader();
 const data=new Uint8Array(headerMaxBytes);
 let size=0;
 for(;;){
  const {done,value}=await stream.read();
  if(done)break;
  if(size+value.length>data.length){await stream.cancel();return null;}
  data.set(value,size);size+=value.length;
 }
 try{
  const out=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(data.subarray(0,size)));
  return out&&typeof out==='object'&&!Array.isArray(out)?out:null;
 }catch{return null;}
}

const presenceRooms=new Set(presenceRoomIds), presenceLooks=new Set(presenceLookIds), presenceWear=new Set(presenceWearIds);
const presenceTtl=12_000, backgroundPresenceTtl=75_000, presenceHeartbeat=4_000, presenceMinReadMs=450, presenceMinWriteMs=400;
const pollAt=new Map();
let lastSweep=0;
function allowPresencePoll(key,now){
 const previous=pollAt.get(key);
 if(previous!==undefined&&now-previous<presenceMinReadMs)return false;
 // Isolate-local admission protects surplus polling without another D1
 // mutation. A separate SQL guard caps concurrent movement writes.
 pollAt.delete(key);pollAt.set(key,now);
 while(pollAt.size>4096)pollAt.delete(pollAt.keys().next().value);
 return true;
}
export function presencePayload(value){
 if(!value||typeof value.room!=='string'||value.room.length>64)return null;
 const home=value.room.startsWith('home:')?parseUid(value.room.slice(5)):null;
 if(!home&&!presenceRooms.has(value.room))return null;
 const {x,y,z,yaw,moving,look,wear}=value;
 if(![x,y,z,yaw].every(Number.isFinite)||Math.abs(x)>1024||Math.abs(z)>1024||Math.abs(y)>100||Math.abs(yaw)>Math.PI*4||
  (value.background!==undefined&&typeof value.background!=='boolean')||typeof moving!=='boolean'||!presenceLooks.has(look)||!Array.isArray(wear)||wear.length>7||wear.some(id=>!presenceWear.has(id))||new Set(wear).size!==wear.length)return null;
 const round=(n,precision)=>Math.round(n*precision)/precision;
 return {room:home?'home:'+home:value.room,home,x:round(x,25),y:round(y,25),z:round(z,25),
  yaw:round(Math.atan2(Math.sin(yaw),Math.cos(yaw)),100),moving:Number(moving&&value.background!==true),background:value.background===true,look,wear:JSON.stringify([...wear].sort())};
}
async function presence(db,player,input,now,reply,error){
 const next=presencePayload(input);
 if(!next)return error(400,'invalid_presence');
 const {uid}=player,home=next.home;
 // Island presence is public to authenticated players who know the UID.
 // The room still belongs to one real player; never create arbitrary rooms.
 if(home!==null&&home!==uid){
  const owner=await dbQuery(db,'SELECT uid FROM social_players WHERE uid=?',home).first();
  if(!owner)return error(404,'uid_not_found');
 }
 const old=player.presenceRoom===next.room&&player.presenceExpires>now;
 const ttl=next.background?backgroundPresenceTtl:presenceTtl;
 const same=old&&player.presenceExpires-player.presenceSeen===ttl&&player.presenceX===next.x&&player.presenceY===next.y&&player.presenceZ===next.z&&player.presenceYaw===next.yaw&&
  player.presenceMoving===next.moving&&player.presenceLook===next.look&&player.presenceWear===next.wear;
 let id=old?player.avatarId:randomHex(10);
 if((!same||now-player.presenceSeen>=presenceHeartbeat)&&(!old||now-player.presenceSeen>=presenceMinWriteMs)){
  // Preserve the ID across racing, same-room requests; rotate only after a
  // new room or after expiry. Conditional write only on qualifying updates.
  const row=await dbQuery(db,`INSERT INTO social_presence (uid,avatar_id,room,x,y,z,yaw,moving,look,wear,seen_at,expires_at)
   VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
   ON CONFLICT(uid) DO UPDATE SET
    avatar_id=CASE WHEN social_presence.room=excluded.room AND social_presence.expires_at>excluded.seen_at THEN social_presence.avatar_id ELSE excluded.avatar_id END,
    room=excluded.room,x=excluded.x,y=excluded.y,z=excluded.z,yaw=excluded.yaw,moving=excluded.moving,
    look=excluded.look,wear=excluded.wear,seen_at=excluded.seen_at,expires_at=excluded.expires_at
   WHERE social_presence.seen_at<=excluded.seen_at AND
    (social_presence.room<>excluded.room OR social_presence.expires_at<=excluded.seen_at OR social_presence.seen_at<=excluded.seen_at-?)
   RETURNING avatar_id AS id`,uid,id,next.room,next.x,next.y,next.z,next.yaw,next.moving,next.look,next.wear,now,now+ttl,presenceMinWriteMs).first();
  if(row)id=row.id;
  else if(!old)return error(409,'presence_retry');
 }
 if(now-lastSweep>=5_000){
  lastSweep=now;
  try{
   await dbQuery(db,'DELETE FROM social_presence WHERE uid IN (SELECT uid FROM social_presence WHERE expires_at<=? ORDER BY expires_at LIMIT 24)',now).run();
  }catch{/* The indexed read still excludes expired rows even if cleanup fails. */}
 }
 const list=await dbQuery(db,`SELECT s.avatar_id AS id,p.nickname AS name,s.x,s.y,s.z,s.yaw,s.moving,s.look,s.wear
  FROM social_presence s JOIN social_players p ON p.uid=s.uid
  WHERE s.room=? AND s.expires_at>? AND s.uid<>?
  ORDER BY s.expires_at DESC LIMIT 24`,
  next.room,now,uid).all();
 return reply(200,{self:id,players:list.results.map(row=>({...row,moving:Boolean(row.moving),wear:JSON.parse(row.wear)}))});
}

const onlineLimit=48;
const onlineRooms=presenceRoomIds.map(()=>'(?)').join(',');
const publicIslandRoom=alias=>`length(${alias}.room)=17 AND substr(${alias}.room,1,5)='home:' AND substr(${alias}.room,6) NOT GLOB '*[^A-HJ-NP-Z2-9]*'`;
const eligibleOnlineRoom=alias=>`(${alias}.room IN (SELECT room FROM registered) OR (${publicIslandRoom(alias)}))`;
async function onlineRoster(db,uid,now){
 // Limit indexed candidates before joining profile aliases. Keep an active
 // caller in the snapshot even when the public roster limit is reached.
 const list=await dbQuery(db,`WITH registered(room) AS (VALUES ${onlineRooms}),
    own AS (SELECT s.uid,s.room,s.expires_at,1 AS self FROM social_presence s
      WHERE s.uid=? AND s.expires_at>? AND ${eligibleOnlineRoom('s')}),
    others AS (SELECT s.uid,s.room,s.expires_at,0 AS self FROM social_presence s
      WHERE s.expires_at>? AND s.uid<>? AND ${eligibleOnlineRoom('s')}
      ORDER BY s.expires_at DESC LIMIT ?),
    roster AS (SELECT * FROM own UNION ALL SELECT * FROM others),
    total AS (SELECT count(*) AS count FROM social_presence s JOIN social_players p ON p.uid=s.uid
      WHERE s.expires_at>? AND ${eligibleOnlineRoom('s')})
    SELECT (SELECT count FROM total) AS total,p.nickname AS name,CASE WHEN ${publicIslandRoom('r')} THEN 'public-island' ELSE r.room END AS room,r.self
    FROM roster r JOIN social_players p ON p.uid=r.uid
    ORDER BY r.self DESC,r.expires_at DESC,r.uid ASC LIMIT ?`,
    ...presenceRoomIds,uid,now,now,uid,onlineLimit+1,now,onlineLimit+1).all();
 return {players:list.results.slice(0,onlineLimit).map(({name,room,self})=>({name,room,self:Boolean(self)})),
  total:Number(list.results[0]?.total??0),more:list.results.length>onlineLimit};
}

const starterSignatures=[
 '先去窗邊看一架飛機','靠窗派，起飛前不睡','行李不多，想去的地方很多','旅行從一杯咖啡開始',
 '路過免稅店就想逛一下','記得抬頭看天空','我在找最好看的登機門','每次都比登機時間早到',
 '小島的風比廣播好聽','把今天的風景帶回家','行李箱有一半留給伴手禮','先走走，晚點再決定去哪',
 '迷路就當作多逛一區','出門最常忘了帶傘','回家前想再看一次海','今天想搭一班沒坐過的飛機'
];
// The random game UID picks a stable preset for old and new saves alike.
export const defaultPlayerSignature=uid=>starterSignatures[
 [...uid].reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,17)%starterSignatures.length];
async function nearbyPlayerCard(db,uid,id,now){
 const row=await dbQuery(db,`SELECT p.uid,p.nickname AS name,n.signature
    FROM social_presence self JOIN social_presence peer ON peer.room=self.room
    JOIN social_players p ON p.uid=peer.uid LEFT JOIN social_signatures n ON n.uid=p.uid
    WHERE self.uid=? AND peer.avatar_id=? AND peer.uid<>self.uid
      AND self.expires_at>? AND peer.expires_at>? AND abs(self.y-peer.y)<1.4
      AND (self.x-peer.x)*(self.x-peer.x)+(self.z-peer.z)*(self.z-peer.z)<=9
    LIMIT 1`,uid,id,now,now).first();
 return row?{uid:row.uid,name:row.name,signature:row.signature??defaultPlayerSignature(row.uid)}:null;
}

const chatAge=24*60*60*1000,chatLimit=40;
let lastChatSweep=0;
async function handleChat(db,player,request,url,reply,error){
 const sending=request.method==='POST',input=sending?await body(request):null;
 const scope=sending?input?.scope:url.searchParams.get('scope');
 if(scope!=='world'&&scope!=='scene')return error(400,'invalid_chat');
 const now=Date.now();
 let channel='!world';
 if(scope==='scene'){
  const room=sending?input?.room:url.searchParams.get('room');
  if(typeof room!=='string'||room.length>64)return error(400,'invalid_chat');
  const live=await dbQuery(db,'SELECT room FROM social_presence WHERE uid=? AND expires_at>? AND room=?',player.uid,now,room).first();
  if(!live)return error(409,'chat_scene_pending');
  channel=live.room;
 }
 if(sending){
  const message=text(input?.message,180);
  if(message===null)return error(400,'invalid_chat_message');
  // Recheck scene membership atomically with the write, and enforce the
  // sender quota across tabs and both channels without an in-memory race.
  const saved=await dbQuery(db,`INSERT INTO social_chat (channel,author_uid,message,sent_at)
   SELECT ?,?,?,?
   WHERE (?='!world' OR EXISTS(SELECT 1 FROM social_presence WHERE uid=? AND room=? AND expires_at>?))
     AND NOT EXISTS(SELECT 1 FROM social_chat WHERE author_uid=? AND sent_at>?)
     AND (SELECT count(*) FROM social_chat WHERE author_uid=? AND sent_at>?)<15
   RETURNING id`,channel,player.uid,message,now,channel,player.uid,channel,now,player.uid,now-1500,player.uid,now-60_000).first();
  if(!saved){
   if(scope==='scene'&&!(await dbQuery(db,'SELECT 1 FROM social_presence WHERE uid=? AND room=? AND expires_at>?',player.uid,channel,now).first()))
    return error(409,'chat_scene_pending');
   return error(429,'chat_rate_limit');
  }
  if(now-lastChatSweep>60_000){
   lastChatSweep=now;
   try{await dbQuery(db,'DELETE FROM social_chat WHERE id IN (SELECT id FROM social_chat WHERE sent_at<=? ORDER BY sent_at LIMIT 160)',now-chatAge).run();}catch{}
  }
  return reply(201,{message:{id:saved.id,name:player.nickname,text:message,own:true}});
 }
 const list=await dbQuery(db,`SELECT c.id,p.nickname AS name,c.message AS text,c.author_uid=? AS own
  FROM social_chat c JOIN social_players p ON p.uid=c.author_uid
  WHERE c.channel=? AND c.sent_at>?
    AND (?='!world' OR EXISTS(SELECT 1 FROM social_presence WHERE uid=? AND room=? AND expires_at>?))
  ORDER BY c.id DESC LIMIT ?`,player.uid,channel,now-chatAge,channel,player.uid,channel,now,chatLimit).all();
 return reply(200,{messages:list.results.reverse().map(m=>({...m,own:Boolean(m.own)}))});
}

export async function handleSocial(request,env){
 const url=new URL(request.url), path=url.pathname;
 const allow=env?.SOCIAL_ALLOWED_ORIGIN||url.origin;
 const origin=request.headers.get('origin');
 const headers=new Headers({'cache-control':'no-store','x-content-type-options':'nosniff','vary':'Origin','content-type':'application/json; charset=utf-8'});
 if(origin===allow)headers.set('access-control-allow-origin',allow);
 const reply=(code,value)=>new Response(JSON.stringify(value),{status:code,headers});
 const error=(code,name)=>reply(code,{error:name});
 if(origin!==null&&origin!==allow)return error(403,'origin_not_allowed');
 if(request.method==='OPTIONS'){
  if(origin!==allow)return error(403,'origin_not_allowed');
  headers.set('access-control-allow-methods','GET, POST, DELETE, OPTIONS');
  headers.set('access-control-allow-headers','Authorization, Content-Type');
  headers.set('access-control-max-age','600');
  return new Response(null,{status:204,headers});
 }
 const presencePath=path==='/api/social/presence';
 if((request.method==='POST'||request.method==='DELETE')&&origin!==allow)return error(403,'origin_not_allowed');
 if(!['GET','POST'].includes(request.method)&&!(presencePath&&request.method==='DELETE'))return error(405,'method_not_allowed');
 if(path==='/api/social/weather'&&request.method==='GET'){
  const serverTime=Date.now();
  return reply(200,{serverTime,...sharedForecastAt(serverTime)});
 }
 if(path==='/health'&&request.method==='GET'){
  try{
   if(!env?.DB)return error(503,'storage_unavailable');
   await dbQuery(env.DB,'SELECT uid FROM social_players LIMIT 1').first();
   return reply(200,{ok:true});
  }catch{return error(503,'storage_unavailable');}
 }
 const db=env?.DB;
 if(!db)return error(503,'storage_unavailable');
 try{
  const auth=request.headers.get('authorization');
  let player=null;
  if(auth!==null){
   const token=auth.startsWith('Bearer ')?auth.slice(7):'';
   if(!tokenPattern.test(token))return error(401,'invalid_session');
   const digest=await tokenHash(token),now=Date.now();
   if(presencePath&&request.method==='POST'&&!allowPresencePoll(digest,now)){
    headers.set('retry-after',String(Math.ceil(presenceMinReadMs/1000)));
    return error(429,'presence_rate_limit');
   }
   player=presencePath&&request.method==='POST'?
    await dbQuery(db,`SELECT p.uid,p.nickname,s.room AS presenceRoom,s.avatar_id AS avatarId,s.x AS presenceX,s.y AS presenceY,s.z AS presenceZ,s.yaw AS presenceYaw,
     s.moving AS presenceMoving,s.look AS presenceLook,s.wear AS presenceWear,s.seen_at AS presenceSeen,s.expires_at AS presenceExpires
     FROM social_players p LEFT JOIN social_presence s ON p.uid=s.uid WHERE p.credential_hash=?`,digest).first():
    await dbQuery(db,'SELECT '+playerFields+' FROM social_players WHERE credential_hash = ?',digest).first();
   if(!player)return error(401,'invalid_session');
  }
  if(path==='/api/social/me'&&request.method==='GET')return reply(200,{player});
  if(path==='/api/social/me'&&request.method==='POST'){
   const input=await body(request);
   if(input===null)return error(400,'invalid_profile');
   const nickname=text(input.nickname??player?.nickname,12);
   const islandName=text(input.islandName??player?.islandName??defaultIslandName,12);
   const greeting=text(input.greeting??player?.greeting??'',40,true);
   if(nickname===null||islandName===null||greeting===null)return error(400,'invalid_profile');
   const profile={nickname,islandName,greeting};
   if(player){
    await dbQuery(db,'UPDATE social_players SET nickname=?,island_name=?,greeting=? WHERE uid=?',nickname,islandName,greeting,player.uid).run();
    return reply(200,{player:{uid:player.uid,...profile}});
   }
   const token=randomHex(32),credentialHash=await tokenHash(token);
   for(let i=0;i<5;i++){
    const uid=randomUid();
    const result=await dbQuery(db,'INSERT INTO social_players (uid,credential_hash,nickname,island_name,greeting) VALUES (?,?,?,?,?) ON CONFLICT(uid) DO NOTHING',uid,credentialHash,nickname,islandName,greeting).run();
    if(changes(result)===1)return reply(201,{player:{uid,...profile},token});
   }
   return error(503,'storage_unavailable');
  }
  if(!player)return error(401,'sign_in_required');
  if(path==='/api/social/chat')return await handleChat(db,player,request,url,reply,error);
  if(path==='/api/social/signature'&&request.method==='GET'){
   const row=await dbQuery(db,'SELECT signature FROM social_signatures WHERE uid=?',player.uid).first();
   return reply(200,{uid:player.uid,signature:row?.signature??defaultPlayerSignature(player.uid)});
  }
  if(path==='/api/social/signature'&&request.method==='POST'){
   const signature=text((await body(request))?.signature,60,true);
   if(signature===null)return error(400,'invalid_signature');
   if(signature)await dbQuery(db,'INSERT INTO social_signatures (uid,signature) VALUES (?,?) ON CONFLICT(uid) DO UPDATE SET signature=excluded.signature',player.uid,signature).run();
   else await dbQuery(db,'DELETE FROM social_signatures WHERE uid=?',player.uid).run();
   return reply(200,{uid:player.uid,signature:signature||defaultPlayerSignature(player.uid)});
  }
  const avatar=path.match(/^\/api\/social\/presence\/profile\/([a-f0-9]{20})$/);
  if(avatar&&request.method==='GET'){
   const card=await nearbyPlayerCard(db,player.uid,avatar[1],Date.now());
   return card?reply(200,{card}):error(404,'player_not_nearby');
  }
  if(path==='/api/social/online'&&request.method==='GET')return reply(200,await onlineRoster(db,player.uid,Date.now()));
  if(presencePath&&request.method==='POST')return await presence(db,player,await body(request),Date.now(),reply,error);
  if(presencePath&&request.method==='DELETE'){
   await dbQuery(db,'DELETE FROM social_presence WHERE uid=?',player.uid).run();
   return reply(200,{ok:true});
  }
  if(path==='/api/social/friends'&&request.method==='GET'){
   const list=await dbQuery(db,`SELECT p.uid,p.nickname,l.state,l.sender_uid AS senderUid FROM social_links l
      JOIN social_players p ON p.uid=CASE WHEN l.first_uid=? THEN l.second_uid ELSE l.first_uid END
      WHERE l.first_uid=? OR l.second_uid=? ORDER BY l.created_at DESC,p.uid ASC`,player.uid,player.uid,player.uid).all();
   const result={friends:[],incoming:[],outgoing:[]};
   for(const {state,senderUid,uid,nickname} of list.results){
    const group=state==='friends'?'friends':senderUid===player.uid?'outgoing':'incoming';
    result[group].push({uid,nickname});
   }
   return reply(200,result);
  }
  if(path==='/api/social/invite'&&request.method==='POST'){
   const other=parseUid((await body(request))?.uid);
   if(!other||other===player.uid)return error(400,'invalid_uid');
   const now=Date.now(),hour=Math.floor(now/3600000);
   const quota=await dbQuery(db,`UPDATE social_players SET invite_count=CASE WHEN invite_window=? THEN invite_count+1 ELSE 1 END,invite_window=?
       WHERE uid=? AND (invite_window<>? OR invite_count<18)`,hour,hour,player.uid,hour).run();
   if(changes(quota)!==1)return error(429,'invite_limit');
   const [first,second]=linksPair(player.uid,other);
   const target=await dbQuery(db,'SELECT uid FROM social_players WHERE uid=?',other).first();
   if(!target)return error(404,'uid_not_found');
   const inserted=await dbQuery(db,`INSERT INTO social_links (first_uid,second_uid,sender_uid,created_at)
        SELECT ?,?,?,? WHERE (SELECT count(*) FROM social_links WHERE first_uid=? OR second_uid=?)<100
                        AND (SELECT count(*) FROM social_links WHERE first_uid=? OR second_uid=?)<100
        ON CONFLICT(first_uid,second_uid) DO NOTHING`,first,second,player.uid,now,player.uid,player.uid,other,other).run();
   if(changes(inserted)!==1){
    const link=await dbQuery(db,'SELECT state FROM social_links WHERE first_uid=? AND second_uid=?',first,second).first();
    return error(409,link?'already_linked':'friend_limit');
   }
   return reply(200,{ok:true});
  }
  if(path==='/api/social/respond'&&request.method==='POST'){
   const input=await body(request),other=parseUid(input?.uid);
   if(!other||other===player.uid||typeof input.accept!=='boolean')return error(400,'invalid_response');
   const [first,second]=linksPair(player.uid,other);
   const mutation=input.accept?"UPDATE social_links SET state='friends'":"DELETE FROM social_links";
   const result=await dbQuery(db,mutation+" WHERE first_uid=? AND second_uid=? AND sender_uid=? AND state='pending'",first,second,other).run();
   return changes(result)===1?reply(200,{ok:true}):error(404,'invite_not_found');
  }
  if(path==='/api/social/remove'&&request.method==='POST'){
   const other=parseUid((await body(request))?.uid);
   if(!other||other===player.uid)return error(400,'invalid_uid');
   const [first,second]=linksPair(player.uid,other);
   const result=await dbQuery(db,"DELETE FROM social_links WHERE first_uid=? AND second_uid=? AND (state='friends' OR sender_uid=?)",first,second,player.uid).run();
   return changes(result)===1?reply(200,{ok:true}):error(404,'invite_not_found');
  }
  if(path.startsWith('/api/social/public-island/')&&request.method==='GET'){
   const other=parseUid(path.slice('/api/social/public-island/'.length));
   if(!other)return error(400,'invalid_uid');
   const island=await dbQuery(db,'SELECT uid,nickname,island_name AS islandName FROM social_players WHERE uid=?',other).first();
   return island?reply(200,{island:{...island,greeting:''}}):error(404,'uid_not_found');
  }
  if(path.startsWith('/api/social/visit/')&&request.method==='GET'){
   const other=parseUid(path.slice('/api/social/visit/'.length));
   if(!other||other===player.uid)return error(400,'invalid_uid');
   const [first,second]=linksPair(player.uid,other);
   const island=await dbQuery(db,`SELECT p.uid,p.nickname,p.island_name AS islandName,p.greeting FROM social_players p
     JOIN social_links l ON l.first_uid=? AND l.second_uid=? AND l.state='friends' WHERE p.uid=?`,first,second,other).first();
   return island?reply(200,{island}):error(403,'visit_not_allowed');
  }
  return error(404,'not_found');
 }catch{return error(503,'storage_unavailable');}
}
export default {fetch:handleSocial};
