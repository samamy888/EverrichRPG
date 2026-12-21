// Fictional action-RPG encounter. All positions are local game units.
export const tideHP=5;
export const tideRadius=2.23;
export const newTideGuard=()=>({x:0,z:-6.2,hp:tideHP,phase:'stalk',timer:0,cool:.42,flash:0});
export function strikeTideGuard(m,p,remote=false){
 if(!m||m.hp<=0||!remote&&Math.hypot(m.x-p.x,m.z-p.z)>1.98)return false;
 m.hp--;m.flash=.20;
 if(!m.hp){m.phase='down';m.timer=0;}
 return true;
}
export function tickTideGuard(m,p,dt,blocked=()=>false){
 if(!m||m.hp<=0)return {damage:0,cue:null};
 m.flash=Math.max(0,m.flash-dt);m.cool=Math.max(0,m.cool-dt);
 const d=Math.hypot(p.x-m.x,p.z-m.z);
 if(m.phase==='windup'){
  m.timer-=dt;
  if(m.timer>0)return {damage:0,cue:null};
  m.phase='recover';m.timer=.92;
  return {damage:Number(d<=tideRadius),cue:'recover'};
 }
 if(m.phase==='recover'){
  m.timer-=dt;if(m.timer<=0){m.phase='stalk';m.cool=.45;}
  return {damage:0,cue:null};
 }
 if(d<=2.36&&m.cool===0){m.phase='windup';m.timer=m.hp<=2?.62:.86;return {damage:0,cue:'windup'};}
 if(d>1.56&&d<9){
  const velocity=(m.hp<=2?1.74:1.41)*dt/d;
  const x=Math.max(-8,Math.min(8,m.x+(p.x-m.x)*velocity));
  const z=Math.max(-12,Math.min(3.2,m.z+(p.z-m.z)*velocity));
  if(!blocked(x,z)){m.x=x;m.z=z;}
 }
 return {damage:0,cue:null};
}
