const lessons=Object.freeze({
 move:{title:'移動',desktop:'拖曳亮起的搖桿，或按 W、A、S、D',mobile:'拖曳亮起的搖桿',
  explain:['按 W、A、S、D 或方向鍵，就能往不同方向移動。','左下搖桿用來移動角色。拖向哪裡，就往哪裡走；放開就停。']},
 perspective:{title:'第一人稱視角',desktop:'點亮起的按鈕，或按 P',mobile:'點一下亮起的按鈕',
  explain:['現在看到的是角色眼前的畫面。先試著轉頭看看站牌和接駁車，再切回第三人稱。','現在看到的是角色眼前的畫面。先拖右側搖桿看看站牌和接駁車，再切回第三人稱。']},
 third:{title:'第三人稱視角',desktop:'點亮起的按鈕，或按 P',mobile:'點一下亮起的按鈕',
  explain:['切回來就看得到自己的角色。剛才練的是轉頭，這一步則是切換視角。','切回來就看得到自己的角色。剛才練的是轉頭，這一步則是切換視角。']},
 accept:{title:'接任務',desktop:'點亮起的「接下任務」',mobile:'點一下「接下任務」',
  explain:['「！」代表有任務可以接。現在沿路走到有「？」的接駁車旁，找司機回報。','「！」代表有任務可以接。現在沿路走到有「？」的接駁車旁，找司機回報。']},
 turnin:{title:'回報任務',desktop:'點亮起的「回報任務」',mobile:'點一下「回報任務」',
  explain:['「？」代表可以回報。任務已完成，接著選你想去的機場。','「？」代表可以回報。任務已完成，接著選你想去的機場。']},
 camera:{title:'轉動鏡頭',desktop:'拖曳亮起的搖桿，或按 J、L、I、K',mobile:'拖曳亮起的搖桿',
  explain:['J／L 左右轉，I／K 抬頭或低頭。按 R 可回到預設方向。','拖右側搖桿就能左右轉頭或上下看，不會讓角色移動。']},
 bag:{title:'背包',desktop:'點亮起的按鈕',mobile:'點一下亮起的按鈕',
  explain:['選單裡的「背包」可以查看穿搭、旅費和物品，點物品就能看細節。','從右上選單點進「背包」，可以查看穿搭、旅費和物品。點物品看細節。']},
});
const keys=Object.freeze({move:['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright'],perspective:['p'],third:['p'],camera:['j','l','i','k'],bag:[]});
export function coachKeyAllowed(id,phase,touch,key){
 return phase==='target'&&!touch&&Boolean(keys[id]?.includes(key.toLowerCase()));
}
export function spotlightRect(b,w,h,pad=6){
 const x=Math.max(0,Math.min(w,b.left-pad)),y=Math.max(0,Math.min(h,b.top-pad));
 const r=Math.max(x,Math.min(w,b.right+pad)),t=Math.max(y,Math.min(h,b.bottom+pad));
 return {x,y,w:r-x,h:t-y,right:r,bottom:t};
}
export function starterCoachCopy(id,touch){const s=lessons[id];return s&&{title:s.title,prompt:touch?s.mobile:s.desktop,explain:s.explain[+Boolean(touch)]};}

export function createStarterCoach(doc,{dialog,getTarget,onContinue}){
 const win=doc.defaultView;
 const make=(tag,cls)=>{const e=doc.createElement(tag);e.className=cls;return e;};
 const layer=make('div','island-coach');layer.hidden=true;
 const shade=Array.from({length:4},()=>make('div','island-coach-shade'));
 const backdrop=make('div','island-coach-backdrop');backdrop.hidden=true;backdrop.setAttribute('aria-hidden','true');
 const border=make('div','island-coach-border');
 const prompt=make('div','island-coach-prompt');prompt.setAttribute('role','status');
 const info=make('section','island-coach-info');info.setAttribute('aria-labelledby','islandCoachTitle');
 const counter=make('p','island-coach-counter'),title=make('h3','island-coach-title'),body=make('p','island-coach-body');
 title.id='islandCoachTitle';
 const next=make('button','island-coach-next');next.type='button';next.textContent='繼續';
 info.append(counter,title,body,next);layer.append(...shade,border,prompt,backdrop,info);doc.body.append(layer);
 let opts=null, phase='off', frame=0, last='',target=null,focusTarget=null,focusAdded=false;
 const setBox=(e,x,y,w,h)=>{e.style.left=x+'px';e.style.top=y+'px';e.style.width=w+'px';e.style.height=h+'px';};
 const targetNow=()=>phase==='target'?getTarget(opts.id):null;
 const unfocus=()=>{if(focusAdded)focusTarget?.removeAttribute('tabindex');focusAdded=false;focusTarget=null;};
 const keepFocus=e=>{
  if(focusTarget===e)return;
  unfocus();focusTarget=e;
  if(e){if(!e.matches('button,input,a[href],[tabindex]')){e.tabIndex=-1;focusAdded=true;}e.focus({preventScroll:true});}
 };
 const paint=()=>{
  if(phase==='off')return;
  const root=dialog.open?dialog:doc.body;
  if(layer.parentNode!==root){root.append(layer);last='';}
  layer.dataset.phase=phase;
  const w=doc.documentElement.clientWidth,h=doc.documentElement.clientHeight;
  target=targetNow();
  keepFocus(phase==='explain'?next:target);
  const b=target?.getBoundingClientRect();
  const r=b?.width&&b.height?spotlightRect(b,w,h):{x:0,y:0,w:0,h:0,right:0,bottom:0};
  const copy=starterCoachCopy(opts.id,opts.touch);
  const p=r.h?(opts.id==='bag'&&dialog.open?(opts.touch?'點亮起的背包':'點亮起的「背包」'):copy.prompt):'';
  if(prompt.textContent!==p)prompt.textContent=p;
  const sig=[w,h,r.x,r.y,r.w,r.h,p,phase].join('|');
  if(sig===last)return;last=sig;
  if(phase==='explain'){
   border.hidden=true;prompt.hidden=true;info.hidden=false;
   shade.forEach(e=>e.hidden=true);backdrop.hidden=false;
   return;
  }
  info.hidden=true;backdrop.hidden=true;
  [shade[0],shade[1],shade[2],shade[3]].forEach(e=>e.hidden=false);
  setBox(shade[0],0,0,w,r.y);
  setBox(shade[1],0,r.y,r.x,r.h);
  setBox(shade[2],r.right,r.y,w-r.right,r.h);
  setBox(shade[3],0,r.bottom,w,h-r.bottom);
  border.hidden=!r.h;prompt.hidden=!r.h;
  if(r.h){
   setBox(border,r.x,r.y,r.w,r.h);
   const width=Math.min(278,w-24);
   const px=Math.max(12,Math.min(w-width-12,r.x+r.w/2-width/2));
   prompt.style.width=width+'px';prompt.style.left=px+'px';
   const above=r.y>103;
   prompt.style.top=(above?Math.max(10,r.y-prompt.offsetHeight-12):Math.min(h-prompt.offsetHeight-10,r.bottom+12))+'px';
   prompt.style.setProperty('--coach-tip',Math.max(12,Math.min(width-12,r.x+r.w/2-px))+'px');
   prompt.dataset.place=above?'above':'below';
  }
 };
 const loop=()=>{frame=0;if(phase==='off')return;paint();frame=win.requestAnimationFrame(loop);};
 function stop(){
  if(phase==='off')return;
  if(frame)win.cancelAnimationFrame(frame);frame=0;
  phase='off';opts=null;target=null;last='';layer.hidden=true;
  unfocus();doc.body.append(layer);delete doc.body.dataset.islandCoach;
 }
 function sync(input){
  if(!input?.id){stop();return;}
  const same=opts?.id===input.id&&opts.touch===input.touch;
  opts=input;
  if(phase==='off'||!same){phase='target';last='';info.hidden=true;backdrop.hidden=true;prompt.hidden=true;border.hidden=true;}
  doc.body.dataset.islandCoach=input.id;layer.hidden=false;
  // Look up the target after the game or its menu has finished building.
  if(!frame)frame=win.requestAnimationFrame(loop);
 }
 function complete(id){
  if(phase!=='target'||opts?.id!==id)return false;
  const c=starterCoachCopy(id,opts.touch);
  phase='explain';last='';counter.textContent=opts.number+' / '+opts.total+' · 操作教學';
  title.textContent=c.title;body.textContent=c.explain;
  // Replace the control cutout with a full-screen backdrop behind the explanation.
  info.hidden=false;paint();return true;
 }
 next.addEventListener('click',()=>{if(phase!=='explain')return;const id=opts.id;stop();onContinue(id);});
 const cancel=e=>{e.preventDefault();e.stopImmediatePropagation();};
 const inside=(el,e)=>!!el&&e.composedPath().includes(el);
 const protect=e=>{
  if(phase==='off')return;
  if(!inside(phase==='explain'?info:targetNow(),e))cancel(e);
 };
 win.addEventListener('pointerdown',protect,true);
 win.addEventListener('click',protect,true);
 win.addEventListener('contextmenu',e=>{if(phase!=='off')cancel(e);},true);
 win.addEventListener('keydown',e=>{
  if(phase==='off')return;
  const k=e.key.toLowerCase(),el=phase==='explain'?next:targetNow();
  if(k==='tab'){cancel(e);el?.focus({preventScroll:true});return;}
  if(!e.ctrlKey&&!e.altKey&&!e.metaKey&&coachKeyAllowed(opts.id,phase,opts.touch,k))return;
  if((k==='enter'||k===' ')&&inside(el,e)&&el?.matches('button'))return;
  // Keep browser shortcuts available, but block unrelated game keys.
  if(!e.ctrlKey&&!e.metaKey&&!/^f\d{1,2}$/.test(k))cancel(e);
 },true);
 return {sync,stop,complete,active:()=>phase!=='off',explaining:()=>phase==='explain'};
}
