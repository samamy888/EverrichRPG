import {tpeSpatialArea,tpePlanGrid} from './taoyuan-spatial-map.js';
import {tpeA12} from './taoyuan-transport.js';
import {t1Control} from './tpe-t1-journey.js';
// Game schematic only. Keep floor connections and wing order, not measured positions.
const sections=Object.freeze({
 t1a:{d:'M49 62H369L386 78V130L367 148H51L34 130V81Z',tone:'tpe3f-dPier',plot:[66,118,350,133]},
 [t1Control]:{d:'M146 145H274V164H297V240H275V264H146V242H124V164H146Z',tone:'tpe-plan-security-room',plot:[151,204,268,231]},
 t1gates:{d:'M49 258H369L386 276V330L367 348H52L34 330V278Z',tone:'tpe3f-gateWalk',plot:[65,316,352,335]},
 [tpeA12]:{d:'M53 65H367L386 85V153L369 173H52L34 156V83Z',tone:'tpe-plan-mrt',plot:[60,129,358,150]}
});
export const usesTpeT1Plan=zone=>Object.hasOwn(sections,zone);
const unit=(value,min,max)=>Number.isFinite(value)&&Number.isFinite(min)&&Number.isFinite(max)&&max>min?Math.min(1,Math.max(0,(value-min)/(max-min))):.5;
export function tpeT1Position(zone,position,bounds){
 if(!usesTpeT1Plan(zone))return null;
 const {plot:[x0,y0,x1,y1]}=sections[zone];
 const a=unit(position?.x,bounds?.minX,bounds?.maxX);
 const b=unit(position?.z,bounds?.minZ,bounds?.maxZ);
 return {x:x0+(x1-x0)*a,y:y0+(y1-y0)*b};
}
export function drawTpeT1Plan(doc,{current,position,bounds,level}={}){
 const station=level==='A12'||(!level&&current===tpeA12),height=station?202:385;
 const el=(tag,attrs,body)=>{
  const n=doc.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
  if(body)n.textContent=body;
  return n;
 };
 const svg=el('svg',{viewBox:'0 0 420 '+height,class:'tpe3f-drawing',role:'img','aria-label':station?'機捷 A12 遊戲月台，往一航報到大廳或搭車到二航':'桃園第一航廈 3F 遊戲地圖：一樓電梯、出境安檢與 A、B 區遊戲登機門'});
 const put=(...args)=>svg.append(el(...args));
 const rect=(x,y,width,height,cls,rx=5)=>put('rect',{x,y,width,height,rx,class:cls});
 const txt=(x,y,copy,cls='tpe3f-small')=>put('text',{x,y,class:cls,'text-anchor':'middle','dominant-baseline':'central'},copy);
 const ink=(d,cls='tpe-plan-centreline')=>put('path',{d,class:cls,'aria-hidden':'true'});
 rect(0,0,420,height,'tpe3f-paper',0);
 tpePlanGrid(svg,el,'tpe-t1-'+(station?'a12':'3f')+'-grid',420,height);
 const ids=station?[tpeA12]:['t1a',t1Control,'t1gates'];
 for(const id of ids){const {d,tone}=sections[id];tpeSpatialArea(put,id,d,tone,current===id);}
 if(station){
  txt(210,28,'機捷 A12 月台','tpe3f-band');
  txt(210,89,'A12 → A13 往二航','tpe3f-label');
  ink('M62 110H358');
  txt(210,188,'出口往一航 1F 報到大廳');
 }else{
  txt(210,27,'第一航廈 3F 出境','tpe3f-band');
  ink('M50 119H370 M210 131V164 M210 241V283 M48 321H372');
  for(const [zone,label,y] of [['t1a','A 區候機',89],['t1gates','B 區候機',285]]){
   txt(106,y,label,'tpe3f-label');txt(293,y,label[0]+' 區遊戲登機門');
   for(const x of [67,88,109,131,153,236,258,280,302,324,346])rect(x,y+13,9,6,'tpe3f-seat',1);
  }
  txt(210,177,'出境安檢','tpe3f-label');txt(210,197,'安檢 → 證照查驗');
  rect(137,216,24,19,'tpe3f-service-icon',3);txt(149,225,'升','tpe3f-gate-text');txt(209,232,'電梯下 1F');
  txt(210,370,'遊戲動線 · 非實測比例','tpe3f-band');
 }
 const pin=ids.includes(current)?tpeT1Position(current,position,bounds):null;
 if(pin){
  put('circle',{cx:pin.x,cy:pin.y,r:8,class:'tpe3f-pin','data-player-marker':'true'});
  put('circle',{cx:pin.x,cy:pin.y,r:2.5,class:'tpe3f-pin-core','aria-hidden':'true'});
 }
 return svg;
}
