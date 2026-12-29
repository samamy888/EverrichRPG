import {wingExtensions} from './taoyuan-long-wings.js';
import {retailOffset} from './taoyuan-central-layout.js';
import {t1Banks,t1HallSpace} from './taoyuan-t1-hall.js';
import {hallBanks,tpeHallSpace} from '../tpe-hall-layout.js';
import {aHeight} from '../a-layout.js';
import {upLane} from '../escalators.js';
import {northGates} from '../north-layout.js';
import {walk,wait,clerk} from '../engine/crowd-model.js';
const queues=(positions,z,bag)=>positions.map((x,i)=>wait(x,z+(i%2)*.46,Math.PI,i%2?bag:0));
const rosters={
 plaza:[walk(-8.4,-.98,-2.0,-.98,1),walk(8.9,-2.38,3.44,-2.38,2),walk(-7.8,-1.64,1.0,-1.64,1),walk(4.45,.56,8.4,.56),wait(-8.93,-2.28,.63,1),wait(6.8,-.55,-.4,2)],
 t2hall:[walk(-14.9,-.20,14.9,-.20,1),walk(14.5,1.62,-14.7,1.62,2),
  walk(-14.8,2.43,14.3,2.43,1),walk(7.65,3.85,-10.6,3.85,2),
  ...tpeHallSpace.paths.map(p=>walk(p.x,p.z,p.toX,p.toZ,1)),...hallBanks.flatMap(({x})=>[
   wait(x-.4,-4.9,Math.PI,1),wait(x+.45,-3.6,Math.PI,2),clerk(x,-7.97,'airport')
  ])],
 t1hall:[...t1HallSpace.paths.map(({x1,z1,x2,z2},i)=>walk(x1,z1,x2,z2,i%2?1:2)),...t1Banks.flatMap(({x,checkinZ,clerkZ})=>[
  wait(x-.46,checkinZ-.53,0,1),wait(x+.47,checkinZ-.22,0,2),clerk(x,clerkZ,'airport')
 ])],
 t1a:[walk(-19.3,.66,6.9,.66,1),walk(17.9,-.63,-14.4,-.63,2),walk(-19.6,1.26,-9.1,1.26),wait(-7,-2.5,Math.PI,1),wait(4.14,-1.91,1.13),walk(5.15,8.1,10.77,8.1,1),wait(16.42,9.65,1.6,2)],
 t1gates:[walk(-11.5,1.33,10.6,1.33,1),walk(11.0,2.92,-11.4,2.92,1),walk(-7.8,-1.76,7.85,-1.76,2),wait(11.7,-1.3,2),wait(-11.1,3.78,.23),walk(10.0,3.75,3.8,3.75)],
 atrium:[walk(-8.40,.61,8.55,.61,1),walk(9.18,2.58,-8.73,2.58,1),walk(-8.91,1.67,6.76,1.67,2),walk(-5.1,3.74,5.17,3.74),walk(4.67,-.48,8.72,-.48),wait(4.6,-.88,Math.PI,1),wait(-6.73,-1.08,2.45,1),wait(8.0,-2.72,-2.9)],
 atriumDeck:[walk(-.31,-4.16,8.45,-4.16,1),walk(8.64,-5.03,2.36,-5.03,2),wait(3.31,-3.31,.05),wait(6.56,-3.29,-.15)],
 terminal:[walk(-7.55,.28,7.89,.28,1),walk(7.7,1.51,-7.58,1.51,2),walk(-6.89,-.45,5.86,-.45),walk(.85,2.10,7.5,2.1,1),walk(-7.55,2.92,-5.29,2.92),walk(-6.67,-1.66,-2.67,-1.66,1),walk(1.73,-1.34,6.34,-1.34,2),wait(-5.34,-2.17,Math.PI),wait(3.50,-2.64,Math.PI,2),wait(7.09,-2.44,-2.4),wait(-1.85,-1.13,2.24,1),wait(-7.15,4.69,.8,2),clerk(-4.21,-4.21),clerk(7.16,-4.69,'beauty',-.41)],
 gateWalk:[walk(-12.65,.35,11.65,.35,1),walk(11.55,1.39,-12.08,1.39,2),walk(-10.95,-1.04,-1.62,-1.04),walk(-.27,.80,11.21,.80,1),walk(7.65,2.43,12.77,2.43),wait(-10.16,-2.08,Math.PI,1),wait(-7.66,1.97,.4),wait(-5.3,-1.94,Math.PI,1),wait(7.9,-1.18,2.36,2),clerk(-9.02,-3.64,'beauty'),clerk(-6.72,3.65,'beauty',Math.PI)],
 dPier:[walk(-8.18,.51,7.89,.51,1),walk(8.40,1.14,-8.65,1.14,2),walk(-7.18,-.60,6.31,-.60),walk(6.8,-1.38,-6.31,-1.38,1),wait(-4.9,-2.13,Math.PI),wait(.67,-2.42,Math.PI,1),wait(6.49,-2.13,Math.PI),wait(8.68,-1.53,2.6,2),clerk(-5.44,-3.68),clerk(.19,-3.68),clerk(5.90,-3.68)],
 garden:[walk(-6.94,-1.49,-6.94,3.42,1),walk(6.26,3.42,6.26,-2.02),walk(-2.36,-2.17,2.50,-2.17,2),wait(-3.03,1.5,.5),wait(2.58,-3.36,-.5,2)],
 observation:[walk(-7.4,.72,5.1,.72,1),walk(4.2,-.45,-5.3,-.45),wait(-5.68,-4.33,Math.PI,1),wait(.32,-4.2,Math.PI),wait(4.32,-4.31,Math.PI,2)],
 north:northGates.flatMap(({x})=>[
  walk(x-19,.92,x+20,.92,1),walk(x+18,-.94,x-14,-.94,2),walk(x-12,7.52,x+13,7.52,1),
  wait(x-3.35,-7.28,Math.PI,2),wait(x+5.80,-6.13,-2.4,1)
 ])
};
export const crowdFor=id=>id==='atrium'?[...rosters.atrium,...rosters.terminal.map(p=>({...p,x:p.x+retailOffset,...(Number.isFinite(p.toX)?{toX:p.toX+retailOffset}:{})}))]:[...(rosters[id]??[]),...(wingExtensions[id]?.pieces.flatMap((p,i)=>[walk(p.minX+.7,-.6,p.maxX-.7,-.6,i%2),...(p.shop?[clerk(p.x,p.shop.z-1.10,'shop')]:[])])??[])];
export const crowdFloor=(id,z)=>id==='atriumDeck'?upLane.upper.y:id==='t1a'?aHeight(z):0;
