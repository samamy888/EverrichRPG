import {t1Arrival,t1Bag,t1Meet} from './taoyuan-journey.js';
import {t1ArrivalSpaces} from './t1-arrival-space.js';
import {svgSpaceRect} from '../engine/terminal-space.js';
import {tpeSpatialArea,tpePlanGrid} from './taoyuan-spatial-map.js';
export function drawT1ArrivalLevel(doc,{current,position,level}){
 const second=level==='2F',ids=second?[t1Arrival]:[t1Meet,t1Bag];
 const el=(tag,a,copy)=>{
  const n=doc.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(a))n.setAttribute(k,v);
  if(copy)n.textContent=copy;return n;
 };
 const svg=el('svg',{viewBox:'0 0 340 420',class:'tpe3f-drawing',role:'img','aria-label':second?'一航 2F 入境走廊遊戲圖':'一航 1F 西側接機與行李提領'});
 const put=(...a)=>svg.append(el(...a));
 const label=(x,y,text,cls='tpe3f-small')=>put('text',{x,y,class:cls,'text-anchor':'middle','dominant-baseline':'central'},text);
 put('rect',{width:340,height:420,class:'tpe3f-paper'});
 tpePlanGrid(svg,el,'t1-' +(second?'arrive':'claim')+'-grid',340,420);
 label(170,17,second?'一航 2F 入境':'一航 1F 行李提領／接機','tpe3f-band');
 for(const id of ids){
  const s=t1ArrivalSpaces[id];
  const d=s.solids.filter(o=>o.kind==='floor').map(o=>{
   const {x,y,width:w,height:h}=svgSpaceRect(s,o);return 'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z';
  }).join(' ');
  tpeSpatialArea(put,id,d,id===t1Bag?'tpe-plan-security-room':'tpe3f-t2hall',current===id);
  for(const p of s.solids.filter(o=>['desk','seat','belt'].includes(o.kind))){
   put('rect',{...svgSpaceRect(s,p),rx:3,class:p.kind==='seat'?'tpe3f-seat':'tpe3f-services'});
  }
  if(second){
   for(const p of s.paths){const a=s.project(p.x,p.z),b=s.project(p.toX,p.toZ);put('path',{d:'M'+a.x+' '+a.y+'L'+b.x+' '+b.y,class:'tpe-plan-centreline'});}
   const a=s.project(0,4.8);label(a.x,a.y,'遊戲連接');
  }
  for(const p of s.fixtures){
   if(id===t1Bag&&p.id==='bag')continue;
   const a=s.project(p.x,p.z);label(a.x,a.y,second&&p.id==='admit'?'遊戲查驗':second&&p.id==='down'?'往 1F':p.label);
  }
  if(id===current&&Number.isFinite(position?.x)&&Number.isFinite(position?.z)){
   const a=s.project(position.x,position.z);
   put('circle',{cx:a.x,cy:a.y,r:8,class:'tpe3f-pin','data-player-marker':'true'});put('circle',{cx:a.x,cy:a.y,r:2.5,class:'tpe3f-pin-core'});
  }
 }
 label(170,403,second?'廊道與查驗位置待確認':'轉盤分組據官方圖 · 出口與尺度為遊戲示意');
 return svg;
}
