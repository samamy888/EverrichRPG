import {tpeSpatialArea,tpePlanGrid} from './taoyuan-spatial-map.js';
import {t1Curb,t1CurbBounds,t1CurbTaxi} from './taoyuan-t1-curb.js';
import {svgSpaceRect} from '../engine/terminal-space.js';
import {t1Banks,t1Boarding,t1Hall,t1HallSpace} from './taoyuan-t1-hall.js';
const unit=(value,min,max)=>Number.isFinite(value)?Math.min(1,Math.max(0,(value-min)/(max-min))):.5;
const curbProject=(x,z)=>({x:335+unit(z,t1CurbBounds.minZ,t1CurbBounds.maxZ)*42,y:250-unit(x,t1CurbBounds.minX,t1CurbBounds.maxX)*102});
export const t1CurbPlanPosition=(zone,position)=>zone===t1HallSpace.id?t1HallSpace.project(position?.x,position?.z):curbProject(position?.x,position?.z);
export function drawT1CurbPlan(doc,{current,position}={}){
 const el=(tag,attrs,copy)=>{
  const n=doc.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
  if(copy)n.textContent=copy;return n;
 };
 const svg=el('svg',{class:'tpe3f-drawing',viewBox:'0 0 420 395',role:'img','aria-label':'桃園一航 1F 北上遊戲地圖：西側入境、東側六列報到、兩處登機手扶梯和室外計程車'});
 const put=(...p)=>svg.append(el(...p));
 const rect=(x,y,w,h,className,rx=5,extra={})=>put('rect',{x,y,width:w,height:h,rx,class:className,...extra});
 const txt=(x,y,copy,cls='tpe3f-small')=>put('text',{x,y,class:cls,'text-anchor':'middle','dominant-baseline':'central'},copy);
 const path=(d,cls='tpe-plan-centreline')=>put('path',{d,class:cls});
 const proj=t1HallSpace.project;
 const a=proj(t1Hall.bounds.minX,t1Hall.bounds.minZ),b=proj(t1Hall.bounds.maxX,t1Hall.bounds.maxZ);
 const outline=(l,t,r,d)=>'M'+(l+10)+' '+t+'H'+(r-10)+'L'+r+' '+(t+10)+'V'+(d-10)+'L'+(r-10)+' '+d+'H'+(l+10)+'L'+l+' '+(d-10)+'V'+(t+10)+'Z';
 rect(0,0,420,395,'tpe3f-paper',0);
 txt(210,22,'第一航廈 1F · 北 ↑','tpe3f-band');
 tpePlanGrid(svg,el,'tpe-t1-curb-grid',420,395);
 tpeSpatialArea(put,'t1hall',outline(a.x,b.y,b.x,a.y),'tpe3f-t2hall',current==='t1hall');
 tpeSpatialArea(put,t1Curb,outline(327,149,391,252),'tpe-plan-curb',current===t1Curb);
 rect(29,45,85,308,'tpe3f-zone tpe-plan-curb',9);
 txt(71,128,'入境側','tpe3f-label');txt(71,151,'行李提領');
 txt(71,174,'接機大廳');
 txt(70,211,'另一區場景');
 for(const line of t1HallSpace.paths){
  const p=proj(line.x1,line.z1),q=proj(line.x2,line.z2);path('M'+p.x+' '+p.y+'L'+q.x+' '+q.y);
 }
 for(const solid of t1HallSpace.solids){
  const a=svgSpaceRect(t1HallSpace,solid);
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
 txt(355,223,'室外','tpe3f-label');
 const taxi=curbProject(t1CurbTaxi.x,t1CurbTaxi.z);
 txt(358,taxi.y+3,'計程車');
 txt(221,365,'右：報到 1–12 號 · 左：登機手扶梯往 3F');
 txt(221,382,'分區與比例為遊戲配置，非實測');
 if((current===t1Curb||current==='t1hall')&&Number.isFinite(position?.x)&&Number.isFinite(position?.z)){
  const p=(current==='t1hall'?proj:curbProject)(position.x,position.z);
  put('circle',{cx:p.x,cy:p.y,r:8,class:'tpe3f-pin','data-player-marker':'true'});
  put('circle',{cx:p.x,cy:p.y,r:2.5,class:'tpe3f-pin-core','aria-hidden':'true'});
 }
 return svg;
}
