import {defineTerminalSpace} from '../engine/terminal-space.js';
import {aBounds} from '../a-layout.js';
import {bBounds,belt} from '../b-concourse.js';
import {verifiedGateLayout} from './taoyuan-gate-layout.js';
// Public labels readable on the official north-up image. Clustered labels
// are not guessed. Positions along each game wing are compressed.
export const t1WingSpace=Object.freeze({
 t1a:defineTerminalSpace({id:'t1a',floor:'3F',bounds:aBounds,map:{originX:50,originY:57,width:320,height:66},
  fixtures:verifiedGateLayout.t1a}),
 t1gates:defineTerminalSpace({id:'t1gates',floor:'3F',bounds:bBounds,map:{originX:50,originY:298,width:320,height:64},
  fixtures:verifiedGateLayout.t1gates}),
});
export function buildT1WingPanels(zone,{g,box,sign}){
 const space=t1WingSpace[zone];if(!space)return;
 for(const p of space.fixtures){
  box(g,0x315969,p.x,2.82,p.z,1.68,.42,.14).name='WAYFINDING · '+p.label;
  sign(g,p.label,p.x,2.82,p.z+.09,1.46,'#24465b');
  for(const dx of [-.65,.65])box(g,0x677e87,p.x+dx,3.17,p.z-.03,.055,.39,.055);
  box(g,0x8ac5c3,p.x,.044,p.z+.45,1.28,.018,.085);
  box(g,0xe1c77d,p.x,.048,p.z+.6,1.42,.018,.055);
 }
}
export const t1BeltMap=()=>({start:t1WingSpace.t1gates.project(belt.minX,belt.minZ),end:t1WingSpace.t1gates.project(belt.maxX,belt.maxZ)});
