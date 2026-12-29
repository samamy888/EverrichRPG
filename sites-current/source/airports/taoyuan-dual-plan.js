// Paired terminal overview based on the approved user sketch, from the game's
// live doorway registry. This is not a travel/navigation map of the real airport.
import {longWing,wingExtensions,wingTransferPairs} from './taoyuan-long-wings.js';
import {terminalScale,calibratedLength} from './taoyuan-scale.js';
import {galleryEntries,galleryShape} from './taoyuan-junction-gallery.js';
import {taoyuanDoors} from './taoyuan-doors.js';
import {centralBounds,centralRetailPoints} from './taoyuan-central-layout.js';
import {tpeCheckpoint,tpeCheckpointBounds} from './taoyuan-checkpoint.js';
import {tpeHallLayout} from '../tpe-hall-layout.js';
import {t1Control,t1ControlSpace,t1ControlOutline} from './taoyuan-t1-control-space.js';
import {t1WingSpace} from './taoyuan-t1-wing-panels.js';
import {t2WingSpace} from './taoyuan-t2-wing-space.js';
import {tpeSpatialArea,insetPlanShape} from './taoyuan-spatial-map.js';
// Uniform scale on both map axes, shared with the local playable wing bounds.
// The actual doors remain the anchor points: different room coordinate systems
// are joined by authored links, not by reinterpreting the local geometry.
const box=(x,y,w,h)=>[x,y,w,h];
const S=terminalScale.svgUnitsPerGameUnit,MID=245;
const wingTop={T2:38,T1:408};
const wingBox=id=>{
 const a=longWing[id],w=(a.z[1]-a.z[0])*S,h=calibratedLength(id)*S;
 return box((id==='dPier'||id==='t1a'?137:353)-w/2,wingTop[a.terminal],w,h);
};
const boundsBox=(b,y,rotated=false)=>{
 const w=S*(rotated?b.maxZ-b.minZ:b.maxX-b.minX),h=S*(rotated?b.maxX-b.minX:b.maxZ-b.minZ);
 return box(MID-w/2,y,w,h);
};
const t2JunctionY=wingTop.T2+terminalScale.T2*S/2;
const aJunctionY=wingTop.T1+(longWing.t1a.hubX-longWing.t1a.range[0])*S;
const atriumY=t2JunctionY-(.25-centralBounds.minZ)*S;
const controlY=aJunctionY-(t1ControlSpace.bounds.maxX-5.8)*S;
const atriumPlot=boundsBox(centralBounds,atriumY);
const checkPlot=boundsBox(tpeCheckpointBounds,atriumY+atriumPlot[3]+4);
const hallPlot=boundsBox(tpeHallLayout.bounds,checkPlot[1]+checkPlot[3]+4);
export const dualPlots=Object.freeze({
 dPier:wingBox('dPier'),gateWalk:wingBox('gateWalk'),
 t1a:wingBox('t1a'),t1gates:wingBox('t1gates'),
 atrium:atriumPlot,[tpeCheckpoint]:checkPlot,t2hall:hallPlot,[t1Control]:boundsBox(t1ControlSpace.bounds,controlY,true)
});
const plots=dualPlots;
export const dualPlanHeight=wingTop.T1+terminalScale.T1*S+36;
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
 const t1=terminal==='T1',svg=node('svg',{viewBox:t1?'0 388 490 '+(dualPlanHeight-388):'0 0 490 '+dualPlanHeight,class:'tpe3f-drawing',role:'img','aria-label':t1?'一航 3F：左 A、右 B，往二航連通':'桃園雙航廈 3F 遊戲地圖：上二航、下一航，D 接 A、C 接 B'});
 const put=(...a)=>svg.append(node(...a));
 const path=(d,cls,a={})=>put('path',{d,class:cls,...a});
 const rect=(x,y,width,height,cls,rx=4,a={})=>put('rect',{x,y,width,height,rx,class:cls,...a});
 const text=(x,y,copy,cls='tpe3f-small',a={})=>put('text',{x,y,class:cls,'text-anchor':'middle','dominant-baseline':'central',...a},copy);
 rect(0,0,490,dualPlanHeight,'tpe3f-paper',0);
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
  const shape=id===t1Control?t1ControlOutline.map((v,i)=>{const p=dualWingPosition(id,v);return (i?'L':'M')+p.x+' '+p.y;}).join(' ')+'Z':insetPlanShape(x,y,w,h,longWing[id]?5:8);
  tpeSpatialArea(put,id,shape,longWing[id]?'tpe3f-dPier':id===atriumId?'tpe3f-atrium':id===tpeCheckpoint?'tpe3f-control':id==='t2hall'?'tpe3f-t2hall':'tpe-plan-security-room',current===id);
 }
 for(const id of ids)for(const e of galleryEntries(id))path(galleryShape(e,(x,z)=>dualWingPosition(id,{x,z})),'tpe-plan-queue',{'pointer-events':'none','data-game-gallery':id});
 for(const id of ids.filter(id=>longWing[id])){
  const [x,y,w,h]=plots[id],row=longWing[id],project=(a,b)=>dualWingPosition(id,{x:a,z:b});
  const main0=project(row.range[0]+.5,.25),main1=project(row.range[1]-.5,.25);
  path('M'+main0.x+' '+main0.y+'L'+main1.x+' '+main1.y,'tpe-plan-centreline');
  const original=t2WingSpace[id]?.fixtures??t1WingSpace[id]?.fixtures??[];
  if(id==='t1gates'){const a=project(-9.9,-.88),b=project(9.9,.56);rect(Math.min(a.x,b.x),Math.min(a.y,b.y),Math.abs(a.x-b.x),Math.abs(a.y-b.y),'tpe3f-services',2);}
  const outsideLeft=id==='dPier'||id==='t1a';
  const labelX=outsideLeft?8:382;
  let prevLabelY=y+18;
  for(const p of [...wingExtensions[id].pieces].sort((a,b)=>project(a.x,.25).y-project(b.x,.25).y)){
   const v=project(p.x,.25);
   if(p.belt){const b=p.belt,a=project(b.minX,b.minZ),c=project(b.maxX,b.maxZ);rect(Math.min(a.x,c.x),Math.min(a.y,c.y),Math.abs(a.x-c.x),Math.abs(a.y-c.y),'tpe3f-services',2);}
   if(p.seats.length){const s=project(p.seats[0].x,p.seats[0].z);rect(s.x-4,s.y-7,8,14,'tpe3f-seat',1);}
   if(p.exhibit){const q=project(p.exhibit.point.x,p.exhibit.point.z);put('circle',{cx:q.x,cy:q.y,r:3.5,class:'tpe3f-exhibit-dot','data-exhibit':p.exhibit.point.fixtureId});}
   if(p.shop){
    const labelY=Math.max(prevLabelY+15,Math.min(y+h-10,v.y),y+26);
    prevLabelY=labelY;
    rect(labelX,labelY-6,100,12,'tpe3f-retail',2);
    path('M'+(outsideLeft?labelX+100:labelX)+' '+labelY+'L'+(outsideLeft?x:x+w)+' '+v.y,'tpe-plan-centreline');
    text(labelX+50,labelY,p.shop.mapStoreName,'tpe3f-store-name',{'data-store-zone':id,'pointer-events':'none'});
   }
  }
  for(const f of original.filter(f=>f.kind==='gate-area'||(!f.kind&&/^[AB]\d+$/.test(f.id)))){
   const v=project(f.x,f.z),gy=Math.max(y+8,Math.min(y+h-8,v.y)),gx=x+w/2;
   rect(gx-11,gy-7,22,14,'tpe3f-gate',3);text(gx,gy,f.label??f.id,'tpe3f-gate-text');
  }
  if(id==='t1a'){const a=project(8.6,4.48);rect(x-13,a.y-7,10,10,'tpe3f-service-icon',2);text(x-53,a.y-2,'A1–A3 樓梯');}
  if(id==='gateWalk'){const a=project(-9.02,-2.72);rect(labelX,a.y-6,100,12,'tpe3f-retail',2);text(labelX+50,a.y,'美妝選物','tpe3f-store-name');}
  text(x+w/2,y-8,row.letter+' 區','tpe3f-label');

 }
 if(!t1){
  const [ax,ay,aw,ah]=plots.atrium,[cx,cy,cw,ch]=plots[tpeCheckpoint],[hx,hy,hw,hh]=plots.t2hall;
  text(MID,ay+10,'中央免稅中庭','tpe3f-label');
  for(const [i,p] of centralRetailPoints.filter(p=>p.mapStoreName).entries()){rect(ax+10,ay+18+i*13,aw-20,11,'tpe3f-retail',3);text(MID,ay+23.5+i*13,p.mapStoreName,'tpe3f-store-name');}
  text(MID,cy+ch/2,'安檢／證照查驗','tpe3f-control-text');
  text(MID,hy+hh/2,'報到大廳','tpe3f-label');
  path('M245 '+(ay+ah)+'V'+cy+' M245 '+(cy+ch)+'V'+hy,'tpe3f-split');

 }
 if(t1){text(68,399,'往二航 D 區');text(422,399,'往二航 C 區');}
 const [tx,ty,tw,th]=plots[t1Control];
 text(MID,ty+22,'出境通關','tpe3f-label');
 rect(tx+6,ty+35,tw-12,18,'tpe3f-retail',3);text(MID,ty+44,'一航旅行選物','tpe3f-store-name');
 text(MID,ty+69,'手扶梯至 1F');
 const pin=ids.includes(current)?dualWingPosition(current,position):null;
 if(pin){put('circle',{cx:pin.x,cy:pin.y,r:8,class:'tpe3f-pin','data-player-marker':'true'});put('circle',{cx:pin.x,cy:pin.y,r:2.5,class:'tpe3f-pin-core'});}
 path('M'+(MID-5*S)+' '+(dualPlanHeight-23)+'H'+(MID+5*S),'tpe-plan-centreline',{'stroke-dasharray':'none'});text(MID,dualPlanHeight-10,'10 遊戲單位 · 非現場導航');
 return svg;
}
