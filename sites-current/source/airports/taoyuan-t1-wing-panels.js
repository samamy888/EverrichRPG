import {defineTerminalSpace} from '../engine/terminal-space.js';
import {aBounds} from '../a-layout.js';
import {bBounds,belt} from '../b-concourse.js';
import {verifiedGateLayout,buildVerifiedGateSign} from './taoyuan-gate-layout.js';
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
  buildVerifiedGateSign({g,box,sign,p});
 }
}
export const t1BeltMap=()=>({start:t1WingSpace.t1gates.project(belt.minX,belt.minZ),end:t1WingSpace.t1gates.project(belt.maxX,belt.maxZ)});
