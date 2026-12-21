import {tpeSpatialArea,tpePlanGrid} from './taoyuan-spatial-map.js';
import {svgSpaceRect} from '../engine/terminal-space.js';
import {tpeA12} from './taoyuan-transport.js';
import {aStudy} from '../a-layout.js';
import {t1WingSpace,t1BeltMap} from './taoyuan-t1-wing-panels.js';
import {t1ControlSpace} from './taoyuan-t1-control-space.js';
import {t1Control,t1DepartPoints} from './tpe-t1-journey.js';
const shapes=Object.freeze({
 t1a:{d:'M44 52H369Q387 52 387 70V108L359 125H255L175 125H57L32 110V72Z',tone:'tpe3f-dPier'},
 t1gates:{d:'M47 290H373L388 310V346L370 366H52L33 348V310Z',tone:'tpe3f-gateWalk'},
 [tpeA12]:{d:'M53 65H367L386 85V153L369 173H52L34 156V83Z',tone:'tpe-plan-mrt'},
});
export const usesTpeT1Plan=z=>z===t1Control||Object.hasOwn(shapes,z);
const unit=(value,min,max)=>Number.isFinite(value)&&Number.isFinite(min)&&Number.isFinite(max)&&max>min?Math.min(1,Math.max(0,(value-min)/(max-min))):.5;
export function tpeT1Position(zone,position,bounds){
 const space=zone===t1Control?t1ControlSpace:t1WingSpace[zone];
 if(space)return space.project(position?.x,position?.z);
 if(zone!==tpeA12)return null;
 return {x:60+298*unit(position?.x,bounds?.minX,bounds?.maxX),y:129+21*unit(position?.z,bounds?.minZ,bounds?.maxZ)};
}
export function drawTpeT1Plan(doc,{current,position,bounds,level}={}){
 const station=level==='A12'||(!level&&current===tpeA12),height=station?202:407;
 const el=(tag,attrs,body)=>{
  const n=doc.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
  if(body)n.textContent=body;return n;
 };
 const svg=el('svg',{viewBox:'0 0 420 '+height,class:'tpe3f-drawing',role:'img','aria-label':station?'機捷 A12 遊戲月台':'桃園第一航廈 3F：北 A、南 B，中央大廳與 1F 連接'});
 const put=(...args)=>svg.append(el(...args));
 const rect=(x,y,width,height,cls,rx=5)=>put('rect',{x,y,width,height,rx,class:cls});
 const txt=(x,y,copy,cls='tpe3f-small')=>put('text',{x,y,class:cls,'text-anchor':'middle','dominant-baseline':'central'},copy);
 const ink=(d,cls='tpe-plan-centreline')=>put('path',{d,class:cls,'aria-hidden':'true'});
 const ids=station?[tpeA12]:['t1a',t1Control,'t1gates'];
 rect(0,0,420,height,'tpe3f-paper',0);
 tpePlanGrid(svg,el,'tpe-t1-'+(station?'a12':'3f')+'-grid',420,height);
 for(const id of ids){
  const row=shapes[id];
  if(row)tpeSpatialArea(put,id,row.d,row.tone,current===id);
  else{
   // Draw a single selectable shape composed of the exact three floor parts.
   const d=t1ControlSpace.solids.filter(s=>s.kind==='floor').map(s=>{
    const {x,y,width:w,height:h}=svgSpaceRect(t1ControlSpace,s);return 'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z';
   }).join(' ');
   tpeSpatialArea(put,id,d,'tpe-plan-security-room',current===id);
  }
 }
 if(station){txt(210,28,'機捷 A12 月台','tpe3f-band');txt(210,89,'A12 → A13 往二航','tpe3f-label');ink('M62 110H358');txt(210,188,'出口往 B2 連通區');}
 else{
  txt(210,27,'第一航廈 3F 出境','tpe3f-band');txt(376,31,'↑ 北');
  txt(107,71,'A 區候機','tpe3f-label');txt(309,71,'北翼');
  txt(107,348,'B 區候機','tpe3f-label');txt(309,348,'南翼');
  for(const q of t1ControlSpace.paths){
   const a=t1ControlSpace.project(q.x,q.z),b=t1ControlSpace.project(q.toX,q.toZ);
   ink('M'+a.x+' '+a.y+'L'+b.x+' '+b.y);
  }
  for(const s of t1ControlSpace.solids.filter(s=>s.kind==='fixture')){
   const g=svgSpaceRect(t1ControlSpace,s);rect(g.x,g.y,g.width,g.height,'tpe3f-services',2);
  }
  for(const item of t1ControlSpace.fixtures){
   const a=t1ControlSpace.project(item.x,item.z);
   txt(a.x,a.y-13,item.mapStoreName??(item.id.endsWith('screen')?'出境安檢':'證照查驗'),'tpe3f-small');
  }
  for(const p of t1ControlSpace.portals.filter(p=>p.escalator)){
   const a=t1ControlSpace.projectPortal(p,-1.8);rect(a.x-5,a.y-5,10,10,'tpe3f-service-icon',1);
  }
  txt(162,246,'手扶梯至 1F');
  for(const [zone,gate] of [['t1a',t1DepartPoints.gateA],['t1gates',t1DepartPoints.gateB]]){
   const s=t1WingSpace[zone];
   for(const p of s.fixtures){const a=s.project(p.x,p.z);txt(a.x,a.y+15,p.id);}
   const a=s.project(gate.x,gate.z);rect(a.x-5,a.y-5,10,10,'tpe3f-gate',2);
  }
  const s=t1WingSpace.t1a.project(aStudy.stairX,aStudy.stairZ);
  for(const n of [-3,0,3])rect(s.x-5,s.y+n,10,1.5,'tpe3f-service-icon',0);
  const p=t1BeltMap();rect(p.start.x,p.start.y,p.end.x-p.start.x,p.end.y-p.start.y,'tpe3f-services',2);
  txt(210,387,'遊戲動線 · 未測實際比例與完整登機門位置');
 }
 const pin=ids.includes(current)?tpeT1Position(current,position,bounds):null;
 if(pin){put('circle',{cx:pin.x,cy:pin.y,r:8,class:'tpe3f-pin','data-player-marker':'true'});put('circle',{cx:pin.x,cy:pin.y,r:2.5,class:'tpe3f-pin-core','aria-hidden':'true'});}
 return svg;
}
