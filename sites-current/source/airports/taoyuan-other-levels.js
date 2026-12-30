import {t2ArrivalSpaces} from './taoyuan-arrivals.js';
import {svgSpaceRect} from '../engine/terminal-space.js';
import {tpeSpatialArea,tpePlanGrid,insetPlanShape} from './taoyuan-spatial-map.js';
import {tpePublicDining,tpeNorthDeck,tpeSouthDeck} from './taoyuan-public-upper.js';
import {t1Rooms,t1Template,tpeArrivalLounge,tpeBaggageHall,tpeMeetingHall} from './taoyuan-journey.js';
const NS='http://www.w3.org/2000/svg';
const frames={
 [tpeBaggageHall]:['1F',216,52,174,184],
 [tpeMeetingHall]:['1F',30,52,168,184],
 [tpeArrivalLounge]:['2F',137,62,146,176],
 garden:['4F',222,77,173,136],
 [tpePublicDining]:['4F',25,77,173,136],
 [tpeNorthDeck]:['5F',25,76,173,145],
 [tpeSouthDeck]:['5F',222,76,173,145],
};
const headings={'1F':'1F 入境提領・接機','2F':'2F 入境走廊','4F':'4F 公共餐飲與空中花園','5F':'5F 北側與南側觀景台'};
const norm=(v,a,b)=>Number.isFinite(v)&&Number.isFinite(a)&&Number.isFinite(b)&&b>a?Math.max(0,Math.min(1,(v-a)/(b-a))):.5;
export function tpeOtherLevelPosition(current,position,bounds,level){
 const f=Object.hasOwn(frames,current)?frames[current]:null;
 if(!f||f[0]!==level)return null;
 if(t2ArrivalSpaces[current])return t2ArrivalSpaces[current].project(position?.x,position?.z);
 const [,x,y,w,h]=f;
 return {x:x+15+(w-30)*norm(position?.x,bounds?.minX,bounds?.maxX),y:y+33+(h-48)*norm(position?.z,bounds?.minZ,bounds?.maxZ)};
}
export function drawTpeOtherLevel(doc,{current,position,bounds,level,t1=false}={}){
 if(t1)current=t1Template(current);
 if(!Object.hasOwn(headings,level))return null;
 const node=(tag,attrs={},copy)=>{const n=doc.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(copy)n.textContent=copy;return n;};
 const svg=node('svg',{viewBox:'0 0 420 289',class:'tpe3f-drawing',role:'img','aria-label':(t1?'桃園第一航廈 ':'桃園第二航廈 ')+headings[level]+'，遊戲動線示意'});
 const put=(...args)=>svg.append(node(...args));
 const rect=(x,y,width,height,cls,rx=5)=>put('rect',{x,y,width,height,rx,class:cls});
 const text=(x,y,copy,cls='tpe3f-small')=>put('text',{x,y,class:cls,'text-anchor':'middle','dominant-baseline':'central'},copy);
 const path=(d,cls)=>put('path',{d,class:cls});
 const circ=(cx,cy,r,cls)=>put('circle',{cx,cy,r,class:cls});
 const outlines={
  [tpeBaggageHall]:'M216 52H390V236H216Z',
  [tpeMeetingHall]:'M30 52H198V236H30Z',
  [tpeArrivalLounge]:'M150 62H270V94H367V126H289V166H370V206H267V239H146V207H58V166H130V126H58V94H150Z',
  garden:'M251 78H391V195L372 213H220V112Z',
  [tpeNorthDeck]:'M29 93L52 76H193V202L172 222H26Z',
  [tpeSouthDeck]:'M226 76H367L397 94V217H246L222 195Z',
 };
 const room=(id,theme='')=>{const [,x,y,w,h]=frames[id];tpeSpatialArea(put,t1?t1Rooms[id]:id,outlines[id]??insetPlanShape(x,y,w,h),theme,current===id);};
 const routes=d=>{path(d,'tpe3f-path-under');path(d,'tpe3f-path');};
 rect(0,0,420,289,'tpe3f-paper',0);tpePlanGrid(svg,node,'tpe-upper-grid',420,289);text(210,28,(t1?'一航 ':'')+headings[level],'tpe3f-label');
 // Sketch the authored passenger areas; these are not measured dimensions.
 if(level==='1F'){
  routes('M198 144H216');room(tpeMeetingHall,'tpe3f-t2hall');room(tpeBaggageHall,'tpe3f-terminal');
  const claim=t2ArrivalSpaces[tpeBaggageHall],meet=t2ArrivalSpaces[tpeMeetingHall];
  for(const belt of claim.solids.filter(s=>s.kind==='belt')){
   const a=svgSpaceRect(claim,belt);rect(a.x,a.y,a.width,a.height,'tpe3f-seat',5);
   const p=claim.project(belt.x,belt.z);text(p.x,p.y,belt.label,'tpe-plan-tiny');
  }
  for(const f of meet.solids.filter(s=>s.kind==='desk'||s.kind==='seat')){
   const a=svgSpaceRect(meet,f);rect(a.x,a.y,a.width,a.height,f.kind==='seat'?'tpe3f-seat':'tpe3f-services',2);
  }
  text(114,63,'公共接機大廳','tpe3f-label');text(303,63,'行李提領','tpe3f-label');
  for(const f of meet.fixtures.filter(f=>f.id.startsWith('meeting-'))){const q=meet.project(f.x,f.z);circ(q.x,q.y,4,'tpe3f-service-icon');text(q.x,q.y-8,f.label,'tpe-plan-tiny');}
  text(114,226,'計程車・接機資訊');
  text(303,247,'1–6 轉盤及側邊區');text(210,152,'←','tpe3f-switch');text(114,247,'遊戲接機區');
 }else if(level==='2F'){
  const space=t2ArrivalSpaces[tpeArrivalLounge],floors=space.solids.filter(s=>s.kind==='floor');
  const shape=floors.map(s=>{const a=svgSpaceRect(space,s);return 'M'+a.x+' '+a.y+'h'+a.width+'v'+a.height+'h-'+a.width+'Z';}).join(' ');
  tpeSpatialArea(put,tpeArrivalLounge,shape,'tpe3f-t2hall',current===tpeArrivalLounge);
  for(const p of space.paths){const a=space.project(p.x,p.z),b=space.project(p.toX,p.toZ);path('M'+a.x+' '+a.y+'L'+b.x+' '+b.y,'tpe-plan-centreline');}
  for(const b of space.solids.filter(s=>s.kind==='walkway')){const q=svgSpaceRect(space,b);put('rect',{...q,rx:1,class:'tpe3f-services','data-arrival-walkway':b.id});}
  for(const f of space.fixtures){
   const q=space.project(f.x,f.z);
   if(f.id==='admit')continue;
   if(f.id==='entry'){circ(q.x,q.y,4,'tpe3f-service-icon');text(q.x,q.y-9,'下機');}
   else text(q.x,q.y+9,'往 1F','tpe3f-small');
  }
  text(210,127,'中央入境走道','tpe3f-label');text(210,166,'遊戲查驗');
  text(210,255,'沿兩側長廊及中央走道步行');
 }else if(level==='4F'){
  room(tpePublicDining,'tpe3f-t2hall');room('garden','tpe3f-atrium');
  text(111,100,'公共餐飲','tpe3f-label');text(111,125,'二航餐飲櫃');text(309,100,'空中花園','tpe3f-label');
  text(111,142,'管制區外');text(309,142,'C 區管制區內');
  routes('M58 174H166 M254 176Q254 156 272 156H344Q363 156 363 176Q363 194 345 194H272Q254 194 254 176');
  text(111,241,'往 5F 南、北觀景台');text(309,241,'回 3F 候機區');
 }else{
  room(tpeNorthDeck,'tpe3f-t2hall');room(tpeSouthDeck,'tpe3f-t2hall');
  text(111,103,'北側觀景台','tpe3f-label');text(309,103,'南側觀景台','tpe3f-label');
  text(111,150,'海岸・風機');text(309,150,'遠端機坪');
  path('M49 175H173 M246 175H370','tpe3f-control-line');
  text(210,247,'兩側各自返回 4F 公共餐飲區');
 }
 const marker=tpeOtherLevelPosition(current,position,bounds,level);
 if(marker){put('circle',{cx:marker.x,cy:marker.y,r:7.5,class:'tpe3f-pin','data-player-marker':'true'});circ(marker.x,marker.y,2.5,'tpe3f-pin-core');}
 text(210,274,t1&&level==='2F'?'遊戲動線・入境查驗位置待確認':'遊戲示意・非現場導航','tpe3f-band');
 return svg;
}
