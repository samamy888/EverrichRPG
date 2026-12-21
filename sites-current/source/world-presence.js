import {worldRosterState} from './live-player-roster.js';

// Both the badge and the popover read the same snapshot. Closing the list
// does not stop the count; hidden tabs do not send extra roster requests.
export function createWorldPresence({fetchRoster,locationFor,onChange,wait=setTimeout,cancel=clearTimeout,clock=()=>Date.now(),jitter=()=>Math.floor(Math.random()*1050)}){
 let current=worldRosterState(null,locationFor),enabled=false,visible=true,epoch=0,job=null,pending=false,failures=0,rerun=false,retryAt=0;
 const push=data=>{current=worldRosterState(data,locationFor);onChange(current);};
 function stop(){
  epoch++;rerun=false;
  if(job!==null){cancel(job);job=null;}
 }
 function queue(ms){
  if(!enabled||!visible||pending||job!==null)return;
  job=wait(()=>{job=null;poll();},Math.max(ms,retryAt-clock()));
 }
 async function poll(){
  if(pending||!enabled||!visible)return;
  pending=true;
  const mine=epoch;let delay=9000+jitter();
  try{
   const data=await fetchRoster();
   if(mine===epoch&&enabled&&visible){failures=0;retryAt=0;push(data);}
  }catch(e){
   if(mine===epoch&&enabled&&visible){
    failures++;delay=Math.max(9000*Math.min(4,2**(failures-1)),e?.retryAfterMs??0)+jitter();retryAt=clock()+delay;push({offline:true});
   }
  }finally{
   pending=false;
   if(enabled&&visible){
    const next=rerun||mine!==epoch?0:delay;
    rerun=false;queue(next);
   }
  }
 }
 function activate(){
  if(!enabled||!visible)return;
  if(pending){rerun=true;return;}
  queue(0);
 }
 return {
  state:()=>current,
  setEnabled(value){
   const next=!!value;if(next===enabled)return;
   enabled=next;
   if(!enabled){stop();failures=0;retryAt=0;push(null);}else activate();
  },
  setVisible(value){
   const next=!!value;if(next===visible)return;
   visible=next;if(!visible)stop();else activate();
  }
 };
}
