import {longWing} from './taoyuan-long-wings.js';
// Gameplay dimensions, not surveyed airport measurements.
const rect=(x,z,w,d)=>Object.freeze({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
export const dPierLayout=Object.freeze({
 bounds:Object.freeze({minX:longWing.dPier.range[0],maxX:longWing.dPier.range[1],minZ:-5.35,maxZ:8.25}),
 seatZ:6.86,seats:Object.freeze([-1.95,3.55,7.18]),
 d5Z:6.5,d5Plinths:Object.freeze([-6.24,-4.38]),
 bypass:Object.freeze({minZ:3.87,maxZ:5.74})
});
export const dPierAdditions=Object.freeze([
 ...dPierLayout.seats.map(x=>rect(x,dPierLayout.seatZ,2.88,.88)),
 ...dPierLayout.d5Plinths.map(x=>rect(x,dPierLayout.d5Z,1.83,.76))
]);
