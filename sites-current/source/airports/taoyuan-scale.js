// v2.25: compressed game scale inferred by comparing the public, rotated 3F
// overview at the same zoom. Not a surveyed length or a real navigation map.
// Both wings of each terminal have the same longitudinal length; 100:80 is
// a rounded visual T2:T1 ratio. Keep all v2.24 playable local coordinates.
export const terminalScale=Object.freeze({T2:100,T1:80,svgUnitsPerGameUnit:3.4});
const oldRanges=Object.freeze({dPier:[-26,26],gateWalk:[-43,43],t1a:[-56,22.77],t1gates:[-43,13.6]});
const base=Object.freeze({
 dPier:{base:[-10.2,10.2],z:[-5.35,8.25],sideDoor:null,letter:'D',transfer:'t1a',terminal:'T2',hubX:.8},
 gateWalk:{base:[-18,18],z:[-4.5,7.15],sideDoor:{x:31,z:6.99,dir:1},letter:'C',transfer:'t1gates',terminal:'T2',hubX:0},
 t1a:{base:[-22.83,22.77],z:[-4.48,4.48],sideDoor:{x:-27.5,z:-4.32,dir:-1},letter:'A',transfer:'dPier',terminal:'T1',hubX:-27.5},
 t1gates:{base:[-13.6,13.6],z:[-4.05,4.95],sideDoor:{x:-18.5,z:4.79,dir:1},letter:'B',transfer:'gateWalk',terminal:'T1',hubX:-18.5}
});
// Anchor A's existing positive end; align A/B hub doors in the common plan
// without moving any original shop, stair, or portal. B gets both end spans.
const aMin=22.77-terminalScale.T1,aHubOffset=base.t1a.hubX-aMin;
const bMin=base.t1gates.hubX-aHubOffset;
export const calibratedWings=Object.freeze(Object.fromEntries(Object.entries(base).map(([id,w])=>{
 const n=terminalScale[w.terminal], lo=w.terminal==='T2'?-n/2:id==='t1a'?aMin:bMin;
 const range=Object.freeze([Number(lo.toFixed(2)),Number((lo+n).toFixed(2))]),previous=Object.freeze(oldRanges[id]);
 return [id,Object.freeze({...w,base:Object.freeze(w.base),z:Object.freeze(w.z),range,previous})];
})));
export const calibratedLength=id=>calibratedWings[id].range[1]-calibratedWings[id].range[0];
