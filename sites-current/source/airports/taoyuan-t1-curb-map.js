import {tpeSpatialArea,tpePlanGrid} from './taoyuan-spatial-map.js';
import {t1Curb,t1CurbBounds,t1CurbTaxi} from './taoyuan-t1-curb.js';
import {t1Bag,t1Meet} from './taoyuan-journey.js';
import {t1ArrivalSpaces} from './t1-arrival-space.js';
import {t1Banks,t1Boarding,t1Hall,t1HallSpace} from './taoyuan-t1-hall.js';
const unit=(value,min,max)=>Number.isFinite(value)?Math.min(1,Math.max(0,(value-min)/(max-min))):.5;
const curbProject=(x,z)=>({x:505+unit(z,t1CurbBounds.minZ,t1CurbBounds.maxZ)*42,y:250-unit(x,t1CurbBounds.minX,t1CurbBounds.maxX)*102});
// One authored composite layout, each scene retains its own travel rules and local coordinates.
const departureProject=(x,z)=>{const p=t1HallSpace.project(x,z);return {x:p.x+170,y:p.y};};
const arrivalProject=(zone,x,z)=>{const p=t1ArrivalSpaces[zone].project(x,z);return {x:23+(p.x-54)*.98,y:44+(p.y-28)*.90};};
export const t1CurbPlanPosition=(zone,position)=>zone===t1HallSpace.id?departureProject(position?.x,position?.z):zone===t1Curb?curbProject(position?.x,position?.z):arrivalProject(zone,position?.x,position?.z);
const projectedRect=(project,solid)=>{const a=project(solid.x-solid.width/2,solid.z-solid.depth/2),b=project(solid.x+solid.width/2,solid.z+solid.depth/2);return {x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),width:Math.abs(a.x-b.x),height:Math.abs(a.y-b.y)};};
export function drawT1CurbPlan(doc,{current,position}={}){
 const el=(tag,attrs,copy)=>{
  const n=doc.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
  if(copy)n.textContent=copy;return n;
 };
 const svg=el('svg',{class:'tpe3f-drawing',viewBox:'0 0 590 395',role:'img','aria-label':'桃園一航 1F 北上遊戲地圖：西側入境、東側六列報到、兩處登機手扶梯和室外計程車'});
 const put=(...p)=>svg.append(el(...p));
 const rect=(x,y,w,h,className,rx=5,extra={})=>put('rect',{x,y,width:w,height:h,rx,class:className,...extra});
 const txt=(x,y,copy,cls='tpe3f-small')=>put('text',{x,y,class:cls,'text-anchor':'middle','dominant-baseline':'central'},copy);
 const path=(d,cls='tpe-plan-centreline')=>put('path',{d,class:cls});
 const proj=departureProject;
 const a=proj(t1Hall.bounds.minX,t1Hall.bounds.minZ),b=proj(t1Hall.bounds.maxX,t1Hall.bounds.maxZ);
 const outline=(l,t,r,d)=>'M'+(l+10)+' '+t+'H'+(r-10)+'L'+r+' '+(t+10)+'V'+(d-10)+'L'+(r-10)+' '+d+'H'+(l+10)+'L'+l+' '+(d-10)+'V'+(t+10)+'Z';
 rect(0,0,590,395,'tpe3f-paper',0);
 txt(295,22,'第一航廈 1F · 北 ↑','tpe3f-band');
 tpePlanGrid(svg,el,'tpe-t1-curb-grid',590,395);
 tpeSpatialArea(put,'t1hall',outline(a.x,b.y,b.x,a.y),'tpe3f-t2hall',current==='t1hall');
 tpeSpatialArea(put,t1Curb,outline(497,149,561,252),'tpe-plan-curb',current===t1Curb);
 // Public arrival and baggage are drawn from the playable rooms rather than a placeholder.
 for(const id of [t1Meet,t1Bag]){
  const space=t1ArrivalSpaces[id],project=(x,z)=>arrivalProject(id,x,z);
  const floors=space.solids.filter(o=>o.kind==='floor');
  const shape=floors.map(o=>{const a=projectedRect(project,o);return `M${a.x} ${a.y}h${a.width}v${a.height}h-${a.width}Z`;}).join(' ');
  tpeSpatialArea(put,id,shape,id===t1Bag?'tpe-plan-security-room':'tpe3f-t2hall',current===id);
  for(const o of space.solids.filter(o=>['desk','seat','belt'].includes(o.kind))){
   const {x,y,width,height}=projectedRect(project,o);rect(x,y,width,height,o.kind==='seat'?'tpe3f-seat':'tpe3f-services',3);
   if(o.kind==='belt')txt(x+width/2,y+height/2,o.label,'tpe-plan-tiny');
  }
  const centre=project((space.bounds.minX+space.bounds.maxX)/2,space.bounds.minZ);
  txt(centre.x,centre.y-9,id===t1Bag?'行李提領':'接機大廳','tpe3f-label');
  if(id===t1Meet)for(const f of space.fixtures.filter(f=>f.id==='meeting'||f.id==='north-meeting')){const q=project(f.x,f.z);txt(q.x,q.y-9,f.id==='meeting'?'接機資訊':'會面點','tpe-plan-tiny');}
 }
 // A divider is a visual zoning boundary, never a new walk-through doorway.
 path('M281 44V354','tpe3f-split');
 txt(392,35,'報到大廳','tpe3f-label');
 for(const line of t1HallSpace.paths){
  const p=proj(line.x1,line.z1),q=proj(line.x2,line.z2);path('M'+p.x+' '+p.y+'L'+q.x+' '+q.y);
 }
 for(const solid of t1HallSpace.solids){
  const a=projectedRect(proj,solid);
  if(solid.type==='desk')rect(a.x,a.y,a.width,a.height,'tpe3f-services',6,{'data-bank-solid':solid.id});
  else if(solid.type==='kiosk')rect(a.x,a.y,a.width,a.height,'tpe3f-service-icon',1);
  else path('M'+a.x+' '+(a.y+a.height/2)+'h'+a.width,'tpe-plan-centreline');
 }
 for(const {x,z,label,number} of t1Banks){
  const p=proj(x,z);
  txt(p.x,p.y,label.replace('／','–'));
  const slot=proj(x,-3.80);
  put('circle',{cx:slot.x,cy:slot.y,r:2.2,class:'tpe3f-pin-core','data-counter':number});
 }
 for(const portal of t1Boarding){
  const at=proj(portal.x,portal.z),near=proj(portal.x,portal.approachZ);
  rect(at.x-6,at.y-8,19,16,'tpe3f-service-icon',3,{'data-boarding':portal.id});
  txt(at.x+3,at.y,'↑','tpe3f-gate-text');
  path('M'+(at.x+13)+' '+at.y+'H'+near.x);
 }
 const entry=proj(t1Hall.streetDoorX,t1Hall.aDoorZ);
 path('M'+entry.x+' '+entry.y+'h24','tpe-plan-centreline');
 txt(525,223,'室外','tpe3f-label');
 const taxi=curbProject(t1CurbTaxi.x,t1CurbTaxi.z);
 txt(528,taxi.y+3,'計程車');
 txt(295,367,'行李提領・接機 ｜ 報到・登機手扶梯 ｜ 室外');
 txt(295,382,'分區與比例為遊戲配置，非實測');
 if([t1Curb,'t1hall',t1Meet,t1Bag].includes(current)&&Number.isFinite(position?.x)&&Number.isFinite(position?.z)){
  const p=t1CurbPlanPosition(current,position);
  put('circle',{cx:p.x,cy:p.y,r:8,class:'tpe3f-pin','data-player-marker':'true'});
  put('circle',{cx:p.x,cy:p.y,r:2.5,class:'tpe3f-pin-core','aria-hidden':'true'});
 }
 return svg;
}
