import {longWing} from './airports/taoyuan-long-wings.js';
// A-wing photo study; units are metres throughout. This is NOT a surveyed
// plan. Two documented views are composed together, gate spacing unknown.
export const aStudy=Object.freeze({
 length:46, width:9.2, ceiling:3.15, floorDrop:1.68, stairRun:2.70, steps:10,
 minLoungeX:3.30,maxLoungeX:21.3, loungeRear:13.7,
 stairX:8.6, stairHalf:1.21, stairZ:4.56,
});
const a=aStudy;
export const aBounds=Object.freeze({minX:longWing.t1a.range[0],maxX:a.length/2-.23,minZ:-a.width/2+.12,maxZ:a.loungeRear-.24});
export const aArrival=Object.freeze({x:-27.5,z:-3.24});
export const aGateX=longWing.t1a.sideDoor.z;
export const aStairEnd=a.stairZ+a.stairRun;
export const aSeatBlocks=Object.freeze([
 ...[0,1].flatMap(row=>[12.75,16.65,19.29].map(cx=>({minX:cx-1.03,maxX:cx+1.03,minZ:8.92+row*2.13-.38,maxZ:8.92+row*2.13+.36}))),
 {minX:-2.7,maxX:.9,minZ:1.8,maxZ:2.95},
]);
export const aRailBlocks=Object.freeze([
 {minX:aBounds.minX,maxX:a.stairX-a.stairHalf,minZ:a.stairZ-.22,maxZ:aStairEnd+.02},
 {minX:a.stairX+a.stairHalf,maxX:aBounds.maxX,minZ:a.stairZ-.22,maxZ:aStairEnd+.02},
 {minX:aBounds.minX,maxX:a.minLoungeX,minZ:aStairEnd-.03,maxZ:aBounds.maxZ},
 {minX:a.maxLoungeX,maxX:aBounds.maxX,minZ:aStairEnd-.03,maxZ:aBounds.maxZ}
]);
export const aBlocked=(x,z)=>(
 z>a.stairZ-.045&&(z<aStairEnd-.05?Math.abs(x-a.stairX)>a.stairHalf-.08:x<a.minLoungeX+.08||x>a.maxLoungeX-.08)
 )||aSeatBlocks.some(b=>x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ);
export function aHeight(z){
 const u=Math.max(0,Math.min(1,(z-a.stairZ)/a.stairRun));
 return -a.floorDrop*(Math.ceil(u*a.steps-1e-8)/a.steps);
}
