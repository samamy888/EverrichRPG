import {taoyuanT1PublicSpaces,taoyuanT1PublicRooms,t1PublicB1,t1PublicB2,t1Public4F} from './taoyuan-t1-public-levels.js';
import {tpeSpatialArea,tpePlanGrid} from './taoyuan-spatial-map.js';
import {svgSpaceRect} from '../engine/terminal-space.js';
export const t1PublicByFloor=Object.freeze({B1:t1PublicB1,B2:t1PublicB2,'4F':t1Public4F});
export function drawT1PublicLevel(doc,{current,position,level}){
 const id=t1PublicByFloor[level],s=taoyuanT1PublicSpaces[id],room=taoyuanT1PublicRooms[id];
 const el=(tag,attrs,copy)=>{
  const n=doc.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
  if(copy)n.textContent=copy;return n;
 };
 const svg=el('svg',{viewBox:'0 -35 487 440',role:'img',class:'tpe3f-drawing','aria-label':room.title+' 遊戲地圖'});
 const put=(...args)=>svg.append(el(...args));
 function text(p,copy,cls='tpe3f-small'){
  put('text',{x:p.x,y:p.y,'text-anchor':'middle','dominant-baseline':'central',class:cls},copy);
 }
 put('rect',{x:0,y:-35,width:487,height:440,class:'tpe3f-paper'});
 tpePlanGrid(svg,el,'t1-public-'+level,487,420);
 const d=s.solids.filter(o=>o.kind==='floor').map(o=>{
  const {x,y,width:w,height:h}=svgSpaceRect(s,o);return 'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z';
 }).join(' ');
 tpeSpatialArea(put,id,d,'tpe3f-t2hall',id===current);
 for(const o of s.solids.filter(o=>['counter','seat','public-info'].includes(o.kind))){
  put('rect',{...svgSpaceRect(s,o),rx:3,class:o.kind==='seat'?'tpe3f-seat':'tpe3f-services'});
 }
 for(const point of s.fixtures)text(s.project(point.x,point.z),point.label);
 text({x:243,y:-14},room.title,'tpe3f-band');
 text({x:243,y:390},'遊戲可走範圍 · 開口與尺度待核對');
 if(id===current&&Number.isFinite(position?.x)&&Number.isFinite(position?.z)){
  const q=s.project(position.x,position.z);
  put('circle',{cx:q.x,cy:q.y,r:8,class:'tpe3f-pin','data-player-marker':'true'});put('circle',{cx:q.x,cy:q.y,r:2.5,class:'tpe3f-pin-core'});
 }
 return svg;
}
