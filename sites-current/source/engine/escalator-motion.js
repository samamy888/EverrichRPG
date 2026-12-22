const interpolate=(a,b,u)=>({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,z:a.z+(b.z-a.z)*u});
export const commonEscalatorTiming=Object.freeze({stepCount:26,rideSeconds:3.05,boardSeconds:.27,landSeconds:.26});
export function stepPosition(i,seconds,lane,timing=commonEscalatorTiming){
 const {stepCount,rideSeconds}=timing;
 const turn=i/stepCount+seconds/rideSeconds*(lane.up?1:-1);
 return interpolate(lane.lower,lane.upper,turn-Math.floor(turn));
}
export function riderPose(elapsed,from,lane,timing=commonEscalatorTiming){
 const {rideSeconds,boardSeconds,landSeconds}=timing;
 const entry=lane.up?lane.lower:lane.upper, end=lane.up?lane.upper:lane.lower;
 const approach=lane.up?lane.approachUpper:lane.approachLower;
 const landing={...approach,y:end.y};
 if(elapsed<boardSeconds)return {...interpolate(from,entry,elapsed/boardSeconds),done:false};
 const run=elapsed-boardSeconds;
 if(run<rideSeconds)return {...interpolate(entry,end,run/rideSeconds),done:false};
 const u=Math.min(1,(run-rideSeconds)/landSeconds);
 return u===1?{...landing,done:true}:{...interpolate(end,landing,u),done:false};
}

// Short visible ride onto a scene boundary escalator before the next floor loads.
export const publicEscalatorRide=Object.freeze({run:3.6,rise:1.48,swap:2.45,finish:3.02});
export const escalatorRiseSign=p=>Number.parseInt(p.toFloor)>Number.parseInt(p.fromFloor)?1:-1;
export function publicEscalatorPose(p,elapsed){
 const t=Math.max(0,Math.min(1,elapsed/publicEscalatorRide.swap));
 const along=p.edge+p.dir*publicEscalatorRide.run*t;
 return {x:p.axis==='x'?along:p.center,z:p.axis==='z'?along:p.center,
  y:publicEscalatorRide.rise*escalatorRiseSign(p)*t};
}
