import {tpeSpatialArea,tpePlanGrid} from './taoyuan-spatial-map.js';
import {t1Curb,t1CurbBounds,t1CurbTaxi} from './taoyuan-t1-curb.js';
import {t1Banks,t1Hall} from './taoyuan-t1-hall.js';
const unit=(value,min,max)=>Number.isFinite(value)?Math.min(1,Math.max(0,(value-min)/(max-min))):.5;
export function drawT1CurbPlan(doc,{current,position}={}){
 const el=(tag,attrs,copy)=>{
  const n=doc.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
  if(copy)n.textContent=copy;return n;
 };
 const svg=el('svg',{class:'tpe3f-drawing',viewBox:'0 0 420 355',role:'img','aria-label':'桃園一航 1F 遊戲地圖：室外計程車、室內報到大廳、往 3F 安檢手扶梯和 A12 機捷'});
 const put=(...p)=>svg.append(el(...p));
 const rect=(x,y,w,h,className,rx=5)=>put('rect',{x,y,width:w,height:h,rx,class:className});
 const txt=(x,y,copy,cls='tpe3f-small')=>put('text',{x,y,class:cls,'text-anchor':'middle','dominant-baseline':'central'},copy);
 const px=(x,b)=>58+unit(x,b.minX,b.maxX)*304,py=(z,b)=>b===t1CurbBounds?227+unit(z,b.minZ,b.maxZ)*75:86+unit(z,b.minZ,b.maxZ)*100;
 rect(0,0,420,355,'tpe3f-paper',0);
 txt(210,27,'第一航廈 1F','tpe3f-band');
 tpePlanGrid(svg,el,'tpe-t1-curb-grid',420,355);
 tpeSpatialArea(put,'t1hall','M53 57H367L386 78V172L369 187H242V207H178V187H52L34 169V76Z','tpe3f-t2hall',current==='t1hall');
 tpeSpatialArea(put,t1Curb,'M51 215H370L386 232V282L368 307H52L34 285V232Z','tpe-plan-curb',current===t1Curb);
 put('path',{d:'M66 164H353 M210 191V220 M210 241V255 M65 277H354',class:'tpe-plan-centreline'});
 put('path',{d:'M46 223H181 M239 223H374',class:'tpe3f-curb-facade'});
 txt(210,82,'報到大廳','tpe3f-label');
 for(const {x,label} of t1Banks){
  const cx=px(x,t1Hall.bounds);
  rect(cx-18,93,36,20,'tpe3f-services',3);txt(cx,103,label.replace('／','–'),'tpe3f-small');
 }
 for(const x of t1Hall.boardingX){
  const cx=px(x,t1Hall.bounds);
  rect(cx-11,73,22,19,'tpe3f-service-icon',3);
  txt(cx,82,'↑','tpe3f-gate-text');
  put('path',{d:'M'+cx+' 93V164',class:'tpe-plan-centreline'});
 }
 txt(210,127,'任一櫃檯皆可領證');
 txt(210,147,'登機手扶梯往 3F 安檢');
 txt(210,44,'1–12 號 · 遊戲分組示意');
 txt(80,174,'往 A12 月台');txt(210,231,'1F 室內入口');
 txt(117,253,'室外路緣','tpe3f-label');txt(px(t1CurbTaxi.x,t1CurbBounds),264,'計程車','tpe3f-label');
 rect(27,316,366,25,'tpe3f-road');
 put('path',{d:'M36 328H384',class:'tpe3f-stripe'});
 if((current===t1Curb||current==='t1hall')&&Number.isFinite(position?.x)&&Number.isFinite(position?.z)){
  const b=current===t1Curb?t1CurbBounds:t1Hall.bounds,cx=px(position.x,b),cy=py(position.z,b);
  put('circle',{cx,cy,r:8,class:'tpe3f-pin','data-player-marker':'true'});
  put('circle',{cx,cy,r:2.5,class:'tpe3f-pin-core','aria-hidden':'true'});
 }
 return svg;
}
