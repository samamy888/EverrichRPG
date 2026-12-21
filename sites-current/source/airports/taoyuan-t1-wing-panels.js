import {defineTerminalSpace} from '../engine/terminal-space.js';
import {aBounds} from '../a-layout.js';
import {bBounds,belt} from '../b-concourse.js';
// Public labels readable on the official north-up image. Clustered labels
// are not guessed. Positions along each game wing are compressed.
const gates=(keys,start,step,z)=>keys.map((n,i)=>({id:n,x:start+step*i,z}));
export const t1WingSpace=Object.freeze({
 t1a:defineTerminalSpace({id:'t1a',floor:'3F',bounds:aBounds,map:{originX:50,originY:57,width:320,height:66},
  fixtures:gates(['A9','A8','A7','A6','A5'],-17,7.6,-2.85)}),
 t1gates:defineTerminalSpace({id:'t1gates',floor:'3F',bounds:bBounds,map:{originX:50,originY:298,width:320,height:64},
  fixtures:gates(['B7','B6','B5','B4'],-10.85,6.1,-1.88)}),
});
export function buildT1WingPanels(zone,{g,box,sign}){
 const space=t1WingSpace[zone];if(!space)return;
 for(const p of space.fixtures){
  box(g,0x315969,p.x,2,p.z,1.22,.42,.14).name='WAYFINDING · '+p.id;
  sign(g,p.id,p.x,2,p.z+.09,1.02,'#24465b');
  box(g,0x8ac5c3,p.x,.025,p.z+.18,.85,.027,.063);
 }
}
export const t1BeltMap=()=>({start:t1WingSpace.t1gates.project(belt.minX,belt.minZ),end:t1WingSpace.t1gates.project(belt.maxX,belt.maxZ)});
