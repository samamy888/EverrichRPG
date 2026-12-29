// Paired terminal overview based on the approved user sketch, from the game's
// live doorway registry. This is not a travel/navigation map of the real airport.
import {longWing,wingExtensions,wingTransferPairs} from './taoyuan-long-wings.js';
import {taoyuanDoors} from './taoyuan-doors.js';
import {centralBounds,centralRetailPoints} from './taoyuan-central-layout.js';
import {tpeCheckpoint,tpeCheckpointBounds} from './taoyuan-checkpoint.js';
import {tpeHallLayout} from '../tpe-hall-layout.js';
import {t1Control,t1ControlSpace} from './taoyuan-t1-control-space.js';
import {t1WingSpace} from './taoyuan-t1-wing-panels.js';
import {t2WingSpace} from './taoyuan-t2-wing-space.js';
import {tpeSpatialArea,insetPlanShape} from './taoyuan-spatial-map.js';
const box=(x,y,w,h)=>[x,y,w,h];
const plots=Object.freeze({
 dPier:box(31,38,90,340),gateWalk:box(369,38,90,340),
 t1a:box(31,408,90,340),t1gates:box(369,408,90,340),
 atrium:box(154,170,182,81),[tpeCheckpoint]:box(178,263,134,32),t2hall:box(163,305,164,34),[t1Control]:box(154,520,182,97)
});
export const dualPlanIds=Object.freeze(Object.keys(plots));
const unit=(n,a,b)=>Number.isFinite(n)?Math.max(0,Math.min(1,(n-a)/(b-a))):.5;
export function dualWingPosition(id,p){
 if(!plots[id])return null;
 const [x,y,w,h]=plots[id],row=longWing[id];
 if(row){
  const u=unit(p?.x,...row.range),v=unit(p?.z,...row.z);
  return {x:x+(id==='dPier'?v:1-v)*w,y:y+(id==='dPier'?1-u:u)*h};
 }
 if(id===atriumId)return {x:x+unit(p?.x,centralBounds.minX,centralBounds.maxX)*w,y:y+unit(p?.z,centralBounds.minZ,centralBounds.maxZ)*h};
 if(id===tpeCheckpoint||id==='t2hall'){const b=id===tpeCheckpoint?tpeCheckpointBounds:tpeHallLayout.bounds;return {x:x+unit(p?.x,b.minX,b.maxX)*w,y:y+unit(p?.z,b.minZ,b.maxZ)*h};}
 const b=t1ControlSpace.bounds;return {x:x+unit(p?.z,b.minZ,b.maxZ)*w,y:y+(1-unit(p?.x,b.minX,b.maxX))*h};
}
const atriumId='atrium';
const doorPoint=d=>d.axis==='x'?{x:d.edge,z:d.center}:{x:d.center,z:d.edge};
const pair=(from,to)=>[taoyuanDoors[from].find(p=>p.to===to),taoyuanDoors[to].find(p=>p.to===from)];
export function drawTpeDualPlan(doc,{current,position,terminal=null}={}){
 const node=(tag,attrs={},copy)=>{const n=doc.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(copy)n.textContent=copy;return n;};
 const t1=terminal==='T1',svg=node('svg',{viewBox:t1?'0 388 490 394':'0 0 490 782',class:'tpe3f-drawing',role:'img','aria-label':t1?'一航 3F：左 A、右 B，往二航連通':'桃園雙航廈 3F 遊戲地圖：上二航、下一航，D 接 A、C 接 B'});
 const put=(...a)=>svg.append(node(...a));
 const path=(d,cls,a={})=>put('path',{d,class:cls,...a});
 const rect=(x,y,width,height,cls,rx=4,a={})=>put('rect',{x,y,width,height,rx,class:cls,...a});
 const text=(x,y,copy,cls='tpe3f-small',a={})=>put('text',{x,y,class:cls,'text-anchor':'middle','dominant-baseline':'central',...a},copy);
 rect(0,0,490,782,'tpe3f-paper',0);
 // Avoid grid over the dense unified map and keep text legible on a phone.
 if(!t1)text(245,18,'T2 第二航廈','tpe3f-band');
 text(245,399,'T1 第一航廈','tpe3f-band');
 const ids=t1?['t1a',t1Control,'t1gates']:dualPlanIds;
 const connections=[['atrium','dPier'],['atrium','gateWalk'],[t1Control,'t1a'],[t1Control,'t1gates'],...wingTransferPairs];
 for(const [a,b] of connections){
  if(t1&&!ids.includes(a)&&!ids.includes(b))continue;
  const [from,to]=pair(a,b);if(!from||!to)continue;
  const p=dualWingPosition(a,doorPoint(from)),q=dualWingPosition(b,doorPoint(to));
  const d='M'+p.x+' '+p.y+'L'+q.x+' '+q.y;
  const transfer=wingTransferPairs.some(([v,w])=>v===a&&w===b);
  path(d,'tpe3f-path-under',{'data-game-link':a+':'+b});path(d,'tpe3f-path',transfer?{'data-cross-terminal':from.pair}:{});
 }
 for(const id of ids){
  const [x,y,w,h]=plots[id];
  tpeSpatialArea(put,id,insetPlanShape(x,y,w,h,10),longWing[id]?'tpe3f-dPier':id===atriumId?'tpe3f-atrium':id===tpeCheckpoint?'tpe3f-control':id==='t2hall'?'tpe3f-t2hall':'tpe-plan-security-room',current===id);
 }
 for(const id of ids.filter(id=>longWing[id])){
  const [x,y,w,h]=plots[id],row=longWing[id],project=(a,b)=>dualWingPosition(id,{x:a,z:b});
  const main0=project(row.range[0]+.5,.25),main1=project(row.range[1]-.5,.25);
  path('M'+main0.x+' '+main0.y+'L'+main1.x+' '+main1.y,'tpe-plan-centreline');
  const original=t2WingSpace[id]?.fixtures??t1WingSpace[id]?.fixtures??[];
  if(id==='t1gates'){const a=project(-9.9,-.88),b=project(9.9,.56);rect(Math.min(a.x,b.x),Math.min(a.y,b.y),Math.abs(a.x-b.x),Math.abs(a.y-b.y),'tpe3f-services',2);}
  for(const p of wingExtensions[id].pieces){
   const v=project(p.x,.25);
   if(p.belt){const b=p.belt,a=project(b.minX,b.minZ),c=project(b.maxX,b.maxZ);rect(Math.min(a.x,c.x),Math.min(a.y,c.y),Math.abs(a.x-c.x),Math.abs(a.y-c.y),'tpe3f-services',2);}
   if(p.seats.length){const s=project(p.seats[0].x,p.seats[0].z);rect(s.x-4,s.y-7,8,14,'tpe3f-seat',1);}
   if(p.shop){
    const labelY=Math.max(y+34,Math.min(y+h-10,v.y));
    rect(x+7,labelY-6,w-14,12,'tpe3f-retail',2);text(x+w/2,labelY,p.shop.mapStoreName,'tpe3f-store-name',{'data-store-zone':id,'pointer-events':'none'});
   }
  }
  for(const f of original.filter(f=>f.kind==='gate-area'||(!f.kind&&/^[AB]\d+$/.test(f.id)))){
   const v=project(f.x,f.z),gy=Math.max(y+31,Math.min(y+h-12,v.y)),gx=id==='t1gates'?x+22:id==='t1a'?x+67:x+w/2;
   rect(gx-11,gy-7,22,14,'tpe3f-gate',3);text(gx,gy,f.label??f.id,'tpe3f-gate-text');
  }
  if(id==='t1a'){const a=project(8.6,4.48);rect(x+8,a.y-7,18,14,'tpe3f-service-icon',3);text(x+28,a.y+13,'A1–A3');}
  if(id==='gateWalk'){const a=project(-9.02,-2.72);rect(x+6,a.y+9,w-12,12,'tpe3f-retail',2);text(x+w/2,a.y+15,'美妝選物','tpe3f-store-name');}
  rect(x+w/2-19,y+3,38,20,'tpe3f-paper',4);text(x+w/2,y+13,row.letter+' 區','tpe3f-label');

 }
 if(!t1){
  text(245,184,'中央免稅中庭','tpe3f-label');
  for(const [i,s] of centralRetailPoints.filter(p=>p.mapStoreName).entries()){rect(181,200+i*19,128,16,'tpe3f-retail',3);text(245,208+i*19,s.mapStoreName,'tpe3f-store-name');}
  text(245,279,'安檢／證照查驗','tpe3f-control-text');
  text(245,322,'報到大廳','tpe3f-label');
  path('M245 251V263 M245 295V305','tpe3f-split');text(76,29,'往北廊');
  text(245,383,'兩側可步行往返','tpe3f-band');
 }
 if(t1){text(76,397,'往二航 D 區');text(414,397,'往二航 C 區');}
 text(245,544,'出境通關','tpe3f-label');
 rect(174,562,142,18,'tpe3f-retail',3);text(245,571,'一航旅行選物','tpe3f-store-name');
 text(245,596,'手扶梯至 1F');
 const pin=ids.includes(current)?dualWingPosition(current,position):null;
 if(pin){put('circle',{cx:pin.x,cy:pin.y,r:8,class:'tpe3f-pin','data-player-marker':'true'});put('circle',{cx:pin.x,cy:pin.y,r:2.5,class:'tpe3f-pin-core'});}
 text(245,767,'遊戲地圖 · 比例暫估');
 return svg;
}
