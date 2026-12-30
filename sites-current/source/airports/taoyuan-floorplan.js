import {searchTpeStores} from './taoyuan-shop-directory.js';
import {t2SpecialUpperProject} from './taoyuan-public-stack.js';
import {galleryEntries,galleryShape} from './taoyuan-junction-gallery.js';
import {wingExtensions} from './taoyuan-long-wings.js';
import {attachMapViewport} from '../engine/map-viewport.js';
import {centralBounds,centralRetailPoints,centralWingDoors,canonicalTpeZone,retailOffset} from './taoyuan-central-layout.js';
import {t2WingSpace} from './taoyuan-t2-wing-space.js';
import {drawT2PublicLevel,t2PublicByFloor,t2PublicMapAreas} from './taoyuan-t2-public-map.js';
import {drawT1ArrivalLevel} from "./t1-arrival-map.js";
import {drawT1PublicLevel,t1PublicByFloor} from './taoyuan-t1-public-map.js';
import {tpeSpatialArea,tpePlanGrid} from './taoyuan-spatial-map.js';
import {tpeA12,tpeA13} from './taoyuan-transport.js';
import {t1Curb} from './taoyuan-t1-curb.js';
import {drawT1CurbPlan,t1CurbPlanPosition} from './taoyuan-t1-curb-map.js';
import {t1ArrivalSpaces} from './t1-arrival-space.js';
import {t2ArrivalSpaces} from './taoyuan-arrivals.js';
import {taoyuanT1PublicSpaces} from './taoyuan-t1-public-levels.js';
import {taoyuanT2PublicSpaces} from './taoyuan-public-upper.js';
import {t1Arrival,t1Bag,t1Meet} from './taoyuan-journey.js';
import {t1Control} from './tpe-t1-journey.js';
import {tpeCheckpoint} from './taoyuan-journey.js';
import {t2PublicEscalator} from './taoyuan-public-vertical.js';
import {tpePublicDining,tpeNorthDeck,tpeSouthDeck} from './taoyuan-public-upper.js';
import {hallBanks,tpeHallSecurityDoors} from '../tpe-hall-layout.js';
import {tpeCheckpointBounds,tpeCheckpointEntries,tpeCheckpointRows} from './taoyuan-checkpoint-layout.js';
import {curb,curbPlanPosition} from '../curb-layout.js';
import {drawTpeT1Plan,tpeT1Position} from './taoyuan-t1-plan.js';
import {drawTpeOtherLevel} from './taoyuan-other-levels.js';
const NS='http://www.w3.org/2000/svg';
const sections=Object.freeze({
 dPier:{plot:[40,55,127,539],d:'M55 43H112L131 66V530L112 552H55L36 530V66Z',tone:'tpe3f-dPier'},
 gateWalk:{plot:[533,55,620,539],d:'M548 43H605L624 66V530L605 552H548L529 530V66Z',tone:'tpe3f-gateWalk'},
 atrium:{plot:[177,207,483,329],d:'M177 195H483L495 210V318L483 335H177L165 318V210Z',tone:'tpe3f-atrium'},
 [tpeCheckpoint]:{plot:[194,344,466,376],d:'M194 340H466L478 350V370L466 382H194L182 370V350Z',tone:'tpe3f-control'},
 t2hall:{plot:[194,386,466,479],d:'M194 385H466L480 400V467L466 482H194L180 467V400Z',tone:'tpe3f-t2hall'},
 [tpeA13]:{plot:[134,407,173,451],d:'M132 404H174V455H132Z',tone:'tpe-plan-mrt'},
 plaza:{plot:[194,485,466,542],d:'M198 493H462L478 509V540H182V509Z',tone:'tpe-plan-curb'},
});
export const usesTpe3fPlan=zone=>Object.hasOwn(sections,canonicalTpeZone(zone));
const range=(value,min,max)=>Number.isFinite(value)&&Number.isFinite(min)&&Number.isFinite(max)&&max>min?Math.min(1,Math.max(0,(value-min)/(max-min))):.5;
const hallPoint=(zone,position)=>{
 const p=curbPlanPosition(zone,position);if(!p)return null;
 return {x:194+(p.x-139)/249*272,y:zone==='plaza'?485+(p.y-395)/45*57:386+(p.y-285)/110*99};
};
export function tpe3fPosition(zone,position,bounds){
 if(zone==='terminal'&&position)position={...position,x:position.x+retailOffset};
 zone=canonicalTpeZone(zone);if(!usesTpe3fPlan(zone))return null;
 const [x0,y0,x1,y1]=sections[zone].plot;
 if(t2WingSpace[zone]){
  const b=t2WingSpace[zone].bounds,u=range(position?.x,b.minX,b.maxX),v=range(position?.z,b.minZ,b.maxZ);
  return {x:x0+(zone==='dPier'?v:1-v)*(x1-x0),y:y0+(zone==='dPier'?1-u:u)*(y1-y0)};
 }
 const linked=hallPoint(zone,position);if(linked)return linked;
 const b=zone==='atrium'?centralBounds:zone===tpeCheckpoint?tpeCheckpointBounds:bounds;
 return {x:x0+range(position?.x,b?.minX,b?.maxX)*(x1-x0),y:y0+range(position?.z,b?.minZ,b?.maxZ)*(y1-y0)};
}
export function drawTpe3fPlan(doc,{current,position,bounds,forestKnown=false}={}){
 const node=(tag,attrs={},words)=>{const n=doc.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(words)n.textContent=words;return n;};
 const svg=node('svg',{viewBox:'0 0 660 596',class:'tpe3f-drawing',role:'img','aria-label':'二航 3F H 型遊戲地圖：左側 D、右側 C、中央免稅中庭和下方報到安檢'});
 const put=(...args)=>svg.append(node(...args));
 const path=(d,cls,attrs={})=>put('path',{d,class:cls,...attrs});
 const rect=(x,y,width,height,cls,rx=5,attrs={})=>put('rect',{x,y,width,height,rx,class:cls,...attrs});
 const text=(x,y,copy,cls='tpe3f-small')=>put('text',{x,y,class:cls,'text-anchor':'middle','dominant-baseline':'central'},copy);
 rect(0,0,660,596,'tpe3f-paper',0);tpePlanGrid(svg,node,'tpe-t2-grid',660,596);
 // H silhouette inspired by the user-supplied overview; links are the actual
 // game doorway projections instead of the former C->D chain.
 path('M50 33H118Q143 33 143 62V250H165V195H495V250H517V62Q517 33 542 33H610Q637 33 637 62V530Q637 564 610 564H542Q517 564 517 530V281H495V335H480V482H495V554H165V482H180V335H165V281H143V530Q143 564 118 564H50Q23 564 23 530V62Q23 33 50 33Z','tpe-plan-shell',{'aria-hidden':'true'});
 for(const id of ['dPier','gateWalk']){
  const p=centralWingDoors[id],a=tpe3fPosition('atrium',{x:p.edge,z:p.center}),b=tpe3fPosition(id,{x:p.wingCenter,z:t2WingSpace[id].bounds.maxZ});
  const d='M'+a.x+' '+a.y+'L'+b.x+' '+b.y;
  path(d,'tpe3f-path-under',{'data-wing-link':id});path(d,'tpe3f-path');
 }
 path('M330 376V388 M330 479V503 M170 430H194','tpe3f-path-under');path('M330 376V388 M330 479V503 M170 430H194','tpe3f-path');
 for(const [id,{d,tone}] of Object.entries(sections))tpeSpatialArea(put,id,d,tone,canonicalTpeZone(current)===id);
 for(const id of ['atrium','dPier','gateWalk'])for(const e of galleryEntries(id))path(galleryShape(e,(x,z)=>tpe3fPosition(id,{x,z})),'tpe-plan-queue',{'pointer-events':'none','data-game-gallery':id});
 text(330,19,'二航 3F · 左 D／右 C','tpe3f-band');
 text(83,53,'D 區候機','tpe3f-label');text(577,53,'C 區候機','tpe3f-label');
 for(const id of ['dPier','gateWalk']){
  const room=t2WingSpace[id],project=(x,z)=>tpe3fPosition(id,{x,z});
  for(const p of room.paths){
   const a=project(p.x0,p.z0),b=project(p.x1,p.z1);
   path('M'+a.x+' '+a.y+'L'+b.x+' '+b.y,p.id==='moving-walkway'?'tpe3f-path':'tpe-plan-centreline');
  }
  for(const p of wingExtensions[id].pieces){
   const v=project(p.x,.25);
   if(p.belt){const b=p.belt,q=project(b.minX,b.minZ),r=project(b.maxX,b.maxZ);rect(Math.min(q.x,r.x),Math.min(q.y,r.y),Math.abs(q.x-r.x),Math.abs(q.y-r.y),'tpe3f-services',1);}
   for(const seat of p.seats){const q=project(seat.x,seat.z);rect(q.x-3,q.y-5,6,10,'tpe3f-seat',1);}
   if(p.exhibit){const q=project(p.exhibit.point.x,p.exhibit.point.z);put('circle',{cx:q.x,cy:q.y,r:3.5,class:'tpe3f-exhibit-dot','data-exhibit':p.exhibit.point.fixtureId});}
   if(p.shop){const xx=id==='dPier'?100:555,y=Math.max(83,v.y);rect(xx-30,y-7,60,14,'tpe3f-retail',3);put('text',{x:xx,y,class:'tpe3f-store-name','text-anchor':'middle','dominant-baseline':'central','data-extension-store':id,'pointer-events':'none'},p.shop.mapStoreName);}
  }
  for(const f of room.fixtures){
   const p=project(f.x,f.z);
   if(f.kind==='gate-area'){const gx=id==='dPier'?54:606;rect(gx-13,p.y-7,26,14,'tpe3f-gate',3);text(gx,p.y,f.label,'tpe3f-gate-text');}
   else if(f.kind==='seats')rect(p.x-3,p.y-5,6,10,'tpe3f-seat',1);
  }
 }
 text(83,33,'往三航北廊');text(83,570,'往一航 A 區');text(577,570,'往一航 B 區');
 text(330,217,'中央免稅中庭','tpe3f-label');
 text(236,251,'挑高中庭','tpe3f-small');
 for(const [i,p] of centralRetailPoints.filter(p=>p.mapStoreName).entries()){
  const pos=tpe3fPosition('atrium',p),w=i?88:69,x=i?435:344,y=272;
  path('M'+pos.x+' '+pos.y+'L'+x+' '+(y-7),'tpe-plan-centreline');
  rect(x-w/2,y-7,w,15,'tpe3f-retail',3);
  put('text',{x,y,class:'tpe3f-store-name','text-anchor':'middle','dominant-baseline':'central','data-store-zone':'atrium','pointer-events':'none'},p.mapStoreName);
 }
 // C-shop label belongs to the right wing, not the central room.
 const cshop=tpe3fPosition('gateWalk',{x:-9.02,z:-2.72});
 rect(522,cshop.y+18,64,15,'tpe3f-retail',3);put('text',{x:554,y:cshop.y+25,class:'tpe3f-store-name','text-anchor':'middle','dominant-baseline':'central','data-store-zone':'gateWalk','pointer-events':'none'},'美妝選物');
 const stair=tpe3fPosition('atrium',{x:-9.95,z:-2.92});
 rect(stair.x-7,stair.y-7,14,14,'tpe3f-service-icon',3,{'aria-label':'手扶梯往 4F'});
 path('M'+(stair.x-4)+' '+(stair.y+3)+'h3v-3h3v-3h3','tpe3f-icon-line');
 text(stair.x+27,stair.y,'4F');
 text(330,350,'安檢／證照查驗','tpe3f-control-text');
 for(const row of tpeCheckpointRows)for(const x of row.centers){
  const p=tpe3fPosition(tpeCheckpoint,{x,z:row.z});
  rect(p.x-3,p.y-1,6,2,'tpe3f-services',1,{'data-checkpoint-row':row.stage});
 }
 for(const [i,door] of tpeHallSecurityDoors.entries()){
  const a=tpe3fPosition('t2hall',door),b=tpe3fPosition(tpeCheckpoint,tpeCheckpointEntries[i]);
  path('M'+b.x+' '+b.y+'L'+a.x+' '+a.y,'tpe3f-split',{'data-security-entrance':door.pair});
  rect(a.x-5,a.y-2,10,4,'tpe3f-curb-door',2);
 }
 const checkpointExit=tpe3fPosition(tpeCheckpoint,{x:.25,z:tpeCheckpointBounds.minZ});
 const centralEntry=tpe3fPosition('atrium',{x:.25,z:centralBounds.maxZ});
 path('M'+checkpointExit.x+' '+checkpointExit.y+'L'+centralEntry.x+' '+centralEntry.y,'tpe3f-split',{'data-central-security':'true'});
 const publicStair=tpe3fPosition('t2hall',t2PublicEscalator.lower,{minX:-17,maxX:17,minZ:-14.9,maxZ:5.35});
 rect(publicStair.x-5,publicStair.y-6,10,12,'tpe3f-service-icon',2,{'aria-label':'公共餐飲手扶梯往 4F'});
 text(publicStair.x-14,publicStair.y,'4F');
 text(330,399,'報到大廳','tpe3f-label');text(330,419,'報到櫃台島','tpe-plan-tiny');
 for(const bank of hallBanks){
  const p=tpe3fPosition('t2hall',bank);
  rect(p.x-12,p.y+5,24,16,'tpe-plan-queue',2);rect(p.x-14,p.y-4,28,8,'tpe3f-services',2);
 }
 text(153,421,'A13','tpe3f-label');text(153,442,'機捷');
 const p=hallPoint('t2hall',{x:curb.doorX,z:curb.hallDoorZ});
 path('M'+p.x+' '+p.y+'V510','tpe3f-curb-entry-path');rect(p.x-5,p.y-2,10,4,'tpe3f-curb-door',1);
 text(330,516,'3F 下車區','tpe3f-label');rect(193,538,274,10,'tpe3f-road',3);path('M200 543H460','tpe3f-stripe');
 rect(445,504,18,18,'tpe3f-service-icon',4,{'aria-label':'計程車'});text(447,529,'計程車');
 if(forestKnown){rect(387,306,92,19,'tpe3f-secret',3);text(433,316,'霧林入口');}
 const pin=tpe3fPosition(current,position,bounds);
 if(pin){put('circle',{cx:pin.x,cy:pin.y,r:8,class:'tpe3f-pin','data-player-marker':'true'});put('circle',{cx:pin.x,cy:pin.y,r:2.6,class:'tpe3f-pin-core'});}
 text(330,589,'遊戲地圖・比例暫估');
 return svg;
}
const floorGroups=Object.freeze({
 T1:[['B2','B2 機捷連通'],['B1','B1 公共區'],['1F','1F 報到'],['2F','2F 入境'],['3F','3F 出境'],['4F','4F 公共區'],['A12','A12 機捷']],
 T2:[['B2','B2'],['B1','B1'],['1F','1F'],['2F','2F'],['3F','3F'],['4F','4F'],['5F','5F']],
 T3:[['3F','3F 出發層']],
});
export const terminalPlanFor=zone=>{
 const publicFloor=Object.keys(t1PublicByFloor).find(level=>t1PublicByFloor[level]===zone);
 if(publicFloor)return {terminal:'T1',floor:publicFloor};
 if(zone===t1Arrival)return {terminal:'T1',floor:'2F'};
 if(zone===t1Bag||zone===t1Meet)return {terminal:'T1',floor:'1F'};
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
// The live terminal dialog and generated review page use the same floor dispatcher.
// Historical combined diagrams remain review-only; no fourth tab or duplicate rendering path.
export function drawTpeTerminalLevel(doc,terminal,floor,options={}){
 const opts={...options,level:floor};
 if(terminal==='T1'){
  if(t1PublicByFloor[floor])return drawT1PublicLevel(doc,opts);
  if(floor==='2F')return drawT1ArrivalLevel(doc,opts);
  if(floor==='claim')return drawT1CurbPlan(doc,opts); // compatibility with former view key
  return floor==='1F'?drawT1CurbPlan(doc,opts):drawTpeT1Plan(doc,opts);
 }
 if(terminal==='T3')return drawNorth(doc,opts);
 if(t2PublicByFloor[floor])return drawT2PublicLevel(doc,opts);
 if(floor==='3F')return drawTpe3fPlan(doc,opts);
 if(floor==='secret'){
  const node=doc.createElement('p');node.className='tpe-secret-note';
  node.textContent=options.current==='forest'?'你在霧林秘境。返程請走入口的拱門。':'霧林秘境從二航免稅街的鏡子進入。';return node;
 }
 return drawTpeOtherLevel(doc,opts);
}

const sharedSpaces={...t1ArrivalSpaces,...t2ArrivalSpaces,...taoyuanT1PublicSpaces,...taoyuanT2PublicSpaces};
export function projectTpePosition(zone,position,bounds){
 if(['t1hall',t1Curb,t1Bag,t1Meet].includes(zone))return t1CurbPlanPosition(zone,position);
 if(zone==='atriumDeck'||zone==='garden')return t2SpecialUpperProject(zone,position);
 const space=sharedSpaces[zone];
 if(space)return space.project(position?.x,position?.z);
 if(usesTpeT1PlanLocal(zone))return tpeT1Position(zone,position,bounds);
 return tpe3fPosition(zone,position,bounds);
}
const usesTpeT1PlanLocal=zone=>[t1Control,'t1a','t1gates',tpeA12].includes(zone);
// Derive the actual arrow from the exact projection rather than hand-coded wing rotation.
export function tpeHeadingVector(zone,position,yaw,bounds){
 if(!Number.isFinite(yaw)||!position||!Number.isFinite(position.x)||!Number.isFinite(position.z))return null;
 const a=projectTpePosition(zone,{x:position.x-Math.sin(yaw)*.15,z:position.z-Math.cos(yaw)*.15},bounds);
 const b=projectTpePosition(zone,{x:position.x+Math.sin(yaw)*.15,z:position.z+Math.cos(yaw)*.15},bounds);
 if(!a||!b)return null;
 const dx=b.x-a.x,dy=b.y-a.y,n=Math.hypot(dx,dy);return n>.00001?{x:dx/n,y:dy/n}:null;
}
// Signed axis basis (including reflected maps) for the compact minimap.
export function tpeMapAxes(zone,bounds){
 if(!bounds)return 0;
 const p={x:(bounds.minX+bounds.maxX)/2,z:(bounds.minZ+bounds.maxZ)/2};
 const x=tpeHeadingVector(zone,p,Math.PI/2,bounds),z=tpeHeadingVector(zone,p,0,bounds);
 if(!x||!z)return 0;
 const axes={xx:Math.round(x.x),xz:Math.round(z.x),zx:Math.round(x.y),zz:Math.round(z.y)};
 if(Math.abs(axes.xx*axes.zz-axes.xz*axes.zx)!==1)return 0;
 return axes.xx===1&&axes.zz===1?0:axes;
}
function addHeading(doc,drawing,current,position,bounds,yaw){
 const marker=drawing.querySelector?.('[data-player-marker="true"]'),v=tpeHeadingVector(current,position,yaw,bounds);
 if(!marker||!v)return;
 const x=Number(marker.getAttribute('cx')),y=Number(marker.getAttribute('cy'));
 if(!Number.isFinite(x)||!Number.isFinite(y))return;
 const arrow=doc.createElementNS(NS,'path');
 arrow.setAttribute('d',`M${x+v.x*13} ${y+v.y*13}L${x-v.y*4+v.x*7} ${y+v.x*4+v.y*7}L${x+v.y*4+v.x*7} ${y-v.x*4+v.y*7}Z`);
 arrow.setAttribute('class','tpe3f-heading-arrow');arrow.setAttribute('aria-hidden','true');arrow.setAttribute('pointer-events','none');drawing.append(arrow);
}
export function renderTpeFloorplan(doc,{current,title,position,bounds,yaw,onZoomOut,onTravel,travelStatus,overview={}}){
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
 const toolbar=el('div','tpe-map-toolbar'),search=el('input','tpe-map-search'),filter=el('select','tpe-map-filter'),results=el('div','tpe-map-results');
 search.type='search';search.placeholder='搜尋店家';search.setAttribute('aria-label','搜尋桃園遊戲商店');search.setAttribute('autocomplete','off');
 filter.setAttribute('aria-label','地圖顯示分類');
 for(const [v,label] of [['all','全部'],['shops','商店'],['exhibits','探索'],['gates','登機門'],['services','設施']]){const option=el('option','',label);option.value=v;filter.append(option);}
 filter.value='all';results.hidden=true;results.setAttribute('aria-live','polite');toolbar.append(search,filter,results);
 let focusedShop=null;
 const locations=terminalPlanFor(current),remembered={T1:'1F',T2:'3F',T3:'3F',[locations.terminal]:locations.floor},terminalButtons=new Map();
 let activeTerminal=locations.terminal;
 const browse=(focusFloor=false)=>{
  for(const [key,b] of terminalButtons)b.setAttribute('aria-pressed',String(key===activeTerminal));
  const floor=remembered[activeTerminal];
  const levels=activeTerminal==='T2'&&(overview.forestKnown||current==='forest')?[...floorGroups.T2,['secret','秘境']]:floorGroups[activeTerminal];
  floors.replaceChildren(...levels.map(([key,label])=>{
   const b=el('button','khhm-tab',label); b.type='button';
   b.setAttribute('data-level',key);b.setAttribute('aria-pressed',String(key===floor));
   b.addEventListener('click',()=>{remembered[activeTerminal]=key;search.value='';results.hidden=true;browse(true);});
   return b;
  }));
  const opts={current,position,bounds,forestKnown:overview.forestKnown,level:floor};
  const drawing=drawTpeTerminalLevel(doc,activeTerminal,floor,opts);
  if(activeTerminal===locations.terminal&&floor===locations.floor)addHeading(doc,drawing,current,position,bounds,yaw);
  chart.mapViewportCleanup?.();
  chart.replaceChildren(drawing);
  chart.setAttribute('data-overview',String((activeTerminal==='T1'||activeTerminal==='T2')&&floor==='3F'));
  chart.setAttribute('data-map-category',filter.value||'all');
  const playerPoint=activeTerminal===locations.terminal&&floor===locations.floor?projectTpePosition(current,position,bounds):null;
  const viewport=attachMapViewport(chart,drawing,doc,{position:playerPoint??undefined});
  if(focusedShop){
   const p=projectTpePosition(focusedShop.zone,focusedShop,bounds);
   if(p){const circle=doc.createElementNS(NS,'circle');for(const [k,v] of Object.entries({cx:p.x,cy:p.y,r:9,class:'tpe-map-found','pointer-events':'none','aria-hidden':'true'}))circle.setAttribute(k,v);drawing.append(circle);viewport?.focus(p);}
   focusedShop=null;
  }
  if(onTravel){
   const ids=activeTerminal==='T1'?(t1PublicByFloor[floor]?[t1PublicByFloor[floor]]:floor==='claim'?[t1Bag,t1Meet]:floor==='2F'?[t1Arrival]:floor==='1F'?[t1Curb,'t1hall',t1Bag,t1Meet]:floor==='A12'?[tpeA12]:[t1Control,'t1a','t1gates']):activeTerminal==='T3'?['north']:
    (t2PublicByFloor[floor]?t2PublicMapAreas(floor):({'1F':['tpe-baggage-1f','tpe-meet-1f'],'2F':['tpe-arrival-2f'],'3F':Object.keys(sections)})[floor]??[]);
   if(ids.length)drawing.setAttribute('role','group');
   for(const id of ids){
    const status=travelStatus?.(id),shape=drawing.querySelector?.('[data-area="'+id+'"]');
    if(!shape||id===current||!(status?.allowed??true))continue;
    shape.classList.add('tpe-map-jump');shape.setAttribute('role','button');shape.setAttribute('tabindex','0');
    shape.setAttribute('aria-label','跳轉到'+title(id));
    const go=e=>{e.preventDefault();onTravel(id);};
    shape.addEventListener('click',go);
    shape.addEventListener('keydown',e=>{if(!e.repeat&&(e.key==='Enter'||e.key===' '))go(e);});
   }
  }
  if(focusFloor)floors.querySelector?.('[aria-pressed="true"]')?.focus?.({preventScroll:true});
 };
 for(const [id,label] of [['T1','一航'],['T2','二航'],['T3','三航北廊']]){
  const b=el('button','khhm-tab',label);b.type='button';
  b.setAttribute('data-terminal',id);b.addEventListener('click',()=>{activeTerminal=id;search.value='';results.hidden=true;browse();});terminals.append(b);terminalButtons.set(id,b);
 }
 const updateSearch=()=>{
  const value=search.value??'',matches=searchTpeStores(value);
  results.replaceChildren();results.hidden=!value.trim();if(results.hidden)return;
  if(!matches.length){results.append(el('p','tpe-map-empty','找不到遊戲店家'));return;}
  for(const p of matches){
   const loc=terminalPlanFor(p.zone),b=el('button','tpe-map-result');b.type='button';
   b.append(el('strong','',p.name),el('small','',`${loc.terminal} ${loc.floor} · ${title(p.zone)}`));
   b.addEventListener('click',()=>{activeTerminal=loc.terminal;remembered[loc.terminal]=loc.floor;filter.value='shops';focusedShop=p;results.hidden=true;search.value=p.name;browse();});results.append(b);
  }
 };
 search.addEventListener('input',updateSearch);search.addEventListener('focus',updateSearch);
 filter.addEventListener('change',()=>{chart.setAttribute('data-map-category',filter.value);results.hidden=true;});
 shell.append(level,terminals,floors,toolbar,chart);browse();return shell;
}
