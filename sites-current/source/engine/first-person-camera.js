const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// Third-person yaw points from the avatar toward the camera; in first person
// keep that convention so movement inputs are shared by both camera modes.
export const firstPersonFromFacing=facing=>({yaw:wrap(facing+Math.PI),pitch:0});
export function turnFirstPerson(look,dx,dy,dt){
 const time=clamp(dt,0,.05);
 return {yaw:wrap(look.yaw-dx*time*2.18),pitch:clamp(look.pitch-dy*time*1.34,-.83,.83)};
}
export function firstPersonPose(player,look){
 const eye={x:player.x,y:player.y+1.29,z:player.z};
 const c=Math.cos(look.pitch);
 return {eye,target:{x:eye.x-Math.sin(look.yaw)*c,y:eye.y+Math.sin(look.pitch),z:eye.z-Math.cos(look.yaw)*c}};
}
export const firstPersonFacing=look=>wrap(look.yaw+Math.PI);
