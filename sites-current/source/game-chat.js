export const chatGap=10;
export function chatPlacement({height,infoBottom,stickTop,footerTop,visibleBottom=height}){
 const end=Math.max(0,Math.min(height-16,visibleBottom-12,stickTop?stickTop-chatGap:Infinity,footerTop?footerTop-chatGap:Infinity));
 const expandedTop=Math.max(0,Math.ceil(infoBottom+chatGap));
 // On short screens preserve the board and controls, even if the preview
 // has to shrink. When the software keyboard opens, use the visible frame.
 const collapsedTop=Math.max(expandedTop,Math.min(Math.round(height/2),end-75));
 return {end,expandedTop,collapsedTop};
}

export function lockChatBackground(viewport,root,veil){
 const changed=[];
 for(const element of viewport.children){
  if(element===root||element===veil||element.inert)continue;
  element.inert=true;changed.push(element);
 }
 return ()=>{for(const element of changed)element.inert=false;};
}

export function createGameChat(doc,{root,board,joystick,footer,history,send,clearInput=()=>{},onExpand=()=>{},win=doc.defaultView}){
 const el=(tag,className,text)=>{const node=doc.createElement(tag);if(className)node.className=className;if(text)node.textContent=text;return node;};
 const button=(label,className)=>{const b=el('button',className,label);b.type='button';return b;};
 const toggle=button('','game-chat-toggle');
 const icon=doc.createElementNS('http://www.w3.org/2000/svg','svg');
 icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('aria-hidden','true');
 const bubble=doc.createElementNS(icon.namespaceURI,'path');
 bubble.setAttribute('d','M5 4h14a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H10l-5 3v-3a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z');icon.append(bubble);
 const title=el('strong','','聊天室'),cue=el('span','game-chat-cue','−');cue.setAttribute('aria-hidden','true');
 toggle.append(icon,title,cue);toggle.setAttribute('aria-label','收合聊天室');toggle.setAttribute('aria-controls','gameChatControls');toggle.setAttribute('aria-expanded','true');
 const preview=button('','game-chat-preview');
 preview.setAttribute('aria-label','展開聊天室');preview.setAttribute('aria-controls','gameChatControls');preview.setAttribute('aria-expanded','false');
 const tabs=el('div','game-chat-tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','聊天頻道');
 const world=button('全區'),scene=button('同區');tabs.append(world,scene);
 const log=el('ol','game-chat-log');log.setAttribute('aria-label','聊天訊息');log.tabIndex=-1;
 const controls=el('form','game-chat-form');controls.id='gameChatControls';
 const input=el('input');input.type='text';input.autocomplete='off';input.maxLength=360;input.enterKeyHint='send';input.placeholder='輸入訊息…';input.setAttribute('aria-label','輸入聊天訊息');
 const submit=button('送出');submit.type='submit';
 const feedback=el('p','game-chat-note');feedback.setAttribute('role','status');
 controls.append(input,submit);root.replaceChildren(toggle,tabs,log,controls,feedback,preview);
 let enabled=false,room=null,open=false,scope='world',messages=[],epoch=0,timer=null,flight=null,dirty=false,sending=false,lastPaint='',composing=false;
 const viewport=root.parentElement;
 const veil=el('div','game-chat-veil');
 veil.setAttribute('aria-hidden','true');veil.hidden=true;
 root.before(veil);
 let unlockBackground=null;
 const note=value=>{if(feedback.textContent!==value)feedback.textContent=value;};
 const canFetch=()=>enabled&&!doc.hidden&&(scope==='world'||!!room);
 function measure(){
  if(root.hidden)return;
  const frame=viewport.getBoundingClientRect();
  if(!frame.height)return;
  const top=node=>{const r=node?.getBoundingClientRect();return r?.height?r.top-frame.top:0;};
  const boardBox=board?.getBoundingClientRect(),vis=win.visualViewport;
  const height=frame.height,infoBottom=boardBox?.height?boardBox.bottom-frame.top:0;
  const point=chatPlacement({height,infoBottom,stickTop:top(joystick),footerTop:top(footer),visibleBottom:vis?vis.offsetTop+vis.height-frame.top:height});
  root.style.setProperty('--chat-bottom',Math.max(0,height-point.end)+'px');
  root.style.setProperty('--chat-top',(open?point.expandedTop:point.collapsedTop)+'px');
  root.dataset.tight=String(point.end-point.expandedTop<196);
 }
 function paint(resetScroll=false){
  const visible=open?messages:messages.slice(-4);
  const fingerprint=JSON.stringify([open,scope,room,visible]);
  if(fingerprint===lastPaint&&!resetScroll)return;
  lastPaint=fingerprint;
  if(!open){
   const lines=visible.map(m=>{
    const line=el('span','game-chat-preview-line'+(m.own?' game-chat-own':''));
    line.append(el('b','',m.name+'：'),el('span','',m.text));return line;
   });
   if(!lines.length)lines.push(el('span','game-chat-empty','還沒有訊息'));
   preview.replaceChildren(...lines);return;
  }
  const bottom=resetScroll||log.scrollHeight-log.scrollTop-log.clientHeight<36;
  const oldTop=log.scrollTop;
  log.replaceChildren();
  if(!visible.length)log.append(el('li','game-chat-empty','還沒有訊息'));
  for(const m of visible){
   const li=el('li',m.own?'game-chat-own':'');
   li.append(el('b','',m.name+'：'),el('span','',m.text));log.append(li);
  }
  log.scrollTop=bottom?log.scrollHeight:oldTop;
 }
 function updateControls(){
  const blocked=!canFetch();
  scene.setAttribute('aria-pressed',String(scope==='scene'));
  world.setAttribute('aria-pressed',String(scope==='world'));
  scene.disabled=world.disabled=sending;
  input.disabled=blocked;
  submit.disabled=blocked||sending;
 }
 function arm(wait=0){
  if(timer!==null)win.clearTimeout(timer);
  timer=null;
  if(!canFetch())return;
  timer=win.setTimeout(()=>{timer=null;refresh();},wait);
 }
 function refresh(){
  if(!canFetch())return;
  if(flight){dirty=true;return;}
  const entered=epoch,channel=scope,currentRoom=room;
  let interval=open?1800:4200;
  flight=Promise.resolve().then(()=>history(channel,currentRoom)).then(result=>{
   if(entered!==epoch||!enabled)return;
   messages=Array.isArray(result?.messages)?result.messages:[];
   if(feedback.textContent==='正在連線到聊天室…'||feedback.textContent==='暫時收不到訊息，會自動重試')note('');
   paint();
  }).catch(error=>{
   if(entered!==epoch||!enabled)return;
   if(error.code==='chat_scene_pending'){note('正在連線到聊天室…');interval=1000;}
   else{note('暫時收不到訊息，會自動重試');interval=5000;}
  }).finally(()=>{
   flight=null;const now=dirty||entered!==epoch;dirty=false;
   arm(now?0:interval);
  });
 }
 function setOpen(value,{restore=false}={}){
  if(open===value)return;
  open=value;
  if(open){
   clearInput();onExpand();veil.hidden=false;
   unlockBackground=lockChatBackground(viewport,root,veil);
   root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');log.tabIndex=0;
  }else{
   veil.hidden=true;unlockBackground?.();unlockBackground=null;
   root.removeAttribute('role');root.removeAttribute('aria-modal');log.tabIndex=-1;
  }
  root.dataset.expanded=String(open);
  preview.hidden=open;
  toggle.hidden=tabs.hidden=log.hidden=controls.hidden=feedback.hidden=!open;
  if(open||restore){input.blur();(open?toggle:preview).focus({preventScroll:true});}
  paint(true);measure();arm(0);
 }
 function setContext(next,nextRoom){
  if(enabled===next&&room===nextRoom)return;
  const roomChanged=nextRoom!==room;
  enabled=next;room=nextRoom;epoch++;
  root.hidden=!enabled;
  if(!enabled&&open){input.blur();setOpen(false);}
  if(roomChanged&&scope==='scene'){messages=[];input.value='';note('');}
  updateControls();paint();measure();arm(0);
 }
 function choose(value){
  if(scope===value||sending)return;
  scope=value;epoch++;messages=[];input.value='';note('');
  updateControls();paint(true);arm(0);
 }
 toggle.addEventListener('click',()=>setOpen(false,{restore:true}));
 preview.addEventListener('click',()=>setOpen(true));
 veil.addEventListener('click',event=>{event.stopPropagation();setOpen(false,{restore:true});});
 scene.addEventListener('click',()=>choose('scene'));
 world.addEventListener('click',()=>choose('world'));
 input.addEventListener('focus',clearInput);
 input.addEventListener('compositionstart',()=>{composing=true;});
 input.addEventListener('compositionend',()=>{composing=false;});
 input.addEventListener('keydown',event=>{if(event.key==='Enter'&&(composing||event.isComposing||event.keyCode===229))event.stopPropagation();});
 root.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&open){event.preventDefault();setOpen(false,{restore:true});}
  if(event.key==='Tab'&&open){
   const targets=[toggle,world,scene,log,input,submit].filter(e=>!e.disabled);
   const first=targets[0],last=targets.at(-1);
   if(event.shiftKey&&doc.activeElement===first){event.preventDefault();last.focus();}
   else if(!event.shiftKey&&doc.activeElement===last){event.preventDefault();first.focus();}
  }
  event.stopPropagation();
 });
 controls.addEventListener('submit',async event=>{
  event.preventDefault();
  if(sending||!canFetch()||composing)return;
  const value=input.value.trim();
  if(!value){input.focus();return;}
  if([...value].length>180){note('一則訊息最多 180 字');return;}
  const entered=epoch,channel=scope,currentRoom=room;
  sending=true;input.readOnly=true;note('');updateControls();
  try{
   const result=await send(channel,currentRoom,value);
   if(entered!==epoch||!enabled)return;
   input.value='';
   const m=result?.message;
   if(m&&!messages.some(item=>item.id===m.id)){messages=[...messages,m].sort((a,b)=>a.id-b.id).slice(-40);paint(true);}
   arm(0);
  }catch(error){
   if(entered===epoch&&enabled)note(error.code==='chat_rate_limit'?'發太快了，等一下再送':error.code==='chat_scene_pending'?'還在切換場景，等一下再送':error.code==='invalid_chat_message'?'請輸入 180 字以內的單行文字':'沒有送出，請再試一次');
  }finally{sending=false;input.readOnly=false;updateControls();}
 });
 root.dataset.expanded='false';
 toggle.hidden=tabs.hidden=log.hidden=controls.hidden=feedback.hidden=true;
 doc.addEventListener('visibilitychange',()=>{updateControls();arm(0);});
 const observer=win.ResizeObserver?new win.ResizeObserver(measure):null;
 for(const target of [viewport,board,joystick,footer])if(target)observer?.observe(target);
 win.addEventListener('resize',measure);win.visualViewport?.addEventListener('resize',measure);win.visualViewport?.addEventListener('scroll',measure);
 return {setContext,measure,expanded:()=>open};
}
