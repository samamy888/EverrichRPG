import {rules,sampleBank,validateBank,makeFlight,answerFlight} from './flight-rules.mjs?v=203';
import {securityBank,securityGuide} from './security-bank.mjs?v=203';
import {runway,laneCenter,gateSelection,nextGate,freshRunway,movementKey,tapMotion} from './runway-motion.mjs?v=203';
const $=id=>document.getElementById(id),canvas=$('runway'),ctx=canvas.getContext('2d');
const show=(id,on)=>{$(id).hidden=!on};
const node=(tag,text,cls)=>{const el=document.createElement(tag);if(text!=null)el.textContent=text;if(cls)el.className=cls;return el};
const letters=['A','B','C'],recordKey='everrich-knowledge-flight-record-v1';
let motion=freshRunway(), stick={id:null,x:0,y:0};
const keys=new Set(), coarse=matchMedia('(pointer:coarse), (max-width:680px)');
if(coarse.matches)$('controlHelp').textContent='拖曳搖桿操控飛機，穿過門才會判定答案';
let bank=securityBank,topicId='security',bankLabel='公開指引 · '+securityBank.length+' 道情境題，每局 8 題',flight=null,phase='intro',paused=false,feedbackTime=0,outcomeTime=0,selected=-1,visualSpeed=0,roadOffset=0,lastTime=performance.now(),w=0,h=0,ratio=1;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function resize(){const r=canvas.getBoundingClientRect();w=r.width;h=r.height;ratio=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);ctx.setTransform(ratio,0,0,ratio,0,0)}
new ResizeObserver(resize).observe(canvas);resize();
const topics={security:{bank:securityBank,label:'公開指引 · '+securityBank.length+' 道情境題，每局 8 題',source:securityGuide},demo:{bank:sampleBank,label:'公開示範題庫 · 非公司內部正式規範',source:''}};
const activeRecordKey=()=>topicId==='demo'?recordKey:recordKey+'-'+topicId;
function record(){if(topicId==='custom')return null;try{return JSON.parse(localStorage.getItem(activeRecordKey())||'null')}catch{return null}}
function showRecord(){const r=record();$('record').textContent=r?'此主題最佳起飛：'+r.best+' km/h · 成功 '+r.wins+' 次':''}
function saveRecord(){if(topicId==='custom')return;const r=record()||{best:0,wins:0};if(flight.outcome==='success'){r.best=Math.max(r.best,flight.speed);r.wins++;try{localStorage.setItem(activeRecordKey(),JSON.stringify(r))}catch{}}}
function chooseTopic(id){const topic=topics[id];if(!topic)return;topicId=id;bank=topic.bank;bankLabel=topic.label;$('bankName').textContent=bankLabel;$('bankSource').hidden=!topic.source;if(topic.source)$('bankSource').href=topic.source;$('importStatus').textContent='';showRecord()}
$('topic').addEventListener('change',e=>chooseTopic(e.target.value));chooseTopic('security');

function setup(){flight=makeFlight(bank);phase='question';paused=false;motion=freshRunway();clearControls();selected=-1;visualSpeed=rules.start;show('intro',false);show('results',false);show('hud',true);show('resume',false);show('keyHint',true);show('flightStick',true);drawQuestion();renderHUD();$('flightStage').focus({preventScroll:true})}
function renderHUD(){
 $('speed').textContent=flight.speed;$('speedFill').style.width=(flight.speed/rules.max*100)+'%';
 $('round').textContent=String(Math.min(flight.index+(phase==='feedback'?0:1),flight.questions.length)).padStart(2,'0')+' / '+String(flight.questions.length).padStart(2,'0');
 $('roundDots').replaceChildren(...flight.questions.map((_,i)=>node('i',null,flight.answers[i]?(flight.answers[i].correct?'yes':'no'):'')));
}
function drawQuestion(){
 phase='question';motion={...motion,gate:runway.spawn};selected=-1;show('status',false);show('questionPanel',true);show('answers',true);show('keyHint',true);$('pause').disabled=false;
 const q=flight.questions[flight.index];$('questionNumber').textContent='第 '+(flight.index+1)+' 題'+(q.category?' · '+q.category:'');$('question').textContent=q.question;$('timer').textContent='距離 100%';$('timeFill').style.width='100%';
 $('answers').replaceChildren(...q.options.map((text,i)=>{const item=node('div',null,'gate-option');item.setAttribute('role','listitem');item.append(node('b',letters[i]),node('span',text));return item}));renderHUD();
}
function answer(choice){
 if(phase!=='question'||paused)return;
 const next=answerFlight(flight,choice);if(next===flight)return;
 selected=choice??-1;flight=next;phase='feedback';feedbackTime=0;
 const a=flight.answers.at(-1);[...$('answers').children].forEach((b,i)=>{if(i===a.answer)b.classList.add('right');else if(i===choice)b.classList.add('wrong')});
 const status=$('status');status.classList.toggle('bad',!a.correct);status.replaceChildren(node('strong',(a.correct?'答對！ +':choice===null?'未通過答案門！ ':'答錯！ ')+a.change+' km/h'),node('p',a.explanation));status.style.setProperty('--feedback-top',($('questionPanel').offsetTop+$('questionPanel').offsetHeight+8)+'px');show('status',true);renderHUD();
}
function endAnimation(){phase='takeoff';outcomeTime=0;show('questionPanel',false);show('answers',false);show('status',false);show('keyHint',false);show('flightStick',false);clearControls();$('pause').disabled=true}
function review(){
 phase='result';saveRecord();show('hud',false);show('results',true);$('resultKicker').textContent=flight.outcome==='success'?'TAKEOFF SUCCESS':'FLIGHT REPORT';
 $('resultTitle').textContent=flight.outcome==='success'?'起飛成功！':flight.outcome==='stalled'?'滑行中止':'起飛失敗';
 const correct=flight.answers.filter(a=>a.correct).length;
 $('resultDesc').textContent=flight.outcome==='success'?'做得好！順利達到起飛速度，下一站見！':flight.outcome==='stalled'?'速度過低，飛機已停止挑戰。看看解析再試一次吧！':'跑道已到終點，但速度還不夠。答對更多題目就能起飛！';
 $('resultStats').replaceChildren(...[[flight.speed+'','最終速度'],[correct+'/'+flight.answers.length,'答對題數'],[rules.takeoff+'','起飛門檻']].map(([value,label])=>{const div=node('div');div.append(node('strong',value),node('span',label));return div}));
 const wrong=flight.answers.filter(a=>!a.correct),right=flight.answers.filter(a=>a.correct);$('review').replaceChildren();
 $('review').append(node('strong',wrong.length?'錯題回顧':'全部答對，完成完美起飛！'));
 function reviewQuestion(a){const d=node('details');const summary=node('summary',(a.correct?'✓ ':'✕ ')+a.question);d.append(summary,node('p','你的答案：'+(a.choice===null?'未通過答案門':a.options[a.choice])),node('p','正確答案：'+a.options[a.answer]),node('p',a.explanation));const src=node('p','來源：');if(a.sourceUrl){const link=node('a',a.source);link.href=a.sourceUrl;link.target='_blank';link.rel='noopener noreferrer';src.append(link)}else src.append(a.source);d.append(src);return d}
 for(const a of wrong)$('review').append(reviewQuestion(a));
 if(right.length){$('review').append(node('strong','答對題目與知識來源'));for(const a of right)$('review').append(reviewQuestion(a))}
 $('results').scrollTop=0;$('retry').focus({preventScroll:true});showRecord();
}
function pause(){if(!['question','feedback'].includes(phase))return;paused=true;clearControls();show('resume',true);$('resume').focus({preventScroll:true})}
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
$('start').addEventListener('click',setup);$('retry').addEventListener('click',setup);
$('chooseBank').addEventListener('click',()=>{phase='intro';paused=false;flight=null;show('results',false);show('intro',true);$('start').focus({preventScroll:true})});
$('importBank').addEventListener('click',()=>$('file').click());
$('file').addEventListener('change',async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>1024*1024)throw new Error('題庫檔案需小於 1 MB');bank=validateBank(JSON.parse(await file.text()));topics.custom={bank,label:'自訂題庫 · '+bank.length+' 題（僅本機）',source:''};if(![...$('topic').options].some(o=>o.value==='custom')){const opt=node('option','自訂題庫');opt.value='custom';$('topic').append(opt)}$('topic').value='custom';chooseTopic('custom');$('importStatus').textContent='題庫已載入，可以起飛'}catch(err){$('importStatus').textContent='匯入失敗：'+err.message}finally{e.target.value=''}});
function poly(points,fill,stroke,line=1){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.lineWidth=line;ctx.strokeStyle=stroke;ctx.stroke()}}
function rect(x,y,ww,hh,c){ctx.fillStyle=c;ctx.fillRect(x,y,ww,hh)}
function plane(x,y,scale,lift=0){
 ctx.save();ctx.translate(x,y-lift);ctx.scale(scale,scale);
 ctx.fillStyle='#0a192c55';ctx.beginPath();ctx.ellipse(5,17,91,19,0,0,Math.PI*2);ctx.fill();
 const body=ctx.createLinearGradient(-25,0,25,0);body.addColorStop(0,'#8fbdce');body.addColorStop(.45,'#f7fbf7');body.addColorStop(1,'#b9d9df');
 // Swept wings, nacelles, tapered fuselage and vertical tail.
 poly([[-18,-15],[-116,30],[-112,42],[-22,21],[0,11],[22,21],[112,42],[116,30],[18,-15]],'#d5e9ec','#6d9ead',2);
 poly([[-17,34],[-47,57],[-46,65],[0,55],[46,65],[47,57],[17,34]],'#afceda','#678f9d',2);
 for(const x of [-50,50]){ctx.fillStyle='#5c828e';ctx.beginPath();ctx.ellipse(x,21,12,16,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#e2eeea';ctx.beginPath();ctx.ellipse(x,17,9,12,0,0,Math.PI*2);ctx.fill()}
 ctx.beginPath();ctx.moveTo(0,-76);ctx.bezierCurveTo(-21,-75,-21,-28,-20,8);ctx.bezierCurveTo(-15,47,-10,54,0,63);ctx.bezierCurveTo(10,54,15,47,20,8);ctx.bezierCurveTo(21,-28,21,-75,0,-76);ctx.fillStyle=body;ctx.fill();ctx.strokeStyle='#6c95a1';ctx.lineWidth=2;ctx.stroke();
 poly([[-12,-47],[-9,-57],[9,-57],[12,-47],[0,-44]],'#355b72');
 for(let yy=-35;yy<10;yy+=10){rect(-15,yy,3,4,'#5b8495');rect(12,yy,3,4,'#5b8495')}
 poly([[0,16],[-9,45],[0,56],[9,45]],'#d3ae5d','#a68136',1.4);ctx.restore()
}
function draw(){
 if(!w||!h)return;
 const mobile=w<681,hy=h*(mobile?.37:.29),bottom=h,half=w*.54,cx=w/2,scale=Math.min(w/610,h/560)*.62;
 const sky=ctx.createLinearGradient(0,0,0,hy);sky.addColorStop(0,'#6fa5b8');sky.addColorStop(1,'#e5e3c7');rect(0,0,w,h,sky);
 ctx.fillStyle='#fff2c3';ctx.beginPath();ctx.arc(w*.83,hy*.52,Math.min(44,w*.09),0,Math.PI*2);ctx.fill();poly([[0,hy],[w*.13,hy-32],[w*.28,hy-10],[w*.43,hy-28],[w*.58,hy-3],[w*.79,hy-33],[w,hy-15],[w,hy+15],[0,hy+15]],'#668f91');
 rect(0,hy,w,h-hy,'#548274');poly([[cx-13,hy],[cx+13,hy],[cx+half,bottom],[cx-half,bottom]],'#475c66');
 function at(z,l=0){const p=Math.pow(z,1.8);return[cx+l*(13+(half-13)*p),hy+(bottom-hy)*p]}
 for(const edge of [-.98,.98]){ctx.strokeStyle='#e6e8d5';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(...at(0,edge));ctx.lineTo(...at(1,edge));ctx.stroke()}
 for(let i=0;i<15;i++){const z=((i/15+roadOffset)%1+1)%1,z2=Math.min(1,z+.032);if(z<.05)continue;
  for(const l of [-.33,.33])poly([at(z,l-.009),at(z,l+.009),at(z2,l+.014),at(z2,l-.014)],'#e7e4ce');
  for(const l of [-1.02,1.02]){const [x,y]=at(z,l);ctx.fillStyle='#d9f3da';ctx.beginPath();ctx.arc(x,y,Math.max(1,z*3),0,Math.PI*2);ctx.fill();}
  if(i%3===0)for(const l of [-1.42,1.42]){const [x,y]=at(z,l);const hh=z*24;rect(x-1,y-hh,2,hh,'#789594');rect(x-4,y-hh,8,3,'#eff0c7')}
 }
 if(phase==='question'||phase==='feedback'){
  const q=phase==='feedback'?flight.answers.at(-1):flight.questions[flight.index],n=q.options.length;
  const z=Math.min(1.04,motion.gate),laneW=(13+(half-13)*Math.pow(z,1.8))*2/n;
  for(let i=0;i<n;i++){
   const center=laneCenter(i,n),[x,y]=at(z,center),gw=laneW*runway.gateWidth,gh=Math.max(24,gw*.49);
   const tone=phase==='feedback'?(i===q.answer?'#88e3a5':i===selected?'#f7a594':'#a1d8e5'):['#a3dce9','#f7daa0','#d1b9f4'][i];
   ctx.fillStyle=tone+'32';ctx.fillRect(x-gw/2,y-gh,gw,gh);ctx.strokeStyle=tone;ctx.lineWidth=Math.max(3,gw*.025);ctx.strokeRect(x-gw/2,y-gh,gw,gh);
   const sign=Math.max(18,gh*.40);ctx.fillStyle='#133544';ctx.fillRect(x-gw/2,y-gh,gw,sign);ctx.font='bold '+Math.max(13,Math.min(24,gw*.18))+'px system-ui';ctx.fillStyle=tone;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(letters[i],x,y-gh+sign/2);
   if(gw>=72){ctx.font='bold '+Math.max(11,Math.min(18,gw*.115))+'px system-ui';ctx.fillStyle='#f3fbf7';const characters=[...q.options[i]],lines=[];let line='';for(const c of characters){if(ctx.measureText(line+c).width>gw-10){lines.push(line);line=c;}else line+=c}if(line)lines.push(line);const lineHeight=Math.max(13,Math.min(20,gw*.13)),limit=Math.max(1,Math.floor((gh-sign-3)/lineHeight));for(let j=0;j<Math.min(limit,lines.length);j++){const text=lines[j]+(j===limit-1&&lines.length>limit?'…':'');ctx.fillText(text,x,y-gh+sign+lineHeight*(j+.65),gw-8)}}
  }
 }
 const depth=motion.depth,[x,py]=at(depth,motion.x);
 const lift=(phase==='takeoff'||phase==='result')&&flight?.outcome==='success'?Math.min(h*.85,outcomeTime*outcomeTime*h*.21):0;
 const count=phase==='question'?flight.questions[flight.index].options.length:phase==='feedback'?flight.answers.at(-1).options.length:3;
 const maxPlane=(13+(half-13)*Math.pow(depth,1.8))*2/count*runway.gateWidth/232;
 plane(x,py,Math.max(.18,Math.min(maxPlane*.9,scale*(.5+depth*.65))),lift)
}
function frame(now){
 const dt=Math.min(.08,(now-lastTime)/1000);lastTime=now;
 if(!paused){
  const input=direction();
  if(phase==='question'){
   motion=nextGate(motion,{...input,dt,speed:flight.speed,count:flight.questions[flight.index].options.length});
   const pct=Math.round(Math.max(0,(motion.depth-motion.gate)/(motion.depth-runway.spawn))*100);
   $('timer').textContent='距離 '+pct+'%';$('timeFill').style.width=pct+'%';
   const active=gateSelection(motion.x,flight.questions[flight.index].options.length);
   [...$('answers').children].forEach((el,i)=>el.classList.toggle('aimed',i===active));
   if(motion.crossed)answer(motion.choice);
  } else if(phase==='feedback'){
   feedbackTime+=dt;motion=nextGate(motion,{...input,dt,speed:flight.speed,count:flight.answers.at(-1).options.length});
   if(feedbackTime>=2.2){if(flight.outcome)endAnimation();else drawQuestion()}
  } else if(phase==='takeoff'){outcomeTime+=dt;if(outcomeTime>=2.2)review()}
  const target=phase==='intro'?45:phase==='result'||(phase==='takeoff'&&flight.outcome!=='success')?0:flight?.speed||45;
  visualSpeed+=(target-visualSpeed)*Math.min(1,dt*3);
  if(!reduced)roadOffset=(roadOffset+dt*visualSpeed/340)%1;
 }
 draw();requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
