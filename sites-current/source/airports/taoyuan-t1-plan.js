import {tpeSpatialArea,tpePlanGrid} from './taoyuan-spatial-map.js';
import {tpeA12} from './taoyuan-transport.js';
import {aBounds,aStudy} from '../a-layout.js';
import {bBounds,belt} from '../b-concourse.js';
import {t1Control,t1DepartPoints} from './tpe-t1-journey.js';
// Game schematic only. Keep floor connections and wing order, not measured positions.
const sections=Object.freeze({
 t1gates:{d:'M49 62H369L386 78V130L367 148H51L34 130V81Z',tone:'tpe3f-dPier',plot:[66,90,350,141]},
 [t1Control]:{d:'M146 145H274V164H297V240H275V264H146V242H124V164H146Z',tone:'tpe-plan-security-room',plot:[135,151,275,257]},
 t1a:{d:'M49 258H369L386 276V330L367 348H52L34 330V278Z',tone:'tpe3f-gateWalk',plot:[65,285,352,341]},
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
 const svg=el('svg',{viewBox:'0 0 420 '+height,class:'tpe3f-drawing',role:'img','aria-label':station?'機捷 A12 遊戲月台，往一航報到大廳或搭車到二航':'桃園第一航廈 3F 遊戲地圖：登機手扶梯、出境安檢與 A、B 區遊戲登機門'});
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
  // Draw the same stair, belt and boarding targets used by collision and interaction.
  const a=p=>tpeT1Position('t1a',p,aBounds),b=p=>tpeT1Position('t1gates',p,bBounds);
  const stair=a({x:aStudy.stairX,z:aStudy.stairZ});
  const gateA=a(t1DepartPoints.gateA),gateB=b(t1DepartPoints.gateB);
  const beltStart=b({x:belt.minX,z:belt.minZ}),beltEnd=b({x:belt.maxX,z:belt.maxZ});
  txt(105,79,'B 區候機','tpe3f-label');txt(285,79,'步道旁往遊戲登機門');
  rect(beltStart.x,beltStart.y,beltEnd.x-beltStart.x,beltEnd.y-beltStart.y,'tpe3f-services',2);
  txt(205,99,'電動步道 →');
  ink('M257 148V258 M138 204H257 M66 125H'+gateB.x+'V'+gateB.y);
  txt(105,274,'A 區候機','tpe3f-label');txt(286,274,'A1–A3 下層候機室');
  ink('M65 300H'+stair.x+'V'+gateA.y+'H'+gateA.x);
  for(const dy of [-4,0,4])rect(stair.x-9,stair.y+dy,18,2,'tpe3f-service-icon',0);
  txt(181,324,'沿藍燈廊道走到樓梯 ↓');
  for(const {x,y} of [gateA,gateB]){
   rect(x-6,y-6,12,12,'tpe3f-gate',2);
   txt(x+29,y,'登機');
  }
  txt(207,184,'安檢 → 證照查驗');
  for(const y of [189,221])txt(136,y,'←');
  txt(201,225,'手扶梯下 1F');
  txt(210,370,'遊戲動線 · 非實測比例','tpe3f-band');
 }
 const pin=ids.includes(current)?tpeT1Position(current,position,bounds):null;
 if(pin){
  put('circle',{cx:pin.x,cy:pin.y,r:8,class:'tpe3f-pin','data-player-marker':'true'});
  put('circle',{cx:pin.x,cy:pin.y,r:2.5,class:'tpe3f-pin-core','aria-hidden':'true'});
 }
 return svg;
}
