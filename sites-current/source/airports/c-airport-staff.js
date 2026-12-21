// Distinct visual roles for this fictional airport world. These palettes give
// players a readable job silhouette, not a claim about real agency uniforms.
export const simulatedStaff=Object.freeze({
 security:Object.freeze({variant:'security',jacket:0x365764,shirt:0x8aa5af,pants:0x243d4b,badge:0xdac196,belt:true,cap:0x253d4e,skirt:false}),
 passport:Object.freeze({variant:'passport',jacket:0x4c617b,shirt:0xe3e7e8,pants:0x34455d,badge:0xdcc9a3,skirt:false}),
 airport:Object.freeze({variant:'airport',jacket:0x315f71,shirt:0x9ebdcd,pants:0x294453,badge:0xf0d093,skirt:false}),
});
export function airportStaffFor(point){
 if(point.role==='traveler')return null;
 return simulatedStaff[point.role]??simulatedStaff.airport;
}
// C miniatures share a shoulder and ankle scale. Short and long garments hide
// only the upper legs, rather than intersecting exposed knees at the step apex.
export function skirtLegFit(hem){
 const high=Math.min(.323,hem+.045),low=.068;
 return {center:(high+low)/2,height:high-low,hip:.085,width:.114,depth:.125};
}
export function caseArmFit(shoulder,grip){
 return [
  shoulder[0]+(grip[0]-shoulder[0])*.51+.024,
  shoulder[1]+(grip[1]-shoulder[1])*.58-.058,
  shoulder[2]+(grip[2]-shoulder[2])*.52+.012,
 ];
}
