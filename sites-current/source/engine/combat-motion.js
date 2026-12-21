// Visual motion and collision for the game's fictional melee and magic.
export const attackTiming=Object.freeze({slash:{duration:.44,impact:.155},cast:{duration:.56,impact:.223}});
const clamp=(n)=>Math.max(0,Math.min(1,n));
const smooth=n=>{const p=clamp(n);return p*p*(3-2*p);};
export function combatPose(kind,elapsed){
 const event=attackTiming[kind];if(!event||elapsed<=0||elapsed>=event.duration)return {armX:0,armY:0,armZ:0,turn:0,lean:0,sweep:0};
 const t=elapsed/event.duration,snap=(t<.31?smooth(t/.31):t<.56?1:smooth((1-t)/.44));
 if(kind==='cast')return {armX:-1.18*snap,armY:.21*snap,armZ:.19*snap,turn:-.22*snap,lean:.09*snap,sweep:0};
 const draw=smooth(t/.34),cut=smooth((t-.34)/.23),settle=smooth((t-.57)/.43);
 return {armX:(.53*draw-1.55*cut)*(1-settle),armY:(.74*draw-1.71*cut)*(1-settle),armZ:(.98*draw-.52*cut)*(1-settle),turn:(.44*draw-.88*cut)*(1-settle),lean:.10*snap,sweep:t>=.32?Math.sin(Math.PI*clamp((t-.32)/.41)):0};
}
export const slashArc=Object.freeze({inner:.69,outer:1.76,start:.20,span:1.77});
export const slashReach=isIsland=>isIsland?1.98:1.74;
const wrap=y=>Math.atan2(Math.sin(y),Math.cos(y));
// The Three ring lies on the XY plane. After its quarter turn onto the
// floor, the ring's midpoint points PI/2+theta away from world +Z.
const slashMidpoint=slashArc.start+slashArc.span/2;
export function slashVisual(yaw,elapsed,range){
 const sweepOffset=Math.max(-.36,Math.min(.36,(elapsed-attackTiming.slash.impact)*4.8));
 return {yaw:yaw-Math.PI/2-slashMidpoint+sweepOffset,scale:range/slashArc.outer};
}
export function slashTouches(pos,target,yaw,range){
 const x=target.x-pos.x,z=target.z-pos.z,d=Math.hypot(x,z);
 return d<=range+1e-9&&(d<1e-8||Math.abs(wrap(Math.atan2(x,z)-yaw))<=slashArc.span/2+1e-9);
}
export function combatAimYaw(pos,target,facing,range,eyeYaw=null){
 if(eyeYaw!==null)return wrap(eyeYaw);
 if(target?.hp>0&&Math.hypot(target.x-pos.x,target.z-pos.z)<range)return Math.atan2(target.x-pos.x,target.z-pos.z);
 return facing;
}
export function newMagicBolt(pos,yaw){
 return {x:pos.x+Math.sin(yaw)*.52,z:pos.z+Math.cos(yaw)*.52,vx:Math.sin(yaw)*11.4,vz:Math.cos(yaw)*11.4,life:.70};
}
export function advanceMagicBolt(bolt,dt,target,blocked=()=>false){
 if(!bolt||bolt.life<=0)return {bolt:null,hit:false};
 const elapsed=Math.min(dt,bolt.life),dx=bolt.vx*elapsed,dz=bolt.vz*elapsed;
 const pieces=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.16));
 for(let i=1;i<=pieces;i++){
  const x=bolt.x+dx*i/pieces,z=bolt.z+dz*i/pieces;
  if(blocked(x,z))return {bolt:null,hit:false};
  if(target?.hp>0&&Math.hypot(x-target.x,z-target.z)<.78)return {bolt:null,hit:true};
 }
 const life=bolt.life-elapsed;
 return {bolt:life>1e-5?{...bolt,x:bolt.x+dx,z:bolt.z+dz,life}:null,hit:false};
}
