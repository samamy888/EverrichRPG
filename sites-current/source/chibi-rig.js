// Shared silhouette for playable character, travelers and staff. Outfits,
// accessories and very small height variance still distinguish individuals.
const part=(y,sx,sy,sz)=>Object.freeze({y,size:Object.freeze([sx,sy,sz])});
export const CHIBI=Object.freeze({
 torso:part(.58,.69,.53,.42),head:part(1.06,.56,.58,.52),hair:part(1.27,.57,.23,.48),
 eye:part(1.08,.055,.071,.025),leg:part(.21,.25,.38,.29),
 hipX:.18,armX:.387,eyeX:.12,eyeZ:.247,hairZ:-.045
});
export const npcHeightScale=i=>.97+(i%5)*.015;

const TAU=2*Math.PI;
export const C_WALK_STRIDE=1.60;
export const newWalkCycle=()=>({phase:0,amount:0,leg:0,bob:0,motion:1});
export function updateWalkCycle(gait,distance,dt,reduced=false,strideDistance=2.25){
 if(dt<=0)return gait;
 const target=Math.min(1,Math.max(0,distance)/(dt*2.1));
 gait.phase=(gait.phase+Math.max(0,distance)*TAU/strideDistance)%TAU;
 gait.amount+=(target-gait.amount)*(1-Math.exp(-(target?17:23)*dt));
 if(gait.amount<.009)gait.amount=0;
 const motion=gait.motion=reduced?.55:1;
 gait.leg=Math.sin(gait.phase)*.45*gait.amount*motion;
 gait.bob=reduced?0:(1-Math.cos(2*gait.phase))*.020*gait.amount;
 return gait;
}
