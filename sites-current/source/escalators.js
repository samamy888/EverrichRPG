const lowerX=-9.35, upperX=-2.12, top=3.168;
import {commonEscalatorTiming} from './engine/escalator-motion.js';
export {stepPosition,riderPose} from './engine/escalator-motion.js';
export const {stepCount,rideSeconds,boardSeconds,landSeconds}=commonEscalatorTiming;
const lane=(z,up)=>Object.freeze({
 up,z,lower:{x:lowerX,y:0,z},upper:{x:upperX,y:top,z},
 approachLower:{x:-10.03,z}, approachUpper:{x:-1.32,z:up?z-.10:z},
});
export const upLane=lane(-2.92,true), downLane=lane(-4.33,false);
export const atriumRidePoint={
 atrium:{x:-9.95,z:upLane.z},atriumDeck:{x:-1.30,z:downLane.z},
};
export const escalatorFootprint={minX:-9.30,maxX:-2.12,minZ:-4.98,maxZ:-2.22};
export const escalatorBlocked=(x,z)=>x>escalatorFootprint.minX&&x<escalatorFootprint.maxX&&z>escalatorFootprint.minZ&&z<escalatorFootprint.maxZ;

const boarding=Object.freeze({
 atrium:{lane:upLane,to:'atriumDeck',entry:upLane.lower,edge:upLane.lower.x-.40,dir:1},
 atriumDeck:{lane:downLane,to:'atrium',entry:downLane.upper,edge:downLane.upper.x+.26,dir:-1},
});
export function atriumBoardingLane(zone,position){
 const route=boarding[zone];
 if(!route)return null;
 const {entry,dir}=route;
 const before=(entry.x-position.x)*dir;
 return before>=-.10&&before<=1.62&&Math.abs(position.z-entry.z)<=.64?route:null;
}

// Trigger at each boarding plate, before the solid incline or floor edge.
export function crossesAtriumBoarding(zone,from,to){
 const route=boarding[zone];
 if(!route)return false;
 const {edge,entry,dir}=route,dx=to.x-from.x;
 if(dx*dir<=0||(from.x-edge)*dir>=0||(to.x-edge)*dir<0)return false;
 const across=from.z+(to.z-from.z)*(edge-from.x)/dx;
 return Math.abs(across-entry.z)<=.51;
}


// Gently centre ordinary forward inputs already at the correct plate; don't
// pull a player off the adjacent lane or hijack intentional sideways steering.
export function atriumBoardingSteer(zone,position,x,z){
 const route=boarding[zone];
 if(!route)return z;
 const {entry,dir}=route,ahead=(entry.x-position.x)*dir,off=entry.z-position.z;
 if(ahead<-.06||ahead>1.6||Math.abs(off)>.64||x*dir<.26||Math.abs(z)>Math.abs(x)*.68)return z;
 return Math.max(-.58,Math.min(.58,off*2.0));
}
