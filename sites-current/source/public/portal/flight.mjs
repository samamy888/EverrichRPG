import {rules,sampleBank,validateBank,makeFlight,answerFlight} from './flight-rules.mjs?v=226';
import {securityBank,securityGuide} from './security-bank.mjs?v=226';
import {runway,laneCenter,gateSelection,nextGate,freshRunway,prepareNextGate,recenterRunway,advancePassedGate,gateCleared,movementKey,tapMotion,gateRate} from './runway-motion.mjs?v=226';
import {authStatus} from './auth-client.mjs?v=226';
import {raceApi,createRaceClient} from './race-client.mjs?v=226';
import {importExcelBank,downloadExcelTemplate,excelMaxBytes} from './excel-bank.mjs?v=226';
import {roadScrollCycle} from './runway-scene.mjs?v=226';
import {flightVisualProfile} from './flight-speed-visuals.mjs?v=226';
import {createFlightRenderer} from './flight-renderer.mjs?v=226';
const $=id=>document.getElementById(id),canvas=$('runway'),ctx=canvas.getContext('2d');
const sceneRenderer=createFlightRenderer(canvas);
const show=(id,on)=>{$(id).hidden=!on};
const node=(tag,text,cls)=>{const el=document.createElement(tag);if(text!=null)el.textContent=text;if(cls)el.className=cls;return el};
let rankedRun=null,rankError='',startSequence=0,rankReadSequence=0,rankSignedIn=false;
const letters=['A','B','C'],recordKey='everrich-knowledge-flight-record-v1';
let motion=freshRunway(), stick={id:null,x:0,y:0};
const keys=new Set(), coarse=matchMedia('(pointer:coarse), (max-width:680px)');
if(coarse.matches)$('controlHelp').textContent='拖曳搖桿 · 穿越答案門';
let bank=securityBank,topicId='security',bankLabel=securityBank.length+' 題 · 每局 8 題',flight=null,phase='intro',paused=false,feedbackTime=0,outcomeTime=0,selected=-1,visualSpeed=0,roadOffset=0,sceneryOffset=0,lastTime=performance.now(),w=0,h=0,ratio=1,bankAngle=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function resize(){const r=canvas.getBoundingClientRect();w=r.width;h=r.height;ratio=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0)}
new ResizeObserver(resize).observe(canvas);resize();
const topics={security:{bank:securityBank,label:securityBank.length+' 題 · 每局 8 題',source:securityGuide},demo:{bank:sampleBank,label:'8 題 · 示範題庫，非公司正式規範',source:''}};
const activeRecordKey=()=>topicId==='demo'?recordKey:recordKey+'-'+topicId;
function record(){if(topicId==='custom')return null;try{return JSON.parse(localStorage.getItem(activeRecordKey())||'null')}catch{return null}}
function showRecord(){const r=record();$('record').textContent=r?'此主題最佳起飛：'+r.best+' km/h · 成功 '+r.wins+' 次':''}
function saveRecord(){if(topicId==='custom')return;const r=record()||{best:0,wins:0};if(flight.outcome==='success'){r.best=Math.max(r.best,flight.speed);r.wins++;try{localStorage.setItem(activeRecordKey(),JSON.stringify(r))}catch{}}}
function chooseTopic(id){const topic=topics[id];if(!topic)return;topicId=id;bank=topic.bank;bankLabel=topic.label;$('bankName').textContent=bankLabel;$('bankSource').hidden=!topic.source;if(topic.source)$('bankSource').href=topic.source;$('importStatus').textContent='';showRecord();$('rankOptIn').hidden=topicId==='custom'||!rankSignedIn;$('rankNotice').textContent=topicId==='custom'?'自訂題庫不列入公開排行':''}
$('topic').addEventListener('change',e=>chooseTopic(e.target.value));chooseTopic('security');
void authStatus().then(data=>{rankSignedIn=!!data.user;$('rankOptIn').hidden=!rankSignedIn||topicId==='custom'}).catch(()=>{});

function setup(raceRoom=null,rankedQuestions=null){
 if($('rankDialog').open)$('rankDialog').close();
 if(raceRoom){rankedRun=null;rankError=''}
 const shared=raceRoom&&Array.isArray(raceRoom.questions)?raceRoom:null;
 flight=shared?{questions:shared.questions,index:0,speed:rules.start,answers:[],outcome:null}:rankedQuestions?{questions:rankedQuestions,index:0,speed:rules.start,answers:[],outcome:null}:makeFlight(bank);
 if(shared)for(const choice of shared.self?.choices||[])flight=answerFlight(flight,choice);
 phase='question';paused=false;motion=freshRunway();clearControls();selected=-1;visualSpeed=flight.speed;show('intro',false);show('results',false);show('hud',true);show('resume',false);show('keyHint',true);show('flightStick',true);if(flight.outcome){review();return}drawQuestion();renderHUD();$('flightStage').focus({preventScroll:true})}
function renderHUD(){
 $('speed').textContent=flight.speed;$('speedFill').style.width=(flight.speed/rules.max*100)+'%';
 $('round').textContent=String(Math.min(flight.index+(phase==='feedback'?0:1),flight.questions.length)).padStart(2,'0')+' / '+String(flight.questions.length).padStart(2,'0');
 $('roundDots').replaceChildren(...flight.questions.map((_,i)=>node('i',null,flight.answers[i]?(flight.answers[i].correct?'yes':'no'):'')));
}
function drawQuestion(){
 phase='question';motion=prepareNextGate(motion);selected=-1;show('status',false);show('questionPanel',true);show('answers',true);show('keyHint',true);$('pause').disabled=race.isActive();
 const q=flight.questions[flight.index];$('questionNumber').textContent='第 '+(flight.index+1)+' 題'+(q.category?' · '+q.category:'');$('question').textContent=q.question;
 $('answers').replaceChildren(...q.options.map((text,i)=>{const item=node('div',null,'gate-option');item.setAttribute('role','listitem');item.append(node('b',letters[i]),node('span',text));return item}));renderHUD();
}
function answer(choice){
 if(phase!=='question'||paused)return;
 const index=flight.index,next=answerFlight(flight,choice);if(next===flight)return;
 if(race.isActive())race.submit(index,choice);
 selected=choice??-1;flight=next;phase='feedback';feedbackTime=0;
 const a=flight.answers.at(-1);[...$('answers').children].forEach((b,i)=>{if(i===a.answer)b.classList.add('right');else if(i===choice)b.classList.add('wrong')});
 const status=$('status');status.classList.toggle('bad',!a.correct);status.replaceChildren(node('strong',(a.correct?'答對！ +':choice===null?'未通過答案門！ ':'答錯！ ')+a.change+' km/h'),node('p',a.correct?'保持速度，準備下一題': '正解：'+a.options[a.answer]));status.style.setProperty('--feedback-top',($('questionPanel').offsetTop+$('questionPanel').offsetHeight+8)+'px');show('status',true);renderHUD();
}
function endAnimation(){phase='takeoff';outcomeTime=0;show('questionPanel',false);show('answers',false);show('status',false);show('keyHint',false);show('flightStick',false);clearControls();$('pause').disabled=true}
function review(){
 phase='result';void recordRanking();if(!race.isActive())saveRecord();else race.markFinished();show('hud',false);show('results',true);$('resultKicker').textContent=flight.outcome==='success'?'TAKEOFF SUCCESS':'FLIGHT REPORT';
 $('resultTitle').textContent=flight.outcome==='success'?'起飛成功！':flight.outcome==='stalled'?'滑行中止':'起飛失敗';
 const correct=flight.answers.filter(a=>a.correct).length;
 $('resultDesc').textContent=flight.outcome==='success'?'做得好！順利達到起飛速度，下一站見！':flight.outcome==='stalled'?'速度過低，飛機已停止挑戰。看看解析再試一次吧！':'跑道已到終點，但速度還不夠。答對更多題目就能起飛！';
 $('resultStats').replaceChildren(...[[flight.speed+'','最終速度'],[correct+'/'+flight.answers.length,'答對題數'],[rules.takeoff+'','起飛門檻']].map(([value,label])=>{const div=node('div');div.append(node('strong',value),node('span',label));return div}));
 const wrong=flight.answers.filter(a=>!a.correct),right=flight.answers.filter(a=>a.correct);$('review').replaceChildren();
 $('review').append(node('strong',wrong.length?'錯題回顧':'全部答對，完成完美起飛！'));
 function reviewQuestion(a){const d=node('details');const summary=node('summary',(a.correct?'✓ ':'✕ ')+a.question);d.append(summary,node('p','你的答案：'+(a.choice===null?'未通過答案門':a.options[a.choice])),node('p','正確答案：'+a.options[a.answer]),node('p',a.explanation));const src=node('p','來源：');if(a.sourceUrl){const link=node('a',a.source);link.href=a.sourceUrl;link.target='_blank';link.rel='noopener noreferrer';src.append(link)}else src.append(a.source);d.append(src);return d}
 for(const a of wrong)$('review').append(reviewQuestion(a));
 if(right.length){$('review').append(node('strong','答對題目與知識來源'));for(const a of right)$('review').append(reviewQuestion(a))}
 $('retry').textContent=race.isActive()?'返回雙人房間':'再挑戰一次';$('results').scrollTop=0;$('retry').focus({preventScroll:true});showRecord();
}
function pause(){if(race.isActive()||!['question','feedback'].includes(phase))return;paused=true;clearControls();show('resume',true);$('resume').focus({preventScroll:true})}
function resume(){paused=false;show('resume',false);$('flightStage').focus({preventScroll:true})}
$('pause').addEventListener('click',pause);$('resume').addEventListener('click',resume);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
function clearControls(){keys.clear();if(stick.id!==null&&$('flightStick').hasPointerCapture(stick.id))$('flightStick').releasePointerCapture(stick.id);stick={id:null,x:0,y:0};$('flightKnob').style.transform='translate(-50%,-50%)'}
function direction(){const has=(a,b)=>keys.has(a)||keys.has(b);return {x:Math.max(-1,Math.min(1,Number(has('d','arrowright'))-Number(has('a','arrowleft'))+stick.x)),y:Math.max(-1,Math.min(1,Number(has('s','arrowdown'))-Number(has('w','arrowup'))+stick.y))}}
window.addEventListener('keydown',e=>{const key=movementKey(e);if(['question','feedback'].includes(phase)&&!paused&&key){e.preventDefault();if(!keys.has(key)&&!e.repeat&&motion.depth-motion.gate>.03)motion=tapMotion(motion,key);keys.add(key)}else if(e.key==='Escape'&&['question','feedback'].includes(phase)&&!e.repeat){e.preventDefault();paused?resume():pause()}},true);
window.addEventListener('keyup',e=>{const key=movementKey(e);if(key){keys.delete(key);if(['question','feedback'].includes(phase)&&!paused)e.preventDefault()}},true);
window.addEventListener('blur',()=>{clearControls()});
function joystick(e){const r=$('flightStick').getBoundingClientRect(),radius=r.width*.34;let x=(e.clientX-r.left-r.width/2)/radius,y=(e.clientY-r.top-r.height/2)/radius;const d=Math.max(1,Math.hypot(x,y));stick.x=x/d;stick.y=y/d;$('flightKnob').style.transform='translate(-50%,-50%) translate('+stick.x*radius+'px,'+stick.y*radius+'px)'}
$('flightStick').addEventListener('pointerdown',e=>{if(paused||stick.id!==null||!['question','feedback'].includes(phase))return;e.preventDefault();stick.id=e.pointerId;$('flightStick').setPointerCapture(e.pointerId);joystick(e)});
$('flightStick').addEventListener('pointermove',e=>{if(stick.id===e.pointerId)joystick(e)});
for(const type of ['pointerup','pointercancel','lostpointercapture'])$('flightStick').addEventListener(type,e=>{if(stick.id===e.pointerId){stick={id:null,x:0,y:0};$('flightKnob').style.transform='translate(-50%,-50%)'}});
async function startSolo(){
 if(!['intro','result'].includes(phase))return;
 const sequence=++startSequence;phase='starting';rankedRun=null;rankError='';
 $('start').disabled=true;$('retry').disabled=true;$('topic').disabled=true;$('importBank').disabled=true;$('start').textContent='準備中…';
 let questions=null;
 const topic=topicId;
 if(topic!=='custom'&&rankSignedIn&&$('rankEnabled').checked){
  try{
   const run=await raceApi('leaderboard/start',{topic});
   if(sequence!==startSequence)return;
   rankedRun=run;questions=run.questions;
  }catch(err){rankError=err.status===401?'訪客成績僅保留本機；登入後即可參加排行':'排行榜暫時無法連線，本局不列入排名'}
 }
 if(sequence!==startSequence)return;
 $('start').textContent='準備起飛';$('start').disabled=false;$('retry').disabled=false;$('topic').disabled=false;$('importBank').disabled=false;setup(null,questions);
}
async function recordRanking(){
 const saved=rankedRun,completed=flight;rankedRun=null;
 $('rankResult').hidden=true;
 if(race.isActive())return;
 if(!saved){if(rankError||topicId==='custom'){$('rankResult').hidden=false;$('rankResult').textContent=rankError||'自訂題庫成績不列入公開排行'}return}
 $('rankResult').hidden=false;$('rankResult').textContent='正在更新排行榜…';
 try{
  const data=await raceApi('leaderboard/finish',{id:saved.id,choices:completed.answers.map(a=>a.choice)});
  if(flight!==completed)return;
  $('rankResult').textContent='你的最佳成績：第 '+data.self.rank+' 名 · '+data.self.speed+' km/h';
 }catch{if(flight===completed)$('rankResult').textContent='無法同步排行榜，本局未列入排名'}
}
const rankDialog=$('rankDialog');
function renderRank(data){
 rankSignedIn=data.signedIn;$('rankOptIn').hidden=!rankSignedIn||topicId==='custom';
 $('rankRows').replaceChildren(...data.entries.map(row=>{
  const tr=node('tr',null,row.own?'rank-own':'');
  tr.append(node('td',String(row.rank),'rank-num'),node('td',row.nickname+(row.own?'（你）':''),'rank-name'),node('td',row.correct+'/'+rules.rounds),node('td',row.speed+' km/h','rank-speed'));return tr;
 }));
 $('rankTableWrap').hidden=!data.entries.length;$('rankState').textContent=data.entries.length?'前 '+data.entries.length+' 名':'尚無排行紀錄';
 $('rankSelf').hidden=!data.self;
 if(data.self)$('rankSelf').textContent='我的最佳成績　#'+data.self.rank+' · '+data.self.speed+' km/h · 答對 '+data.self.correct+' 題';
 $('rankLogin').hidden=data.signedIn;
}
async function readRanking(){
 const seq=++rankReadSequence,topic=topicId;
 $('rankTopic').textContent=$('topic').selectedOptions[0].textContent;
 $('rankTableWrap').hidden=true;$('rankSelf').hidden=true;$('rankLogin').hidden=true;
 if(topic==='custom'){$('rankState').textContent='自訂題庫不列入公開排行。';$('rankRefresh').hidden=true;return}
 $('rankRefresh').hidden=false;$('rankState').textContent='載入中…';
 try{const data=await raceApi('leaderboard?topic='+encodeURIComponent(topic));if(seq===rankReadSequence)renderRank(data)}
 catch{if(seq===rankReadSequence)$('rankState').textContent='暫時無法取得排行，請稍後更新'}
}
$('rankOpen').addEventListener('click',()=>{rankDialog.showModal();void readRanking()});
$('rankClose').addEventListener('click',()=>rankDialog.close());
$('rankRefresh').addEventListener('click',()=>void readRanking());
rankDialog.addEventListener('close',()=>{if(phase==='intro')$('rankOpen').focus({preventScroll:true})});
$('start').addEventListener('click',startSolo);
async function backToBriefing(){++startSequence;rankedRun=null;$('start').disabled=false;$('retry').disabled=false;$('topic').disabled=false;$('importBank').disabled=false;$('start').textContent='準備起飛';await race.leave();phase='intro';paused=false;flight=null;show('hud',false);show('questionPanel',false);show('status',false);show('results',false);show('intro',true);show('resume',false);show('flightStick',false);show('keyHint',false);show('raceReport',false);$('start').focus({preventScroll:true})}
$('retry').addEventListener('click',()=>race.isActive()?backToBriefing():startSolo());
$('chooseBank').addEventListener('click',backToBriefing);
$('importBank').addEventListener('click',()=>$('file').click());
$('excelTemplate').addEventListener('click',downloadExcelTemplate);
$('file').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{if(/\.xlsx$/i.test(file.name)){if(file.size>excelMaxBytes)throw new Error('Excel 題庫檔案需小於 5 MB');bank=await importExcelBank(file);}else{if(file.size>1024*1024)throw new Error('JSON 題庫檔案需小於 1 MB');bank=validateBank(JSON.parse(await file.text()));}topics.custom={bank,label:'自訂題庫 · '+bank.length+' 題（僅本機）',source:''};if(![...$('topic').options].some(o=>o.value==='custom')){const opt=node('option','自訂題庫');opt.value='custom';$('topic').append(opt)}$('topic').value='custom';chooseTopic('custom');$('importStatus').textContent='題庫已載入'}catch(err){$('importStatus').textContent='匯入失敗：'+err.message}finally{e.target.value=''}});
const race=createRaceClient({
 root:$('raceLauncher'),match:$('raceMatch'),peerHud:$('racePeer'),report:$('raceReport'),
 questionsForInvite:()=>makeFlight(bank).questions,
 canStart:()=>phase==='intro'||phase==='result',
 onStart:room=>setup(room),
 onCancelled:message=>{void backToBriefing().then(()=>{$('importStatus').textContent=message})},
});
function draw(){
 sceneRenderer.render(w,h,ratio,{motion,phase,flight,selected,roadOffset,sceneryOffset,visualSpeed,reduced,bank:bankAngle,outcomeTime});
}
function frame(now){
 const dt=Math.min(.08,(now-lastTime)/1000);lastTime=now;
 if(!paused){
  const input=direction();bankAngle+=(input.x*-.15-bankAngle)*Math.min(1,dt*9);
  if(phase==='question'){
   motion=nextGate(motion,{...input,dt,speed:flight.speed,count:flight.questions[flight.index].options.length,index:flight.index});
   const active=gateSelection(motion.x,flight.questions[flight.index].options.length);
   [...$('answers').children].forEach((el,i)=>el.classList.toggle('aimed',i===active));
   if(motion.crossed)answer(motion.choice);
  } else if(phase==='feedback'){
   feedbackTime+=dt;motion=advancePassedGate(motion,{...input,dt,speed:flight.speed,count:flight.answers.at(-1).options.length,index:Math.max(0,flight.index-1)});if(gateCleared(motion))motion=recenterRunway(motion,dt);
   if(feedbackTime>=.80&&gateCleared(motion)){if(flight.outcome)endAnimation();else drawQuestion()}
  } else if(phase==='takeoff'){outcomeTime+=dt;if(outcomeTime>=2.2)review()}
  const target=phase==='intro'?45:phase==='result'||(phase==='takeoff'&&flight.outcome!=='success')?0:flight?.speed||45;
  visualSpeed+=(target-visualSpeed)*Math.min(1,dt*3);
  if(!reduced){
   const index=phase==='feedback'?Math.max(0,(flight?.index??1)-1):flight?.index??0;
   const profile=flightVisualProfile(visualSpeed,index,phase);
   roadOffset=(roadOffset+dt*profile.roadRate)%roadScrollCycle;
   // Do not accelerate large buildings with the foreground. Their original
   // calmer parallax and wrap continuity were tuned to prevent dizziness.
   sceneryOffset=(sceneryOffset+dt*(phase==='question'||phase==='feedback'?gateRate(flight.speed,index)*45:visualSpeed/22))%roadScrollCycle;
  }
 }
 draw();requestAnimationFrame(frame)
}
requestAnimationFrame(frame);

// The initial frame always uses the CPU renderer; GPU initialization is optional.
if(typeof requestIdleCallback==='function')requestIdleCallback(()=>void sceneRenderer.start(),{timeout:800});else setTimeout(()=>void sceneRenderer.start(),120);
window.addEventListener('pagehide',e=>{if(!e.persisted)sceneRenderer.dispose()});
