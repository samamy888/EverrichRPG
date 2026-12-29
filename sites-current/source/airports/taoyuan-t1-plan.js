import {drawTpeDualPlan,dualWingPosition} from './taoyuan-dual-plan.js';
import {tpeSpatialArea,tpePlanGrid} from './taoyuan-spatial-map.js';
import {tpeA12} from './taoyuan-transport.js';
import {t1Control} from './tpe-t1-journey.js';
export const usesTpeT1Plan=z=>[t1Control,'t1a','t1gates',tpeA12].includes(z);
const unit=(v,a,b)=>Number.isFinite(v)&&Number.isFinite(a)&&Number.isFinite(b)&&b>a?Math.min(1,Math.max(0,(v-a)/(b-a))):.5;
export function tpeT1Position(zone,position,bounds){
 if(['t1a','t1gates',t1Control].includes(zone))return dualWingPosition(zone,position);
 if(zone!==tpeA12)return null;
 return {x:60+298*unit(position?.x,bounds?.minX,bounds?.maxX),y:129+21*unit(position?.z,bounds?.minZ,bounds?.maxZ)};
}
export function drawTpeT1Plan(doc,{current,position,bounds,level}={}){
 if(!(level==='A12'||(!level&&current===tpeA12)))return drawTpeDualPlan(doc,{current,position,terminal:'T1'});
 const el=(tag,attrs,copy)=>{
  const n=doc.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
  if(copy)n.textContent=copy;return n;
 };
 const svg=el('svg',{viewBox:'0 0 420 202',class:'tpe3f-drawing',role:'img','aria-label':'機捷 A12 遊戲月台'});
 const put=(...a)=>svg.append(el(...a));
 const text=(x,y,copy,cls='tpe3f-small')=>put('text',{x,y,class:cls,'text-anchor':'middle','dominant-baseline':'central'},copy);
 put('rect',{width:420,height:202,class:'tpe3f-paper'});tpePlanGrid(svg,el,'tpe-t1-a12-grid',420,202);
 tpeSpatialArea(put,tpeA12,'M53 65H367L386 85V153L369 173H52L34 156V83Z','tpe-plan-mrt',current===tpeA12);
 text(210,28,'機捷 A12 月台','tpe3f-band');text(210,89,'A12 → A13 往二航','tpe3f-label');
 put('path',{d:'M62 110H358',class:'tpe-plan-centreline'});text(210,188,'出口往 B2 連通區');
 const pin=current===tpeA12?tpeT1Position(current,position,bounds):null;
 if(pin){put('circle',{cx:pin.x,cy:pin.y,r:8,class:'tpe3f-pin','data-player-marker':'true'});put('circle',{cx:pin.x,cy:pin.y,r:2.5,class:'tpe3f-pin-core'});}
 return svg;
}
