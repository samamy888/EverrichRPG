import {t2WingSpace,t2WingPlanFeatures} from './taoyuan-t2-wing-space.js';
import {drawT2PublicLevel,t2PublicByFloor,t2PublicMapAreas} from './taoyuan-t2-public-map.js';
import {drawT1ArrivalLevel} from "./t1-arrival-map.js";
import {drawT1PublicLevel,t1PublicByFloor} from './taoyuan-t1-public-map.js';
import {tpeSpatialArea,tpePlanGrid} from './taoyuan-spatial-map.js';
import {tpeA12,tpeA13} from './taoyuan-transport.js';
import {t1Curb} from './taoyuan-t1-curb.js';
import {drawT1CurbPlan} from './taoyuan-t1-curb-map.js';
import {t1Arrival,t1Bag,t1Meet} from './taoyuan-journey.js';
import {t1Control} from './tpe-t1-journey.js';
import {tpeCheckpoint} from './taoyuan-journey.js';
import {t2PublicEscalator} from './taoyuan-public-vertical.js';
import {tpePublicDining,tpeNorthDeck,tpeSouthDeck} from './taoyuan-public-upper.js';
import {hallBanks,tpeHallKiosks} from '../tpe-hall-layout.js';
import {curbPlan,curbPlanPosition} from '../curb-layout.js';
import {drawTpeT1Plan} from './taoyuan-t1-plan.js';
import {drawTpeOtherLevel} from './taoyuan-other-levels.js';
import {tpeMapStores} from './taoyuan-store-map.js';
const NS='http://www.w3.org/2000/svg';
const sections=Object.freeze({
 plaza:{px:314,py:429,d:'M172 398H351L377 416L362 443H151L143 421Z',tone:'tpe-plan-curb'},
 [tpeA13]:{plot:[42,316,106,330],d:'M31 281H114L129 299V342H19V299Z',tone:'tpe-plan-mrt'},
 t2hall:{px:265,py:358,d:'M145 282H380L398 300V359L382 389H150L131 370V302Z',tone:'tpe3f-t2hall'},
 [tpeCheckpoint]:{plot:[249,263,341,271],d:'M237 248H350L366 260L352 277H235L220 260Z',tone:'tpe3f-control'},
 atrium:{plot:[242,216,346,234],d:'M244 193H342L361 214V240H228V209Z',tone:'tpe3f-atrium'},
 terminal:{plot:[180,146,334,172],d:'M181 112H326L346 127V178L328 189H165V133Z',tone:'tpe3f-terminal'},
 gateWalk:{d:'M43 492H378L400 513V550L378 571H47L24 552V514Z',tone:'tpe3f-gateWalk'},
 dPier:{d:'M43 42H378L399 58V99L373 114H48L24 98V60Z',tone:'tpe3f-dPier'},
});
export const usesTpe3fPlan=zone=>Object.hasOwn(sections,zone);
const range=(value,min,max)=>Number.isFinite(value)&&Number.isFinite(min)&&Number.isFinite(max)&&max>min?Math.min(1,Math.max(0,(value-min)/(max-min))):.5;
const wingOnPlan=(zone,p)=>{
 const north=zone==='dPier',x0=north?39:275,w=north?122:103;
 return {x:51+(p.x-x0)*318/w,y:(north?66:522)+(p.y-60)*1.17};
};
export function tpe3fPosition(zone,position,bounds){
 if(!usesTpe3fPlan(zone))return null;
 if(t2WingSpace[zone])return wingOnPlan(zone,t2WingSpace[zone].project(position?.x,position?.z));
 const connected=curbPlanPosition(zone,position);if(connected)return connected;
 const {plot,px,py}=sections[zone];
 if(!plot)return {x:px+(range(position?.x,bounds?.minX,bounds?.maxX)-.5)*54,y:py};
 const [x0,y0,x1,y1]=plot;
 return {x:x0+range(position?.x,bounds?.minX,bounds?.maxX)*(x1-x0),y:y0+range(position?.z,bounds?.minZ,bounds?.maxZ)*(y1-y0)};
}
export function drawTpe3fPlan(doc,{current,position,bounds,forestKnown=false}={}){
 const node=(tag,attrs={},words)=>{const n=doc.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(words)n.textContent=words;return n;};
 const svg=node('svg',{viewBox:'0 0 420 596',class:'tpe3f-drawing',role:'img','aria-label':'二航 3F 遊戲平面圖：下車區、報到大廳、出境通關、中庭、免稅街與 C、D 區候機走道'});
 const put=(...args)=>svg.append(node(...args));
 const path=(d,cls)=>put('path',{d,class:cls});
 const rect=(x,y,width,height,cls,rx=5)=>put('rect',{x,y,width,height,rx,class:cls});
 const text=(x,y,copy,cls='tpe3f-small',align='middle')=>put('text',{x,y,class:cls,'text-anchor':align,'dominant-baseline':'central'},copy);
 rect(0,0,420,596,'tpe3f-paper',0);
 tpePlanGrid(svg,node,'tpe-t2-grid',420,596);
 // Continuous corridors sit under the room silhouettes. Unconnected floors
 // stay out of this drawing rather than implying more doors.
 for(const d of ['M301 97V144','M360 152H397V512H368','M293 174V296','M81 307H150','M77 332V420H179']){
  path(d,'tpe3f-path-under');path(d,'tpe3f-path');
 }
 rect(20,curbPlan.roadY,386,22,'tpe3f-road',6);
 path('M37 457H389','tpe3f-stripe');
 for(const [id,{d,tone}] of Object.entries(sections))tpeSpatialArea(put,id,d,tone,current===id);
 // Real features are drawn only where present in the game chunks.
 path('M300 109V129 M291 173V206','tpe-plan-centreline');
 path('M179 177H329','tpe-plan-retail-front');
 path('M247 234H339 M249 232V223 M256 232V223 M263 232V223','tpe-plan-glass');
 path('M144 363H387','tpe-plan-centreline');
 for(const x of [258,278,310,331])rect(x,258,7,14,'tpe-plan-security',1);
 for(const x of [170,192,350,371])rect(x,411,11,17,'tpe-plan-bay',3);
 text(210,19,'二航 3F · 北 D／南 C','tpe3f-band');
 text(103,56,'D 區候機','tpe3f-label');text(103,506,'C 區候機','tpe3f-label');
 for(const zone of ['dPier','gateWalk']){
  const data=t2WingPlanFeatures(zone);
  for(const p of data.paths){const a=wingOnPlan(zone,p.start),b=wingOnPlan(zone,p.end);path('M'+a.x+' '+a.y+'L'+b.x+' '+b.y,p.id==='moving-walkway'?'tpe3f-path':'tpe-plan-centreline');}
  for(const f of data.fixtures){
   const g=wingOnPlan(zone,f);
   if(f.kind==='gate-area'){rect(g.x-13,g.y-7,26,14,'tpe3f-gate',3);text(g.x,g.y,f.label,'tpe3f-gate-text');}
   else if(f.kind==='seats')rect(g.x-4,g.y-2,8,4,'tpe3f-seat',1);
  }
 }
 text(60,129,'往三航北廊');
 text(210,584,'兩翼比例為遊戲示意 · 門牌待逐一確認');
 text(260,133,'免稅街','tpe3f-label');
 for(const {zone,label,mapX,mapY,width} of tpeMapStores){
  const {x,y}=zone==='gateWalk'?{x:311,y:506}:{x:mapX,y:mapY};
  put('rect',{x:x-width/2,y:y-7,width,height:14,rx:3,class:'tpe3f-retail','pointer-events':'none'});
  put('text',{x,y,class:'tpe3f-store-name','text-anchor':'middle','dominant-baseline':'central','pointer-events':'none','data-store-zone':zone},label);
 }
 text(295,218,'挑高中庭','tpe3f-label');
 text(265,299,'報到大廳','tpe3f-label');
 text(264,350,'報到櫃台島','tpe-plan-tiny');
 for(const bank of hallBanks){
  const p=curbPlanPosition('t2hall',bank);
  rect(p.x-12,p.y+5,24,16,'tpe-plan-queue',2);
  rect(p.x-14,p.y-4,28,8,'tpe3f-services',2);
  path(`M${p.x-8} ${p.y+10}h16m-16 5h16`,'tpe-plan-queue-line');
 }
 for(const k of tpeHallKiosks){const p=curbPlanPosition('t2hall',k);rect(p.x-2,p.y-2,4,4,'tpe3f-service-icon',0);}
 text(238,375,'玻璃門內長廊','tpe3f-small');
 text(73,305,'機捷 A13','tpe3f-label');text(73,323,'往 A12 一航','tpe3f-small');
 text(267,427,'3F 下車區','tpe3f-label');
 const {doorX,doorY}=curbPlan;
 path(`M${doorX} 353V${curbPlan.sidewalkY}`,'tpe3f-curb-entry-path');
 path(`M164 ${doorY}H${doorX-7} M${doorX+7} ${doorY}H356`,'tpe3f-curb-facade');
 rect(doorX-6,doorY-4,12,8,'tpe3f-curb-door',2);
 text(doorX+20,doorY+2,'玻璃門','tpe3f-service-text','start');
 const service=(x,y,kind,label,lx,ly,anchor='middle')=>{
  rect(x-10,y-10,20,20,'tpe3f-service-icon',4);
  if(kind==='lift'){
   path(`M${x-4} ${y+4}v-8h8v8z m4-7v6`,'tpe3f-icon-line');
  }else if(kind==='stairs'){
   path(`M${x-6} ${y+5}h4v-3h4v-3h4v-3`,'tpe3f-icon-line');
  }else{
   path(`M${x-5} ${y-1}h10l1 4h-12z m2 5v2 m6-2v2`,'tpe3f-icon-line');
  }
  text(lx,ly,label,'tpe3f-service-text',anchor);
 };
 service(353,416,'taxi','計程車',353,435);
 service(195,225,'stairs','手扶梯往 4F',195,246);
 service(377,153,'lift','往 4F 花園',377,175);
 service(161,364,'lift','電梯 4F',161,382);
 const publicStair=curbPlanPosition('t2hall',t2PublicEscalator.lower);
 service(publicStair.x,publicStair.y-12,'stairs','手扶梯 4F',publicStair.x,publicStair.y-25);
 service(388,384,'lift','往 1F',370,391,'end');
 path('M237 275H350','tpe3f-control-line');
 text(294,266,'安檢／證照查驗','tpe3f-control-text');
 text(142,270,'出境動線','tpe3f-band');
 path('M293 247V252 M293 278V284','tpe3f-split');
 if(forestKnown){rect(42,135,94,26,'tpe3f-secret',4);text(89,149,'霧林入口在免稅街','tpe3f-small');}
 const pin=tpe3fPosition(current,position,bounds);
 if(pin){
  put('circle',{cx:pin.x,cy:pin.y,r:8,class:'tpe3f-pin','data-player-marker':'true'});
  put('circle',{cx:pin.x,cy:pin.y,r:2.6,class:'tpe3f-pin-core'});
 }
 return svg;
}
const floorGroups=Object.freeze({
 T1:[['B2','B2 機捷連通'],['B1','B1 公共區'],['1F','1F 報到'],['claim','1F 接機'],['2F','2F 入境'],['3F','3F 出境'],['4F','4F 公共區'],['A12','A12 機捷']],
 T2:[['B2','B2'],['B1','B1'],['1F','1F'],['2F','2F'],['3F','3F'],['4F','4F'],['5F','5F']],
 T3:[['3F','3F 出發層']],
});
export const terminalPlanFor=zone=>{
 const publicFloor=Object.keys(t1PublicByFloor).find(level=>t1PublicByFloor[level]===zone);
 if(publicFloor)return {terminal:'T1',floor:publicFloor};
 if(zone===t1Arrival)return {terminal:'T1',floor:'2F'};
 if(zone===t1Bag||zone===t1Meet)return {terminal:'T1',floor:'claim'};
 if(zone===t1Curb||zone==='t1hall')return {terminal:'T1',floor:'1F'};
 if(zone===tpeA12)return {terminal:'T1',floor:'A12'};
 if([t1Control,'t1a','t1gates'].includes(zone))return {terminal:'T1',floor:'3F'};
 if(zone==='north')return {terminal:'T3',floor:'3F'};
 const floor=({'tpe-t2-public-b1':'B1','tpe-t2-public-b2':'B2','tpe-meet-1f':'1F','tpe-baggage-1f':'1F','tpe-arrival-2f':'2F',atriumDeck:'4F',garden:'4F',[tpePublicDining]:'4F',[tpeNorthDeck]:'5F',[tpeSouthDeck]:'5F',forest:'secret'})[zone]??'3F';
 return {terminal:'T2',floor};
};
function drawNorth(doc,{current,position,bounds}){
 const n=(tag,a={},copy)=>{const e=doc.createElementNS(NS,tag);for(const [k,v] of Object.entries(a))e.setAttribute(k,v);if(copy)e.textContent=copy;return e;};
 const svg=n('svg',{viewBox:'0 0 420 245',class:'tpe3f-drawing',role:'img','aria-label':'三航北廊 3F：接二航 D 區，候機廊和電動步道'});
 const t=(x,y,copy,cls='tpe3f-small')=>n('text',{x,y,class:cls,'text-anchor':'middle'},copy);
 svg.append(n('rect',{width:420,height:245,class:'tpe3f-paper'}),t(210,37,'三航北廊 3F','tpe3f-label'),
  n('rect',{x:22,y:77,width:376,height:89,rx:9,class:'tpe3f-zone'+(current==='north'?' tpe3f-here':''),'data-area':'north'}),
  n('path',{d:'M58 123H369',class:'tpe3f-path-under'}),n('path',{d:'M58 123H369',class:'tpe3f-path'}),t(211,128,'電動步道','tpe3f-label'),t(75,200,'往二航 D 區'),t(334,200,'北廊候機'));
 if(current==='north'){
  const x=55+range(position?.x,bounds?.minX,bounds?.maxX)*312;
  svg.append(n('circle',{cx:x,cy:149,r:8,class:'tpe3f-pin','data-player-marker':'true'}),n('circle',{cx:x,cy:149,r:2.6,class:'tpe3f-pin-core'}));
 }
 return svg;
}
export function renderTpeFloorplan(doc,{current,title,position,bounds,onZoomOut,onTravel,travelStatus,overview={}}){
 const el=(tag,cls,txt)=>{const n=doc.createElement(tag);n.className=cls;if(txt)n.textContent=txt;return n;};
 const shell=el('div','airport-map compact-terminal-map tpe-floor-map');
 const level=el('div','wm-level khhm-compact-header'),identity=el('div','terminal-map-identity');
 const heading=el('h2','khhm-heading','桃園航廈地圖');heading.setAttribute('id','terminalMapHeading');
 const here=el('p','terminal-map-location','● 你在這裡：'+title(current));here.setAttribute('id','terminalMapLocation');
 identity.append(heading,here);level.append(identity);
 if(onZoomOut){
  const up=el('button','wm-zoom-out','台灣機場地圖');up.type='button';up.addEventListener('click',onZoomOut);level.append(up);
 }
 const terminals=el('div','khhm-tabs tpe3f-tabs');terminals.setAttribute('role','group');terminals.setAttribute('aria-label','選擇航廈');
 const floors=el('div','tpe-level-tabs');floors.setAttribute('role','group');floors.setAttribute('aria-label','選擇樓層');
 const chart=el('div','tpe3f-chart');
 const jumpHint=el('p','tpe3f-note','點區塊跳轉；跨據點請開台灣機場地圖');
 const note=el('p','tpe3f-note','遊戲示意 · 不是實測平面圖');
 const locations=terminalPlanFor(current),remembered={T1:'1F',T2:'3F',T3:'3F',[locations.terminal]:locations.floor},terminalButtons=new Map();
 let activeTerminal=locations.terminal;
 const browse=(focusFloor=false)=>{
  for(const [key,b] of terminalButtons)b.setAttribute('aria-pressed',String(key===activeTerminal));
  const floor=remembered[activeTerminal];
  const levels=activeTerminal==='T2'&&(overview.forestKnown||current==='forest')?[...floorGroups.T2,['secret','秘境']]:floorGroups[activeTerminal];
  floors.replaceChildren(...levels.map(([key,label])=>{
   const b=el('button','khhm-tab',label); b.type='button';
   b.setAttribute('data-level',key);b.setAttribute('aria-pressed',String(key===floor));
   b.addEventListener('click',()=>{remembered[activeTerminal]=key;browse(true);});
   return b;
  }));
  const opts={current,position,bounds,forestKnown:overview.forestKnown,level:floor};
  let drawing;
  if(activeTerminal==='T1'&&t1PublicByFloor[floor])drawing=drawT1PublicLevel(doc,opts);
  else if(activeTerminal==='T1'&&(floor==='claim'||floor==='2F'))drawing=drawT1ArrivalLevel(doc,{...opts,level:floor==='claim'?'1F':'2F'});
  else if(activeTerminal==='T1')drawing=floor==='1F'?drawT1CurbPlan(doc,opts):drawTpeT1Plan(doc,opts);
  else if(activeTerminal==='T3')drawing=drawNorth(doc,opts);
  else if(t2PublicByFloor[floor])drawing=drawT2PublicLevel(doc,opts);
  else if(floor==='3F')drawing=drawTpe3fPlan(doc,opts);
  else if(floor==='secret')drawing=el('p','tpe-secret-note',current==='forest'?'你在霧林秘境。返程請走入口的拱門。':'霧林秘境從二航免稅街的鏡子進入。');
  else drawing=drawTpeOtherLevel(doc,opts);
  chart.replaceChildren(drawing);
  if(onTravel){
   const ids=activeTerminal==='T1'?(t1PublicByFloor[floor]?[t1PublicByFloor[floor]]:floor==='claim'?[t1Bag,t1Meet]:floor==='2F'?[t1Arrival]:floor==='1F'?[t1Curb,'t1hall']:floor==='A12'?[tpeA12]:[t1Control,'t1a','t1gates']):activeTerminal==='T3'?['north']:
    (t2PublicByFloor[floor]?t2PublicMapAreas(floor):({'1F':['tpe-baggage-1f','tpe-meet-1f'],'2F':['tpe-arrival-2f'],'3F':Object.keys(sections)})[floor]??[]);
   let options=0;
   if(ids.length)drawing.setAttribute('role','group');
   for(const id of ids){
    const status=travelStatus?.(id),shape=drawing.querySelector?.('[data-area="'+id+'"]');
    if(!shape||id===current||!(status?.allowed??true))continue;
    options++;
    shape.classList.add('tpe-map-jump');shape.setAttribute('role','button');shape.setAttribute('tabindex','0');
    shape.setAttribute('aria-label','跳轉到'+title(id));
    const go=e=>{e.preventDefault();onTravel(id);};
    shape.addEventListener('click',go);
    shape.addEventListener('keydown',e=>{if(!e.repeat&&(e.key==='Enter'||e.key===' '))go(e);});
   }
   jumpHint.hidden=options===0;
  }
  if(focusFloor)floors.querySelector?.('[aria-pressed="true"]')?.focus?.({preventScroll:true});
 };
 for(const [id,label] of [['T1','一航'],['T2','二航'],['T3','三航北廊']]){
  const b=el('button','khhm-tab',label);b.type='button';
  b.setAttribute('data-terminal',id);b.addEventListener('click',()=>{activeTerminal=id;browse();});terminals.append(b);terminalButtons.set(id,b);
 }
 shell.append(level,terminals,floors,chart);if(onTravel)shell.append(jumpHint);shell.append(note);browse();return shell;
}
