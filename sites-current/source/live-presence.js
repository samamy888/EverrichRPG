// An optional room snapshot connection. Gameplay never waits on this service.
const minPollMs=550;
const normalIdentity=/^[A-HJ-NP-Z2-9]{12}$/;
export const shouldJoinPresence=(phase,renderer)=>['training','departing','settled'].includes(phase)&&['WebGPU','WebGL 2'].includes(renderer);
export const presenceRoomFor=({zone,home=false,host=null,uid=null,returning=false}={})=>{
 if(zone==='starter-island'&&(home||host)){
  const owner=host??uid;
  return normalIdentity.test(owner??'')?'home:'+owner:null;
 }
 if(zone==='sea-expedition-cabin')return returning?'sea-expedition-cabin-back':'sea-expedition-cabin-out';
 return typeof zone==='string'&&zone.length?zone:null;
};
export function createLivePresence({exchange,remove,identify,snapshot,render,live=()=>true,
 clock=()=>Date.now(),random=()=>Math.random(),schedule=(fn,wait)=>setTimeout(fn,wait),cancel=id=>clearTimeout(id)}){
 let enabled=false,paused=false,background=false,lastSuccess=null,epoch=0,timer=null,roomKey=null,running=false,dirty=false,available=false,identity=null;
 let nextPollAt=0,throttleCount=0;
 const throttled=e=>e?.status===429||['rate_limited','presence_rate_limit'].includes(e?.code);
 const clear=()=>{if(timer!==null){cancel(timer);timer=null;}};
 function state(){return {enabled,available};}
 function queue(delay=0){
  clear();
  if(!enabled||paused||!live())return;
  timer=schedule(()=>{timer=null;poll();},Math.max(delay,nextPollAt-clock()));
 }
 async function poll(){
  if(running){dirty=true;return;}
  if(!enabled||paused||!live())return;
  if(clock()<nextPollAt){queue();return;}
  running=true;dirty=false;
  const generation=epoch;
  let delay=3000,attempted=false;
  try{
   identity??=await identify();
   if(!enabled||paused||generation!==epoch||!live())return;
   const sample=snapshot(identity);
   if(!sample){delay=1800;return;}
   if(roomKey!==sample.room){roomKey=sample.room;render([]);}
   attempted=true;nextPollAt=clock()+minPollMs;
   const result=await exchange(background?{...sample,moving:false,background:true}:sample);
   throttleCount=0;
   if(generation!==epoch||!enabled||paused||!live())return;
   const latest=snapshot(identity);
   if(!latest||latest.room!==sample.room){dirty=true;return;}
   const peers=Array.isArray(result.players)?result.players.filter(p=>p?.id&&p.id!==result.self):[];
   available=true;lastSuccess=clock();
   render(peers,{count:Math.max(peers.length,Number.isSafeInteger(result.count)?result.count:0),timestamp:lastSuccess});
   delay=background?6000:peers.length?minPollMs:1600;
  }catch(e){
   if(attempted&&throttled(e)){
    throttleCount++;
    const backoff=Math.min(8_000,1_000*2**Math.min(3,throttleCount-1));
    nextPollAt=Math.max(nextPollAt,clock()+Math.max(e.retryAfterMs??0,backoff,background?6000:0)+Math.floor(random()*300));
   }
   if(generation===epoch){
    if(lastSuccess===null||clock()-lastSuccess>8000){available=false;render([],{offline:true});}
    delay=throttled(e)?0:background?6000:e?.code==='presence_retry'?900:1200;
   }
  }finally{
   running=false;
   if(!enabled||paused||!live()){
    if(attempted)Promise.resolve(remove()).catch(()=>{});
   }else if(generation!==epoch||dirty)queue(0);
   else queue(delay);
  }
 }
 function switchRoom(){
  epoch++;roomKey=null;render([]);
  if(enabled){if(running)dirty=true;else queue(0);}
 }
 function suspend(){
  paused=true;epoch++;clear();roomKey=null;available=false;lastSuccess=null;render([]);
  if(enabled&&!running&&identity)Promise.resolve(remove()).catch(()=>{});
 }
 function setEnabled(value){
  const next=value===true;
  if(next===enabled)return;
  if(next){enabled=true;paused=false;switchRoom();}
  else{suspend();enabled=false;identity=null;}
 }
 function setBackground(value){
  const next=value===true;
  if(background===next)return;
  background=next;
  if(enabled&&!paused){if(running)dirty=true;else queue(0);}
 }
 return {state,setEnabled,switchRoom,suspend,setBackground,resume:()=>{paused=false;if(enabled)queue(0);}};
}
export const lerpAngle=(from,to,t)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*t;
