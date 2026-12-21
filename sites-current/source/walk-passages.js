import * as motion from './engine/passages.js';
import {taoyuanClassicB} from './airports/taoyuan-doors.js';
import {liveAirportRegistry} from './airports/registry.js';
import {curb} from './curb-layout.js';
// Adapter for existing style options and Taoyuan's particular curb steering.
export const {laneZ,laneHalfWidth,lateral,parallel,worldAt}=motion;
export const passagesFor=(id,olderB=false)=>id==='t1gates'&&olderB?taoyuanClassicB:liveAirportRegistry.doors(id);
export const limitAtPassageWalls=(zone,point,olderB=false)=>motion.limitAtPassageWalls(passagesFor(zone,olderB),point);
export const passageCrossing=(zone,from,to,olderB=false)=>motion.passageCrossing(passagesFor(zone,olderB),from,to);
export const passageLanding=(p,side,olderB=false)=>motion.passageLanding(p,side,passagesFor(p.to,olderB));
export const laneVector=(zone,z,sx,sy,cameraZ,olderB=false)=>motion.laneVector(passagesFor(zone,olderB),z,sx,sy,cameraZ);
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function checkinLaneX(zone,x,z,sx,sy,cameraX){
 // Align north/south input with the same door centre on both sides of
 // the exterior transition. Deliberate left/right steering is unchanged.
 const onSidewalk=zone==='plaza'&&sy<-.25;
 const atHallDoor=zone==='t2hall'&&z>=curb.hallLaneStart&&Math.abs(sy)>.25;
 if(!(onSidewalk||atHallDoor)||Math.abs(x-curb.doorX)>=.96||Math.abs(sx)>=Math.abs(sy)*.29)return cameraX;
 return clamp((curb.doorX-x)*1.50,-.37,.37);
}
