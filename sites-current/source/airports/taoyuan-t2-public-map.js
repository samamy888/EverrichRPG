import {svgSpaceRect} from '../engine/terminal-space.js';
import {insetPlanShape,tpePlanGrid,tpeSpatialArea} from './taoyuan-spatial-map.js';
import {t2PublicB1,t2PublicB2,tpePublicDining,tpeNorthDeck,tpeSouthDeck,taoyuanT2PublicSpaces} from './taoyuan-public-upper.js';

export const t2PublicByFloor=Object.freeze({
 B1:[t2PublicB1], B2:[t2PublicB2], '4F':[tpePublicDining], '5F':[tpeNorthDeck,tpeSouthDeck]
});
export const t2PublicMapAreas=level=>level==='4F'?[...t2PublicByFloor[level],'atriumDeck','garden']:t2PublicByFloor[level]??[];
const titleByFloor=Object.freeze({
 B1:'二航 B1 地下公共通道',
 B2:'二航 B2 餐飲與機捷連通',
 '4F':'二航 4F 中庭・公共餐飲・空中花園',
 '5F':'二航 5F 北側與南側觀景台'
});
const normalize=(v,min,max)=>Number.isFinite(v)&&Number.isFinite(min)&&Number.isFinite(max)&&max>min?
 Math.max(0,Math.min(1,(v-min)/(max-min))):.5;

export function drawT2PublicLevel(doc,{current,position,bounds,level}={}){
 if(!Object.hasOwn(t2PublicByFloor,level))return null;
 const heading=titleByFloor[level],w=level==='4F'?568:420,h=level==='5F'?395:286;
 const make=(tag,attrs={},copy)=>{
  const n=doc.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
  if(copy)n.textContent=copy;
  return n;
 };
 const svg=make('svg',{viewBox:`0 0 ${w} ${h}`,class:'tpe3f-drawing',role:'img','aria-label':heading+'，遊戲動線示意'});
 const put=(...a)=>svg.append(make(...a));
 const text=(p,copy,cls='tpe3f-small')=>put('text',{x:p.x,y:p.y,class:cls,'text-anchor':'middle','dominant-baseline':'central'},copy);
 const rect=(r,cls)=>put('rect',{...r,rx:2,class:cls});
 const marker=p=>{
  put('circle',{cx:p.x,cy:p.y,r:7.5,class:'tpe3f-pin','data-player-marker':'true'});
  put('circle',{cx:p.x,cy:p.y,r:2.5,class:'tpe3f-pin-core'});
 };
 put('rect',{x:0,y:0,width:w,height:h,class:'tpe3f-paper'});
 tpePlanGrid(svg,make,'t2-public-grid-'+level,w,h);
 text({x:w/2,y:24},heading,'tpe3f-label');
 for(const id of t2PublicByFloor[level]){
  const s=taoyuanT2PublicSpaces[id];
  const d=s.solids.filter(o=>o.kind==='floor').map(o=>{
   const {x,y,width,height}=svgSpaceRect(s,o);
   return `M${x} ${y}h${width}v${height}h-${width}Z`;
  }).join(' ');
  tpeSpatialArea(put,id,d,'tpe3f-t2hall',id===current);
  for(const path of s.paths){
   const a=s.project(path.x,path.z),b=s.project(path.toX,path.toZ);
   put('path',{d:`M${a.x} ${a.y}L${b.x} ${b.y}`,class:'tpe-plan-centreline'});
  }
  for(const o of s.solids){
   const kind={seat:'tpe3f-seat',table:'tpe3f-seat',counter:'tpe3f-services','public-info':'tpe3f-services'}[o.kind];
   if(kind)rect(svgSpaceRect(s,o),kind);
  }
  if(level==='4F')text(s.project(.1,-.6),'中庭挑空');
  for(const p of s.fixtures){
   const q=s.project(p.x,p.z);
   if(p.kind==='transport'||p.kind==='lift'||p.kind==='escalator'){
    if(p.kind==='escalator'){
     put('rect',{x:q.x-7,y:q.y-7,width:14,height:14,rx:3,class:'tpe3f-service-icon'});
     put('path',{d:`M${q.x-4} ${q.y+3}h3v-3h3v-3h3`,class:'tpe3f-icon-line'});
    }
    else put('circle',{cx:q.x,cy:q.y,r:4,class:'tpe3f-services'});
    const shift=p.kind==='escalator'?-13:level==='5F'?-11:q.y>=198?-10:11;
    text({x:q.x,y:q.y+shift},p.label);
   } else if(level==='B1'&&p.id==='b1-directory')text({x:q.x-22,y:q.y+16},'導覽');
   else if(level==='B1'&&p.id==='rest')text({x:q.x+32,y:q.y-9},p.label);
   else if(level==='5F'&&p.kind==='info')text({x:q.x+(id===tpeNorthDeck?-35:35),y:q.y-12},'導覽');
   else if(level==='4F'&&p.kind==='info')text({x:q.x+12,y:q.y-12},'導覽');
   else text(q,p.label);
  }
  if(level==='5F')text(s.project(0,-.35),id===tpeNorthDeck?'北側':'南側','tpe3f-label');
  if(id===current&&Number.isFinite(position?.x)&&Number.isFinite(position?.z))marker(s.project(position.x,position.z));
 }
 if(level==='4F'){
  // Same floor, separate game rooms. No same-floor pedestrian link is implied.
  tpeSpatialArea(put,'atriumDeck',insetPlanShape(417,48,131,92),'tpe3f-atrium','atriumDeck'===current);
  text({x:482,y:64},'4F 中庭','tpe3f-label');
  text({x:482,y:85},'電扶梯回 3F 中庭');
  put('path',{d:'M433 104H530',class:'tpe-plan-glass'});
  if(current==='atriumDeck'&&Number.isFinite(position?.x)&&Number.isFinite(position?.z)){
   marker({x:431+103*normalize(position.x,bounds?.minX,bounds?.maxX),y:112+15*normalize(position.z,bounds?.minZ,bounds?.maxZ)});
  }
  tpeSpatialArea(put,'garden',insetPlanShape(417,154,131,96),'tpe3f-atrium','garden'===current);
  text({x:482,y:172},'空中花園','tpe3f-label');
  text({x:482,y:193},'獨立遊戲區域');
  text({x:482,y:210},'往 3F 候機區');
  if(current==='garden'&&Number.isFinite(position?.x)&&Number.isFinite(position?.z)){
   marker({x:429+107*normalize(position.x,bounds?.minX,bounds?.maxX),y:222+16*normalize(position.z,bounds?.minZ,bounds?.maxZ)});
  }
 }
 text({x:w/2,y:h-18},'遊戲空間示意・未量測現場比例','tpe3f-band');
 return svg;
}
