const nickname=value=>typeof value==='string'?[...value.replace(/\p{C}/gu,'').trim()].slice(0,12).join('')||'旅人':'旅人';
export function presenceRosterState(selfName,peers,result){
 if(!result||result.offline)return {kind:result?.offline?'offline':'connecting',players:[]};
 const seen=new Set(),others=[];
 for(const peer of peers??[]){
  if(typeof peer?.id!=='string'||seen.has(peer.id))continue;
  seen.add(peer.id);others.push({name:nickname(peer.name),self:false});
  if(others.length===24)break;
 }
 others.sort((a,b)=>a.name.localeCompare(b.name,'zh-Hant'));
 return {kind:'online',players:[{name:nickname(selfName),self:true},...others],capped:others.length===24};
}
export const presenceBadgeText=roster=>{
 if(roster.kind!=='online')return roster.kind==='offline'?'連線重試中':'連線中…';
 const exact=Number.isSafeInteger(roster.total);
 return '線上 '+(exact?roster.total:roster.players.length)+(!exact&&roster.capped?'+':'')+' 人';
};

export function createPresenceRoster(doc){
 const el=(tag,cls,copy)=>{const n=doc.createElement(tag);n.className=cls;if(copy)n.textContent=copy;return n;};
 const root=el('div','presence-roster'),status=el('p','presence-roster-status'),list=el('ul','presence-roster-list');
 status.setAttribute('role','status');list.setAttribute('aria-label','同場景線上玩家');
 root.append(status,list);
 let last='';
 return {root,update(data){
  const key=JSON.stringify(data);if(key===last)return;last=key;
  const connected=data.kind==='online';
  list.setAttribute('aria-label',data.scope==='world'?'全區線上玩家':'同場景線上玩家');
  status.textContent=connected?(data.scope==='world'?(data.players.length===0?'目前沒有玩家在線上':presenceBadgeText(data)+' · 全區'):(data.players.length===1?'目前只有你在線上':presenceBadgeText(data)+' · 同一場景')):
   data.kind==='offline'?'連線暫時中斷，正在重試':'正在確認誰在線上…';
  list.hidden=!connected||!data.players.length;
  list.replaceChildren(...(connected?data.players.map(person=>{
   const row=el('li','presence-roster-player');
   const dot=el('span','presence-player-dot');dot.setAttribute('aria-hidden','true');
   const player=el('div','presence-player-info');
   player.append(el('span','presence-player-name',person.name));
   if(person.location)player.append(el('small','presence-player-location',person.location));
   row.append(dot,player);
   if(person.self)row.append(el('small','presence-player-self','你'));
   return row;
  }):[]));
 }};
}

export function worldRosterState(data,locationFor){
 if(!data||data.offline)return {kind:data?.offline?'offline':'connecting',scope:'world',players:[]};
 const rows=Array.isArray(data.players)?data.players.filter(p=>p&&typeof p.name==='string'&&typeof p.room==='string').slice(0,48):[];
 const total=Number.isSafeInteger(data.total)&&data.total>=rows.length?data.total:undefined;
 return {kind:'online',scope:'world',total,capped:data.more===true,players:rows.map(({name,room,self})=>({
  name:nickname(name),location:locationFor(room),self:self===true,
 })).sort((a,b)=>Number(b.self)-Number(a.self)||a.location.localeCompare(b.location,'zh-Hant')||a.name.localeCompare(b.name,'zh-Hant'))};
}

export function createPresencePopover(doc,{anchor,getLocal,getWorldState,viewport=()=>doc.defaultView}){
 const el=(tag,cls,copy)=>{const n=doc.createElement(tag);n.className=cls;if(copy)n.textContent=copy;return n;};
 const root=el('section','presence-popover'),bar=el('div','presence-popover-bar'),title=el('h2','presence-popover-title','線上玩家');
 root.id='onlinePlayersPopover';root.setAttribute('role','dialog');root.setAttribute('aria-labelledby','onlinePlayersTitle');
 title.id='onlinePlayersTitle';
 const native=typeof root.showPopover==='function';
 if(native)root.setAttribute('popover','auto');else root.hidden=true;
 const dismiss=el('button','presence-popover-dismiss','×');dismiss.type='button';dismiss.setAttribute('aria-label','關閉線上玩家名單');
 bar.append(title,dismiss);
 const tabs=el('div','presence-scope-tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','查看範圍');
 const buttons={scene:el('button','presence-scope','同場景'),world:el('button','presence-scope','全區')};
 const roster=createPresenceRoster(doc);
 tabs.append(buttons.world,buttons.scene);root.append(bar,tabs,roster.root);doc.body.append(root);
 let open=false,scope='world';
 function update(){if(open)roster.update(scope==='scene'?getLocal():getWorldState());}
 function select(key){
  scope=key;
  for(const [other,b] of Object.entries(buttons))b.setAttribute('aria-pressed',String(key===other));
  update();
 }
 function align(){
  if(!open)return;
  const a=anchor.getBoundingClientRect(),w=viewport();
  const compact=Math.min(320,w.innerWidth-16);
  root.style.left=Math.max(8,Math.min(a.left,w.innerWidth-compact-8))+'px';
  root.style.top=Math.max(8,a.bottom+7)+'px';
  root.style.maxHeight=Math.max(120,w.innerHeight-a.bottom-16)+'px';
 }
 function clear(){
  open=false;anchor.setAttribute('aria-expanded','false');
 }
 function close(focus=false){
  if(!open)return;
  clear();
  if(native){if(root.matches(':popover-open'))root.hidePopover();}
  else root.hidden=true;
  if(focus)anchor.focus({preventScroll:true});
 }
 function show(){
  if(open){close(true);return;}
  open=true;select('world');anchor.setAttribute('aria-expanded','true');align();
  if(native)root.showPopover({source:anchor});else root.hidden=false;
  buttons.world.focus({preventScroll:true});
 }
 for(const [key,b] of Object.entries(buttons)){b.type='button';b.addEventListener('click',()=>select(key));}
 dismiss.addEventListener('click',()=>close(true));
 root.addEventListener('toggle',()=>{if(native&&!root.matches(':popover-open')&&open)clear();});
 root.addEventListener('keydown',e=>{if(e.key==='Escape'&&open){e.preventDefault();e.stopPropagation();close(true);}});
 doc.addEventListener('pointerdown',e=>{if(!native&&open&&!root.contains(e.target)&&e.target!==anchor)close();});
 viewport()?.addEventListener('resize',align);
 return {show,close,update,isOpen:()=>open};
}
