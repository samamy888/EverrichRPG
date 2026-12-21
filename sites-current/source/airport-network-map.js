import {headquartersId,headquartersAddress,headquartersStreetView} from './headquarters.js';
import {liveAirportRegistry} from './airports/registry.js';
import {everrichAirportSource} from './airports/taiwan-airports.js';

const headquarters=Object.freeze({
 id:headquartersId,label:'昇恆昌總部',address:headquartersAddress,x:190,y:32,tx:234,ty:69,
 streetView:headquartersStreetView,
});
const NS='http://www.w3.org/2000/svg';
export const gameAirports=Object.freeze(Object.fromEntries(liveAirportRegistry.values().filter(a=>a.kind!=='landmark').map(a=>[a.id,a])));
export function airportMapSelection(id,current,registry=liveAirportRegistry){return registry.resolve(id,current);}
export function renderAirportNetwork(doc,{current='tpe',onSelect,registry=liveAirportRegistry,taxi=null,quickTravel=null}={}){
 const travel=taxi??quickTravel;
 const el=(tag,cls,copy)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(copy!==undefined)n.textContent=copy;return n;};
 const shell=el('div','airport-map airport-network'+(travel?' taxi-network':'')),canvas=el('div','network-chart');
 const svgEl=(name,attrs,content)=>{
  const e=doc.createElementNS(NS,name);
  for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);
  if(content)e.textContent=content;
  return e;
 };
 const destination=area=>travel?.choices.find(d=>d.area===area);
 const chooseTaxi=area=>{const target=destination(area);if(target)travel.onDestination(target);};
 const svg=svgEl('svg',{viewBox:'0 0 270 270','aria-hidden':'true',preserveAspectRatio:'none'});
 const island='M185 15 L193 22 200 27 192 44 181 55 178 71 170 89 166 109 155 124 148 145 133 170 126 191 115 207 111 230 103 221 98 203 85 195 79 187 74 171 67 159 70 140 79 119 87 104 100 89 111 76 127 61 136 45 153 33 164 23 177 22Z';
 for(const y of [37,76,114,152,191,229])svg.append(svgEl('path',{d:'M0 '+y+'H270',class:'network-grid'}));
 for(const x of [28,81,135,188,241])svg.append(svgEl('path',{d:'M'+x+' 0V270',class:'network-grid'}));
 svg.append(svgEl('path',{d:island,class:'network-island'}));
 svg.append(svgEl('path',{d:'M167 36Q163 63 145 86T124 133Q121 155 105 183L101 209',class:'network-landline'}));
 for(const [x,y,r] of [[52,143,5],[58,149,3],[53,160,3],[45,182,3],[23,99,5],[54,37,3],[49,49,3],[148,184,3],[148,222,4]])svg.append(svgEl('circle',{cx:x,cy:y,r,class:'network-islet'}));
 const north=travel?251:18;
 svg.append(svgEl('text',{x:north-5,y:24,class:'network-compass'},'北'));
 svg.append(svgEl('path',{d:`M${north} 30l-4 8m4-8l5 8m-5-8v23`,class:'network-needle'}));
 svg.append(svgEl('text',{x:13,y:241,class:'network-ocean'},'台灣海峽'));
 const airports=registry.values().filter(a=>a.kind!=='landmark'),available=airports.filter(a=>a.status==='playable').length;
 const panel=el('div','network-panel');
 const count=el('p','network-kicker',quickTravel?'可傳送的據點':taxi?'可搭車的目的地':available+' 座可探索 · '+(airports.length-available)+' 座未開發');
 const heading=el('h3','network-focus',registry.airport(current)?.label??(taxi?'從地圖選目的地':'選擇機場'));
 const status=el('p','network-status',registry.airport(current)?.status==='playable'?'目前所在':taxi?'已在計程車旁':'機場航點');
 const desc=el('p','network-detail','點地圖標記或下方名稱查看。');
 const live=el('div','network-detail-box');live.setAttribute('aria-live','polite');live.append(heading,status,desc);
 const hqAvailable=registry.airport(headquartersId)?.status==='playable';
 const exterior=el('div','network-hq-exterior'); exterior.hidden=true;
 const sketch=svgEl('svg',{viewBox:'0 0 260 94',role:'img','aria-label':'總部外觀示意：灰色石材、圓弧玻璃轉角、前方樹木和寬階梯'});
 sketch.append(svgEl('rect',{width:260,height:94,fill:'#afd1df'}),
  svgEl('path',{d:'M27 72V5H144Q172 5 188 13V72Z',fill:'#777d83',stroke:'#535f67'}),
  svgEl('path',{d:'M119 10H151Q175 10 187 17V28Q174 22 153 22H119ZM119 30H151Q175 30 187 37V48Q174 42 153 42H119ZM119 50H151Q175 50 187 57V66Q174 61 153 61H119Z',fill:'#4c7896',stroke:'#334958'}),
  svgEl('path',{d:'M120 15H152Q174 15 186 22M120 35H152Q174 35 186 42M120 55H152Q174 55 186 62M143 10V62M164 12V64',fill:'none',stroke:'#91b8cb','stroke-width':'.8'}),
  svgEl('path',{d:'M144 66H181L199 72H141Z',fill:'#6a747b'}),
  svgEl('path',{d:'M146 72H196L225 84H129Z',fill:'#aeb9bf'}),
  svgEl('path',{d:'M140 76H206M135 80H215M129 84H225',stroke:'#657981',fill:'none'}),
  svgEl('path',{d:'M0 85H260V94H0Z',fill:'#546c78'}));
 for(const x of [35,53,71,89])for(const y of [14,30,46])sketch.append(svgEl('rect',{x,y,width:10,height:10,fill:'#91b3c3',stroke:'#485761'}));
 for(const [x,y,r] of [[20,61,13],[57,65,13],[102,58,16],[222,57,16],[246,62,12]]){
  sketch.append(svgEl('path',{d:'M'+x+' '+y+'V83',stroke:'#55624a','stroke-width':3}),
   svgEl('circle',{cx:x,cy:y,r,fill:'#46775e'}),svgEl('circle',{cx:x-3,cy:y-3,r:r*.7,fill:'#60946d'}));
 }
 const streetView=el('a','network-hq-link','看 Google 街景');
 streetView.href=headquarters.streetView;streetView.target='_blank';streetView.rel='noopener noreferrer';
 exterior.append(sketch,el('span','network-hq-label','外觀示意'),streetView);
 const enterHQ=el('button','network-hq-enter','查看總部樓層');
 enterHQ.type='button';
 if(!taxi&&hqAvailable&&current===headquartersId){
  enterHQ.addEventListener('click',()=>onSelect?.({kind:'headquarters-map',id:headquartersId}));
  exterior.append(enterHQ);
 }
 live.append(exterior);
 const directory=el('div','network-directory');
 directory.setAttribute('aria-label','機場與據點清單');
 const groups=new Map(['本島','離島','市區據點'].map(region=>{
  const section=el('section','network-group'),list=el('ul','network-list');
  section.append(el('h4','network-region',region),list);directory.append(section);
  return [region,list];
 }));
 const select=a=>{
  exterior.hidden=true;
  if(travel&&destination(a.id)){chooseTaxi(a.id);return;}
  if(taxi&&a.id===current)return;
  const choice=airportMapSelection(a.id,current,registry);
  if(choice.kind==='terminal-map'){onSelect?.(choice);return;}
  if(choice.kind==='enter-airport'){heading.textContent=a.label;status.textContent='可探索';desc.textContent=a.code+' · 目前無法從這裡傳送。';return;}
  heading.textContent=a.label;status.textContent='未開發';
  desc.textContent=a.code+' · 尚無遊戲場景，不能前往。';
 };
 const pinName=a=>a.label+' '+a.code+(a.status==='playable'?(a.id===current?(taxi?'，目前所在':'，開啟航廈地圖'):(quickTravel&&destination(a.id)?'，傳送至公共入口':taxi?'，選為計程車目的地':'，查看機場資訊')):'，未開發');
 canvas.append(svg);
 if(travel){
  const card=el('div','taxi-island-card');card.setAttribute('aria-label','島嶼目的地');
  const art=svgEl('svg',{viewBox:'0 0 116 32','aria-hidden':'true'});
  art.append(svgEl('path',{d:'M9 24Q16 11 32 16Q52 0 66 14Q76 10 88 17L104 24Q92 30 52 29Q21 29 9 24Z',class:'taxi-island-shore'}),
   svgEl('path',{d:'M17 23Q31 13 36 19Q50 4 67 17Q79 10 93 22Q63 25 17 23Z',class:'taxi-island-green'}),
   svgEl('path',{d:'M7 30h22m48 0h26',class:'taxi-island-wave'}));
  const home=el('button','taxi-island-choice','初始之島');home.type='button';home.disabled=!destination('starter-island');
  home.setAttribute('data-taxi-island','home');home.title=home.disabled?'目前不可前往':travel.homeName;home.addEventListener('click',()=>chooseTaxi('starter-island'));
  card.append(art,home);
  if(travel.onIslands){const friends=el('button','taxi-island-choice','好友／公開島嶼');friends.type='button';friends.setAttribute('data-taxi-island','friends');friends.addEventListener('click',travel.onIslands);card.append(friends);}
  canvas.append(card);
 }
 for(const a of airports){
  const isCurrent=a.id===current,playable=a.status==='playable',tx=travel&&a.id==='tpe'?132:(a.tx??a.x+20),ty=a.ty??a.y;
  svg.append(svgEl('path',{d:'M'+a.x+' '+a.y+'L'+tx+' '+ty,class:'network-leader'+(playable?' network-leader-open':'')}));
  svg.append(svgEl('circle',{cx:a.x,cy:a.y,r:isCurrent?4.2:3.1,class:'network-dot'+(playable?' is-playable':'')+(isCurrent?' is-current':'')}));
  const pin=el('button','network-pin network-pin-'+a.id+(isCurrent?' network-current':'')+(playable?' network-playable':' network-locked'),a.code);
  pin.type='button';pin.style.left=(tx/2.7).toFixed(3)+'%';pin.style.top=(ty/2.7).toFixed(3)+'%';
  pin.setAttribute('data-airport',a.id);pin.setAttribute('aria-label',pinName(a));pin.title=pinName(a);if(taxi&&isCurrent)pin.disabled=true;
  pin.addEventListener('click',()=>select(a));canvas.append(pin);
  const row=el('li','network-entry'),choose=el('button','network-entry-button'+(playable?' network-entry-open':''));
  choose.type='button';if(taxi&&isCurrent)choose.disabled=true;choose.setAttribute('aria-label',pinName(a));choose.setAttribute('data-airport-row',a.id);
  const code=el('small','network-entry-code',a.code);
  const caption=el('span','network-entry-state',playable?(isCurrent?'目前所在':'可探索'):'未開發');
  choose.append(el('strong','network-entry-name',a.label),code,caption);
  choose.addEventListener('click',()=>select(a));row.append(choose);groups.get(a.group??'本島')?.append(row);
 }
 const {id,label,address,x,y,tx,ty}=headquarters;
 const hqStatus=current===id?'目前所在':hqAvailable?'可探索':'未開發';
 const selectHQ=()=>{if(travel&&destination(id)){chooseTaxi(id);return;}if(taxi&&current===id)return;heading.textContent=label;status.textContent=hqStatus;desc.textContent=address+(hqAvailable?' · 1F–7F ＋ 屋頂庭院。':' · 目前不能前往');exterior.hidden=false;};
 const hqName=label+'，市區據點，'+(destination(id)?quickTravel?'傳送至公共入口':'選為計程車目的地':hqStatus);
 svg.append(svgEl('path',{d:'M'+x+' '+y+'L'+tx+' '+ty,class:'network-leader network-hq-leader'}),
  svgEl('rect',{x:x-2.8,y:y-2.8,width:5.6,height:5.6,rx:1,class:'network-hq-dot'}));
 const hqPin=el('button','network-pin network-hq-pin','總部');
 hqPin.type='button';if(taxi&&current===id)hqPin.disabled=true;hqPin.style.left=(tx/2.7).toFixed(3)+'%';hqPin.style.top=(ty/2.7).toFixed(3)+'%';
 hqPin.setAttribute('data-landmark',id);hqPin.setAttribute('aria-label',hqName);hqPin.title=hqName;
 hqPin.addEventListener('click',selectHQ);canvas.append(hqPin);
 const hqRow=el('li','network-entry network-hq-row'),hqChoose=el('button','network-entry-button network-hq-entry');
 hqChoose.type='button';if(taxi&&current===id)hqChoose.disabled=true;hqChoose.setAttribute('data-landmark-row',id);hqChoose.setAttribute('aria-label',hqName);
 hqChoose.append(el('strong','network-entry-name',label),el('small','network-entry-code','臺北・內湖'),el('span','network-entry-state',hqStatus));
 hqChoose.addEventListener('click',selectHQ);hqRow.append(hqChoose);groups.get('市區據點').append(hqRow);
 const caption=el('p','network-caption','遊戲狀態 · 非實際航線｜');
 const source=el('a',null,'昇恆昌集團據點');source.href=everrichAirportSource;source.target='_blank';source.rel='noopener noreferrer';
 caption.append(source);panel.append(count,live,directory,caption);
 shell.append(canvas,panel);
 return shell;
}
