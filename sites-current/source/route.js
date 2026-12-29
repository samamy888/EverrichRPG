import {retailOffset} from './airports/taoyuan-central-layout.js';
import {corridorSeatBlocks,t2CorridorBounds,t2CorridorEdges} from './airports/taoyuan-corridor-layout.js';
// Walkable preview coordinates, in metres. These are provisional design
// dimensions, not surveyed airport measurements.
export const bounds = Object.freeze({
  terminal:t2CorridorBounds.terminal,
  forest: { minX:-9.3, maxX:9.3, minZ:-5.65, maxZ:5.65 },
  gateWalk:t2CorridorBounds.gateWalk
});
export const arrival = Object.freeze({
  firstVisit:{x:0,z:3.6}, fromForest:{x:4.7,z:-1.82},
  fromWalk:{x:t2CorridorEdges.terminal.side-1.03,z:.25}, gateWalk:{x:-t2CorridorEdges.gateWalk.side+1.09,z:.25},
  forest:{x:-4.66,z:2.85}
});
export function endOfWalk(mode, x, z){
  if(Math.abs(z-.25)>.96)return null;
  if(mode==='terminal'&&x>=bounds.terminal.maxX-.04)return 'gateWalk';
  if(mode==='gateWalk'&&x<=bounds.gateWalk.minX+.04)return 'terminal';
  return null;
}

// Shared by player collision and the in-game minimap.
const obstacles={
 // The escalator has its own footprint in escalators.js. A second rectangle here once blocked the boarding plate.
 atrium:[{minX:-11.5,maxX:-2.15,maxZ:-5.05},{minX:1,maxX:10.1,maxZ:-4.55}],
 terminal:[{minX:-6.15,maxX:-1.85,maxZ:-3.1},{minX:2.95,maxX:6.45,maxZ:-3.62},{minX:3,maxX:5.65,minZ:4.3,maxZ:5.75},...corridorSeatBlocks.terminal],
 gateWalk:[{minX:2.6,maxX:11.5,maxZ:-2.97},{minX:-6.1,maxX:-3.3,maxZ:-2.73},...corridorSeatBlocks.gateWalk]
};
export const blockedAreas=id=>id==='atrium'?[...obstacles.atrium,...obstacles.terminal.map(b=>({...b,minX:b.minX+retailOffset,maxX:b.maxX+retailOffset}))]:obstacles[id]??[];
export const isBlocked=(id,x,z)=>blockedAreas(id).some(b=>x>b.minX&&x<b.maxX&&z>(b.minZ??-Infinity)&&z<(b.maxZ??Infinity));
