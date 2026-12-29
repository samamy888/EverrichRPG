import {svgSpaceRect} from '../engine/terminal-space.js';
import {t2UpperMapLayout,t2SpecialUpperProject} from './taoyuan-public-stack.js';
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
 const heading=titleByFloor[level],w=level==='4F'?660:420,h=level==='4F'?510:level==='5F'?395:286;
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
 if(level==='4F'){
  // Relative outline of the underlying 3F game layout, not a walkable floor.
  put('path',{d:'M42 56H106V149H142V109H510V149H550V56H628V215H550V181H510V218H519V469H141V218H142V181H106V215H42Z',class:'tpe-4f-context','aria-hidden':'true'});
  text({x:330,y:99},'中央免稅中庭上層','tpe3f-band');
  text({x:330,y:232},'公共餐飲（3F 報到大廳上方）','tpe3f-label');
  text({x:330,y:474},'公共區與候機區分開 · 各自返回 3F','tpe3f-small');
 }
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
    const shift=p.kind==='escalator'?-13:level==='5F'?-11:level==='4F'?-11:q.y>=198?-10:11;
    text({x:q.x,y:q.y+shift},p.label);
   } else if(level==='B1'&&p.id==='b1-directory')text({x:q.x-22,y:q.y+16},'導覽');
   else if(level==='B1'&&p.id==='rest')text({x:q.x+32,y:q.y-9},p.label);
   else if(level==='5F'&&p.kind==='info')text({x:q.x+(id===tpeNorthDeck?-35:35),y:q.y-12},'導覽');
   else if(level==='4F'&&p.kind==='info')text({x:q.x+12,y:q.y-12},'導覽');
   else if(p.kind==='shop')text(q,p.label,'tpe3f-store-name');
   else text(q,p.label,'tpe3f-small tpe-map-service-label');
  }
  if(level==='5F')text(s.project(0,-.35),id===tpeNorthDeck?'北側':'南側','tpe3f-label');
  if(id===current&&Number.isFinite(position?.x)&&Number.isFinite(position?.z))marker(s.project(position.x,position.z));
 }
 if(level==='4F'){
  for(const [id,m,label,sub] of [['atriumDeck',t2UpperMapLayout.deck,'中庭上層','下行手扶梯回中庭'],['garden',t2UpperMapLayout.garden,'空中花園','回 3F 候機區']]){
   tpeSpatialArea(put,id,insetPlanShape(m.originX,m.originY,m.width,m.height,4),'tpe3f-atrium',id===current);
   text({x:m.originX+m.width/2,y:m.originY+13},label,'tpe3f-label');
   text({x:m.originX+m.width/2,y:m.originY+m.height-12},sub);
   if(id==='atriumDeck')put('path',{d:`M${m.originX+6} ${m.originY+m.height-2}H${m.originX+m.width-6}`,class:'tpe-plan-glass'});
   if(current===id&&Number.isFinite(position?.x)&&Number.isFinite(position?.z))marker(t2SpecialUpperProject(id,position));
  }
 }
 text({x:w/2,y:h-18},'遊戲空間示意・未量測現場比例','tpe3f-band');
 return svg;
}
