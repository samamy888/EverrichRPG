import {tpeSpatialArea,tpePlanGrid} from './taoyuan-spatial-map.js';
import {svgSpaceRect} from '../engine/terminal-space.js';
import {tpeA12} from './taoyuan-transport.js';
import {aStudy} from '../a-layout.js';
import {t1WingSpace,t1BeltMap} from './taoyuan-t1-wing-panels.js';
import {t1ControlSpace} from './taoyuan-t1-control-space.js';
import {t1Control,t1DepartPoints} from './tpe-t1-journey.js';
const W=600,shift=90,wingScale=W/420;
const projectWing=p=>({x:p.x*wingScale,y:p.y});
const projectCenter=p=>({x:p.x+shift,y:p.y});
const shapes=Object.freeze({
 t1a:{d:'M55 52H530Q568 52 568 86Q568 125 530 125H55Q32 125 32 88Q32 52 55 52Z',tone:'tpe3f-dPier'},
 t1gates:{d:'M55 290H530Q568 290 568 328Q568 366 530 366H55Q32 366 32 328Q32 290 55 290Z',tone:'tpe3f-gateWalk'},
 [tpeA12]:{d:'M53 65H367L386 85V153L369 173H52L34 156V83Z',tone:'tpe-plan-mrt'},
});
export const usesTpeT1Plan=z=>z===t1Control||Object.hasOwn(shapes,z);
const unit=(value,min,max)=>Number.isFinite(value)&&Number.isFinite(min)&&Number.isFinite(max)&&max>min?Math.min(1,Math.max(0,(value-min)/(max-min))):.5;
export function tpeT1Position(zone,position,bounds){
 const space=zone===t1Control?t1ControlSpace:t1WingSpace[zone];
 if(space)return (zone===t1Control?projectCenter:projectWing)(space.project(position?.x,position?.z));
 if(zone!==tpeA12)return null;
 return {x:60+298*unit(position?.x,bounds?.minX,bounds?.maxX),y:129+21*unit(position?.z,bounds?.minZ,bounds?.maxZ)};
}
export function drawTpeT1Plan(doc,{current,position,bounds,level}={}){
 const station=level==='A12'||(!level&&current===tpeA12),height=station?202:407,width=station?420:W;
 const el=(tag,attrs,body)=>{
  const n=doc.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
  if(body)n.textContent=body;return n;
 };
 const svg=el('svg',{viewBox:'0 0 '+width+' '+height,class:'tpe3f-drawing',role:'img','aria-label':station?'機捷 A12 遊戲月台':'桃園第一航廈 3F：北 A、南 B，中央大廳與 1F 連接'});
 const put=(...args)=>svg.append(el(...args));
 const rect=(x,y,width,height,cls,rx=5)=>put('rect',{x,y,width,height,rx,class:cls});
 const txt=(x,y,copy,cls='tpe3f-small')=>put('text',{x,y,class:cls,'text-anchor':'middle','dominant-baseline':'central'},copy);
 const ink=(d,cls='tpe-plan-centreline')=>put('path',{d,class:cls,'aria-hidden':'true'});
 const ids=station?[tpeA12]:['t1a',t1Control,'t1gates'];
 rect(0,0,width,height,'tpe3f-paper',0);
 tpePlanGrid(svg,el,'tpe-t1-'+(station?'a12':'3f')+'-grid',width,height);
 if(!station){
  // Broad north/south wings and narrow central body are the official map's
  // macro silhouette, while clickable rooms remain fictional game geometry.
  put('path',{d:'M56 44H530Q579 44 579 88Q579 134 530 134H345V155H390V267H345V282H530Q579 282 579 328Q579 375 530 375H55Q21 375 21 328Q21 282 55 282H320V267H211V155H320V134H55Q21 134 21 88Q21 44 56 44Z',class:'tpe-plan-shell','aria-hidden':'true'});
 }
 for(const id of ids){
  const row=shapes[id];
  if(row)tpeSpatialArea(put,id,row.d,row.tone,current===id);
  else{
   // Draw a single selectable shape composed of the exact three floor parts.
   const d=t1ControlSpace.solids.filter(s=>s.kind==='floor').map(s=>{
    const {x,y,width:w,height:h}=svgSpaceRect(t1ControlSpace,s);return 'M'+(x+shift)+' '+y+'h'+w+'v'+h+'h-'+w+'Z';
   }).join(' ');
   tpeSpatialArea(put,id,d,'tpe-plan-security-room',current===id);
  }
 }
 if(station){txt(210,28,'機捷 A12 月台','tpe3f-band');txt(210,89,'A12 → A13 往二航','tpe3f-label');ink('M62 110H358');txt(210,188,'出口往 B2 連通區');}
 else{
  txt(300,23,'第一航廈 3F 出境','tpe3f-band');txt(554,25,'↑ 北');
  txt(300,62,'A 區候機','tpe3f-label');
  txt(300,352,'B 區候機','tpe3f-label');
  // Simplify the central game area and retain the shop as a separate label.
  // No individual security-fixture routing is needed on the overview.
  txt(300,187,'出境通關','tpe3f-label');
  const shop=t1ControlSpace.fixtures.find(p=>p.mapStoreName);
  if(shop){rect(245,215,110,19,'tpe3f-retail',4);txt(300,225,shop.mapStoreName,'tpe3f-store-name');}
  txt(300,251,'手扶梯至 1F','tpe3f-small');
  for(const [zone,gate] of [['t1a',t1DepartPoints.gateA],['t1gates',t1DepartPoints.gateB]]){
   const s=t1WingSpace[zone];
   for(const p of s.fixtures){const a=projectWing(s.project(p.x,p.z));txt(a.x,zone==='t1a'?96:310,p.id);}
   const a=projectWing(s.project(gate.x,gate.z));rect(a.x-5,a.y-5,10,10,'tpe3f-gate',2);
  }
  const s=projectWing(t1WingSpace.t1a.project(aStudy.stairX,aStudy.stairZ));
  for(const n of [-3,0,3])rect(s.x-5,s.y+n,10,1.5,'tpe3f-service-icon',0);
  const p=t1BeltMap(),a=projectWing(p.start),b=projectWing(p.end);rect(a.x,a.y,b.x-a.x,b.y-a.y,'tpe3f-services',2);
  txt(300,387,'遊戲動線 · 未測實際比例與完整登機門位置');
 }
 const pin=ids.includes(current)?tpeT1Position(current,position,bounds):null;
 if(pin){put('circle',{cx:pin.x,cy:pin.y,r:8,class:'tpe3f-pin','data-player-marker':'true'});put('circle',{cx:pin.x,cy:pin.y,r:2.5,class:'tpe3f-pin-core','aria-hidden':'true'});}
 return svg;
}
