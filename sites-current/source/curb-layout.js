import {tpeHallLayout} from './tpe-hall-layout.js';
export const curb=Object.freeze({
 // Fictional compressed play coordinates; not measurements of the airport.
 doorX:2.20, facadeZ:-4.38, hallDoorZ:5.19, hallLaneStart:1.07, sidewalkEnd:2.58,
 dropOffZ:4.0, roadDividerZ:5.19, outerLaneZ:7.06,
 minX:-10.2,maxX:10.2,
 spawn:Object.freeze({x:2.20,z:1.48})
});

// A single landmark on the public 3F plan represents both sides of the
// playable glass door. Local zone positions project to either side of it.
export const curbPlan=Object.freeze({doorX:266,doorY:395,hallAisleY:296,sidewalkY:440,roadY:446});
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
export function curbPlanPosition(zone,position){
 if(!['plaza','t2hall'].includes(zone)||!Number.isFinite(position?.x)||!Number.isFinite(position?.z))return null;
 const outdoors=zone==='plaza';
 const x=clamp(curbPlan.doorX+(position.x-curb.doorX)*(outdoors?8.5:7),outdoors?171:139,outdoors?350:388);
 const y=outdoors?curbPlan.doorY+clamp((position.z-curb.facadeZ)/(curb.sidewalkEnd-curb.facadeZ),0,1)*(curbPlan.sidewalkY-curbPlan.doorY):
  curbPlan.doorY-clamp((curb.hallDoorZ-position.z)/(curb.hallDoorZ-tpeHallLayout.bounds.minZ),0,1)*(curbPlan.doorY-curbPlan.hallAisleY);
 return {x,y};
}
