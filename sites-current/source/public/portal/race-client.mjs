import {authStatus} from './auth-client.mjs?v=212';
const uidPattern=/^[A-HJ-NP-Z2-9]{12}$/;
const mk=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
export async function raceApi(path,input){
 const res=await fetch('/api/flight/'+path,{method:input===undefined?'GET':'POST',credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(7000),headers:input===undefined?{Accept:'application/json'}:{Accept:'application/json','Content-Type':'application/json'},...(input===undefined?{}:{body:JSON.stringify(input)})});
 const data=await res.json();if(!res.ok||data.error){const err=Error(data.error||'service_unavailable');err.status=res.status;throw err}return data;
}
const descriptions={pending:'等待對方接受',ready:'已連線，等待起飛',running:'比賽進行中',finished:'比賽已結束',cancelled:'房間已關閉'};
const errors={sign_in_required:'登入後才能雙人連線',uid_not_found:'找不到該 UID',invalid_uid:'請確認對方 UID',room_not_found:'房間已不存在',room_full:'房間已滿',invite_limit:'邀請太頻繁，請稍後重試',room_expired:'房間已逾時',room_limit:'你已有進行中的房間',player_busy:'其中一位玩家已有邀請或進行中的房間',race_not_started:'尚未到共同起飛時間',answer_conflict:'該答案已經提交',storage_unavailable:'連線服務暫時無法使用',invalid_phase:'目前無法進行此操作'};
export function createRaceClient({root,match,peerHud,report,questionsForInvite,onStart,onCancelled,onProgress,onReturn,canStart=()=>true}){
 let user=null,room=null,active=false,polling=false,localClockOffset=0,busy=false,timer=null,startedId=null,localFinished=false,pendingAnswers=[],submitBusy=false,retryAt=0,statusText='',destroyed=false;
 const message=match.querySelector('[data-race-status]'),list=match.querySelector('[data-race-list]'),form=match.querySelector('form'),field=form.querySelector('input'),uid=match.querySelector('[data-race-uid]'),copy=match.querySelector('[data-race-copy]'),goHome=match.querySelector('[data-race-login]'),startSingle=document.getElementById('start');
 const notices=()=>{message.textContent=statusText};
 const announce=t=>{statusText=t;notices()};
 function button(label,action,disabled=false){const b=mk('button',label,'race-btn');b.type='button';b.disabled=disabled;b.onclick=()=>void action();return b}
 function roomRow(item){
  const own=item.hostUid===user.uid,name=own?item.guestName:item.hostName,title=mk('strong',(own?'對手：':'邀請者：')+(name||'旅人'));
  const card=mk('div',null,'race-row');card.append(title,mk('small',descriptions[item.phase]||'雙人房間'));
  const buttons=mk('div',null,'race-row-actions');
  if(item.phase==='pending'){
   if(own)buttons.append(button('取消邀請',()=>mutate('leave',{roomId:item.id})));
   else buttons.append(button('接受',()=>mutate('respond',{roomId:item.id,accept:true})),button('婉拒',()=>mutate('respond',{roomId:item.id,accept:false})));
  }else if(item.phase==='ready'){
   if(own)buttons.append(button('開始雙人挑戰',()=>mutate('start',{roomId:item.id})));
   buttons.append(button('離開房間',()=>mutate('leave',{roomId:item.id})));
  }else if(item.phase==='running')buttons.append(button('進入／繼續比賽',()=>open(item.id)),button('離開房間',()=>mutate('leave',{roomId:item.id})));
  else if(item.phase==='finished')buttons.append(button('查看比分',()=>open(item.id)));
  card.append(buttons);return card;
 }
 function setMenu(rooms=[]){
  if(active)return;
  const unresolved=rooms.filter(r=>['pending','ready','running'].includes(r.phase));
  form.hidden=!user||unresolved.length>0;startSingle.disabled=unresolved.some(r=>r.phase==='ready'||r.phase==='running');
  goHome.hidden=!!user;uid.hidden=!user;copy.hidden=!user;
  uid.textContent=user?'UID '+user.uid:'';
  root.querySelector('[data-race-summary]').textContent=user?(unresolved.length?'有 '+unresolved.length+' 間雙人房間':'可與另一位旅人同步挑戰'):'登入 Google 才能雙人挑戰';
  list.replaceChildren(...rooms.filter(r=>r.phase!=='cancelled').map(roomRow));
 }
 let priorRoomId=null;
 function clock(serverTime){if(Number.isFinite(serverTime))localClockOffset=serverTime-Date.now()}
 function updateHud(){
  if(!room)return;
  const own=room.self,other=room.peer,peerName=room.hostUid===user.uid?room.guestName:room.hostName;
  const label=(other?.outcome?'已完賽':'第 '+Math.min(8,(other?.index||0)+1)+' 題');
  peerHud.replaceChildren(mk('small','對手 '+(peerName||'旅人')),mk('strong',(other?.speed??100)+' km/h'),mk('small',label+' · 答對 '+(other?.correct??0)+' 題'));
  peerHud.hidden=!active||localFinished;
  report.replaceChildren();
  if(!room.self?.outcome&&room.phase!=='cancelled'){if(localFinished)report.append(mk('p','正在確認你的成績…'));return;}
  report.append(mk('strong','雙人成績'));
  if(!other?.outcome)report.append(mk('p','等待對手完成挑戰…'));
  else {
   const winner=own.speed===other.speed?own.correct===other.correct?'平手':own.correct>other.correct?'你獲勝！':'對手獲勝':own.speed>other.speed?'你獲勝！':'對手獲勝';
   report.append(mk('h3',winner),mk('p','你 '+own.speed+' km/h · '+own.correct+' 題正確'),mk('p',(peerName||'對手')+' '+other.speed+' km/h · '+other.correct+' 題正確'));
  }
 }
 function beginIfReady(){
  if(!room||!['running','finished'].includes(room.phase)||startedId===room.id||!room.questions||active||!canStart())return;
  const wait=room.startAt-(Date.now()+localClockOffset);
  if(wait>0){match.hidden=false;root.hidden=true;announce('雙人起飛倒數 '+Math.max(1,Math.ceil(wait/1000))+' 秒');return}
  active=true;localFinished=false;startedId=room.id;match.hidden=true;peerHud.hidden=false;report.hidden=false;onStart(room);updateHud();
 }
 function adopt(data){
  clock(data.serverTime);
  if(!data.room)return;
  room=data.room;priorRoomId=room.id;
  if(room.phase==='cancelled'){
   if(active){active=false;peerHud.hidden=true;report.hidden=true;onCancelled('對手已離開，這場雙人挑戰已結束')}
   announce('房間已關閉');room=null;priorRoomId=null;return;
  }
  if(active){updateHud();onProgress?.(room);}
  else beginIfReady();
 }
 async function poll(){
  if(destroyed||polling||!user||document.hidden)return;
  polling=true;
  try{
   if(active&&room){adopt(await raceApi('room/'+encodeURIComponent(room.id)));await flush();}
   else {
    const data=await raceApi('rooms');clock(data.serverTime);setMenu(data.rooms||[]);
    const launch=(data.rooms||[]).find(r=>r.phase==='running'&&r.id!==startedId);
    if(launch)adopt(await raceApi('room/'+encodeURIComponent(launch.id)));
    else if(room?.phase==='running'&&room.id!==startedId)beginIfReady();
   }
  }catch(e){if(e.status===401){user=null;setMenu([]);announce('登入已失效，請回大廳重新登入');if(active){active=false;onCancelled('登入已失效，雙人遊戲中止')}}else if(e.status===404&&active){active=false;onCancelled('房間已逾時，雙人挑戰已結束')}else if(!active)announce(errors[e.message]||'連線暫時中斷，正在重試')}
  finally{polling=false}
 }
 async function mutate(path,input){
  if(busy)return;busy=true;
  try{const data=await raceApi(path,input);adopt(data);announce(path==='invite'?'邀請已送出，請對方在雙人房間接受':data.room?.phase==='ready'?'雙人房間已就緒':data.room?.phase==='cancelled'?'已離開房間':descriptions[data.room?.phase]||'房間已更新');await poll();}
  catch(e){announce(errors[e.message]||('操作未完成：'+e.message))}
  finally{busy=false}
 }
 async function open(id){if(!active)startedId=null;try{adopt(await raceApi('room/'+encodeURIComponent(id)))}catch(e){announce(errors[e.message]||'無法進入房間')}}
 async function flush(){
  if(submitBusy||!room||!pendingAnswers.length||Date.now()<retryAt)return;
  submitBusy=true;
  try{
   while(pendingAnswers.length&&room){
    const next=pendingAnswers[0];if(next.roomId!==room.id){pendingAnswers.shift();continue}
    const data=await raceApi('answer',next);pendingAnswers.shift();adopt(data);
   }
   retryAt=0;
  }catch(e){retryAt=Date.now()+1600;report.hidden=false;report.textContent='正在與伺服器確認成績…';if(e.status===401||e.status===404){active=false;pendingAnswers=[];onCancelled('連線中斷，雙人遊戲中止')}}
  finally{submitBusy=false}
 }
 form.onsubmit=e=>{
  e.preventDefault();if(!user||busy)return;
  const target=field.value.trim().toUpperCase().replace(/[\s-]+/g,'');
  if(!uidPattern.test(target)||target===user.uid){announce('請輸入對方的 12 碼 UID');return}
  let questions;try{questions=questionsForInvite()}catch(e){announce(e.message);return}
  void mutate('invite',{uid:target,questions});
 };
 copy.onclick=async()=>{try{await navigator.clipboard.writeText(user.uid);announce('已複製 UID')}catch{announce('你的 UID：'+user.uid)}};
 match.querySelector('[data-race-close]').onclick=()=>{match.hidden=true;root.hidden=false;onReturn?.()};
 root.querySelector('[data-race-open]').onclick=()=>{match.hidden=false;root.hidden=true;void poll()};
 async function init(){
  try{const data=await authStatus();user=data.user;}catch{}
  // The single-player challenge works even if authentication is unavailable.
  root.querySelector('[data-race-summary]').textContent=user?'可與另一位旅人同步挑戰':'登入 Google 才能雙人挑戰';
  setMenu([]);announce(user?'輸入好友 UID 邀請對方':'先回遊戲大廳登入 Google');
  if(user){await poll();timer=setInterval(()=>{void poll()},1300)}
 }
 void init();
 return {
  isActive:()=>active,
  submit(index,choice){if(!active||!room)return;pendingAnswers.push({roomId:room.id,index,choice});void flush()},
  async leave(){
   if(room&&active&&room.phase!=='finished'&&!room.self?.outcome){
    try{await raceApi('leave',{roomId:room.id})}catch{announce('已離開本機比賽，房間將在逾時後關閉')}
   }
   active=false;localFinished=false;pendingAnswers=[];room=null;priorRoomId=null;peerHud.hidden=true;report.hidden=true;match.hidden=true;root.hidden=false;setMenu([]);void poll();
  },
  markFinished(){localFinished=true;peerHud.hidden=true;updateHud();peerHud.hidden=true;report.hidden=false;void poll()},
  stop(){destroyed=true;clearInterval(timer)}
 };
}
