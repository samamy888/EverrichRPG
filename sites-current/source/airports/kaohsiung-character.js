// KHH only, in the shared chibi coordinate system (+Z is forward).
export const denim=0x365d85, denimSeam=0x5b80a1, denimCuff=0x9eb8cb;
export const longSkirt=Object.freeze({y:.322,h:.348,wide:.825,deep:.78,color:0xad6c70,hem:0xce9a94});
export const shortSkirt=Object.freeze({y:.392,h:.207,wide:.72,deep:.63,color:0x698c83,hem:0x9cb2a3});
export const skirtGait=leg=>leg*.62;
export function skirtSway(gait){
 return {yaw:gait*.21,roll:gait*.12};
}
export function travelLook(form,index){
 if(form==='female')return index%6===1?'short-skirt':index%6===3?'long-skirt':'trousers';
 return index%3===0?'denim':'trousers';
}
export const khhUniform=kind=>
 kind==='beauty'||kind==='scent'||kind==='care'?{jacket:0xe3ddd4,accent:0x956c88,badge:0xbf936e,style:'beauty'}:
 kind==='gifts'||kind==='craft'||kind==='liquor'?{jacket:0xf2dfbf,accent:0xa76846,badge:0xdac099,style:'apron'}:
 kind==='airport'?{jacket:0x315f71,accent:0x87b2c1,badge:0xf0d093,style:'airport'}:
 {jacket:0x303c4d,accent:0xb6a2be,badge:0xe7c6a0,style:'tailored'};

const TAU=Math.PI*2;
const pulse=(v,a,b)=>v>a&&v<b?Math.sin(Math.PI*(v-a)/(b-a))**2:0;
export function clerkMotion(t,index,reduced,shop=true){
 if(reduced)return {wave:0,stock:0};
 const phase=((t+index*1.63)%11+11)%11;
 return {
  wave:pulse(phase,1.2,3.1)*(.78+.15*Math.sin(phase*TAU*2.7)),
  stock:shop?pulse(phase,5.4,8.2):0
 };
}
export function trolleyPose(gait,bob=0,distance=0){
 const bend=.029*gait;
 return {grip:[.456,.624+bob,-.175+bend],socket:[.643,.368,-.642+bend],
  case:[.659,.238,-.665+bend],wheel:[.659,.054,-.711+bend],wheelRoll:(distance/.051)%TAU};
}

// Raise the ankle only by the amount a toe or heel would enter the floor.
export function playerShoeLift(angle,skirt){
 const low=skirt?-.3965:-.396, front=skirt?.1695:.2155, back=skirt?-.0795:-.1095;
 return Math.max(0,.007-(.40+low*Math.cos(angle)-(angle>=0?front:back)*Math.sin(angle)));
}
export function crowdShoeLift(angle,skirt){
 return Math.max(0,.006-(.068-.051*Math.cos(angle)-(skirt?.1165:.1525)*Math.abs(Math.sin(angle))));
}
