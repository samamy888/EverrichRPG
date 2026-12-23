// Normalized runway coordinates: x=-1/+1 at edges, depth=0 at horizon,
// depth=1 at the near edge. The aircraft and gates share the projection.
export const runway=Object.freeze({spawn:.22,centerDepth:.77,maxDepth:.88,maxX:.92,steer:1.26,foreAft:.36,gateWidth:.88});
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
export const laneCenter=(index,count)=>(index+.5)*2/count-1;
export function gateSelection(x,count){
 if(![2,3].includes(count)||!Number.isFinite(x))return null;
 const i=Math.min(count-1,Math.max(0,Math.floor((x+1)*count/2)));
 return Math.abs(x-laneCenter(i,count))<=runway.gateWidth/count?i:null;
}
// 5.2s to 3s at baseline; score speed has a bounded effect, so even a
// struggling player gets progressively shorter windows.
export function gateSeconds(speed,index=0){
 const pace=5.2-Math.min(7,Math.max(0,index))*.31;
 const factor=clamp(1+(100-Math.max(0,speed))/1250,.87,1.12);
 return pace*factor;
}
export const gateRate=(speed,index=0)=>(runway.centerDepth-runway.spawn)/gateSeconds(speed,index);
export const secondsUntilGate=(state,speed,index=0)=>Math.max(0,(state.depth-state.gate)/gateRate(speed,index));
export function nextGate(state,{x=0,y=0,dt,speed,count,index=0}){
 const t=clamp(dt,0,.1),previousDistance=state.depth-state.gate;
 const lateral=clamp(state.x+clamp(x,-1,1)*runway.steer*t,-runway.maxX,runway.maxX);
 // W has no front clamp: the next answer gate is the crossing plane.
 const depth=Math.min(state.backLimit??runway.maxDepth,state.depth+clamp(y,-1,1)*runway.foreAft*t);
 const gate=state.gate+gateRate(speed,index)*t;
 // Swept intersection prevents high-speed frames skipping a gate. Resolve x
 // at the crossing instant rather than at the end of the input frame.
 const distance=depth-gate,crossed=previousDistance>0&&distance<=0;
 const fraction=crossed?previousDistance/(previousDistance-distance):1;
 const hitX=state.x+(lateral-state.x)*fraction;
 return {...state,x:lateral,depth,gate,crossed,choice:crossed?gateSelection(hitX,count):null};
}
// Passed gates must travel past the tail even if the player holds S.
// This is a visual transit only; the answer was already scored at crossing.
export const gateTailClearance=.08;
export const gateCleared=state=>state.gate-state.depth>=gateTailClearance;
export function advancePassedGate(state,input){
 const next=nextGate(state,input),dt=clamp(input.dt,0,.1);
 const passed=Math.max(0,state.gate-state.depth);
 return {...next,gate:Math.max(next.gate,next.depth+passed+.24*dt),crossed:false,choice:null};
}
export const freshRunway=()=>({x:0,depth:runway.centerDepth,gate:runway.spawn,backLimit:runway.maxDepth});
// Spawn each upcoming gate a full question-distance ahead of the aircraft.
export function prepareNextGate(state){
 return {...state,gate:state.depth-(runway.centerDepth-runway.spawn),backLimit:runway.maxDepth,crossed:false,choice:null};
}
// Ease the local coordinate system back toward the camera during the brief
// post-crossing animation. Translate both plane and gate by the same amount.
export function recenterRunway(state,dt){
 const shift=(runway.centerDepth-state.depth)*(1-Math.exp(-8*clamp(dt,0,.1)));
 return {...state,depth:state.depth+shift,gate:state.gate+shift,backLimit:runway.maxDepth};
}

// Use the physical key regardless of IME, keyboard layout, or Caps Lock.
export function movementKey(event){
 const physical={KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',ArrowUp:'arrowup',ArrowLeft:'arrowleft',ArrowDown:'arrowdown',ArrowRight:'arrowright'};
 if(physical[event.code])return physical[event.code];
 const key=typeof event.key==='string'?event.key.toLowerCase():'';
 return Object.values(physical).includes(key)?key:null;
}
export function tapMotion(state,key){
 const x=key==='a'||key==='arrowleft'?-.065:key==='d'||key==='arrowright'?.065:0;
 const y=key==='w'||key==='arrowup'?-.014:key==='s'||key==='arrowdown'?.014:0;
 return {...state,x:clamp(state.x+x,-runway.maxX,runway.maxX),depth:Math.min(state.backLimit??runway.maxDepth,state.depth+y)};
}
