import {tpeWingYawOffset} from './taoyuan-central-layout.js';
import {wingLocalVector,uWings} from './kaohsiung-u.js';
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const isShopCameraZone=id=>uWings.includes(id);
export const isOrbitCameraAvailable=({dialog=false,passage=false,ride=false}={})=>!(dialog||passage||ride);
export const baseShopView=(zone,longRange=zone==='north')=>{
 const {x,z}=wingLocalVector(zone,longRange?13:9,longRange?22.52:15.59);
 return {yaw:wrap(Math.atan2(x,z)+tpeWingYawOffset(zone)),height:longRange?20:zone==='khh-departure'?17:13,radius:Math.hypot(x,z),maxHeight:longRange?26:zone==='khh-departure'?21:17,mode:'walk',facing:0};
};
export function dragShopView(current,x,y,dt){
 return {...current,yaw:wrap(current.yaw+x*dt*2.18),height:clamp(current.height-y*dt*9,5.8,current.maxHeight??17),
  mode:'orbit',facing:0};
}
export function frontShopView(points,player,side=0){
 let near=null,cost=Infinity;
 for(const {shop,x,z} of points){
  if(!shop|| (side&&side!==shop.dir))continue;
  const next=Math.hypot((player.x-x)*.74,player.z-z);
  if(next<cost){cost=next;near=shop;}
 }
 const facing=near?.dir??(side||-1);
 return {yaw:facing>0?Math.PI:0,height:7.35,radius:18,maxHeight:17,mode:'front',facing};
}
export function cameraRelativeInput(sx,sy,yaw){
 const c=Math.cos(yaw),s=Math.sin(yaw),scale=1/Math.max(1,Math.hypot(sx,sy));
 return {x:(c*sx+s*sy)*scale,z:(-s*sx+c*sy)*scale};
}

// Keep whole pieces of foreground scenery out of a front-facing view.
// The floor and characters stay complete instead of intersecting a near plane.
export function behindShopCamera(bounds,player,yaw,margin){
 const dx=-Math.sin(yaw),dz=-Math.cos(yaw);
 const frontX=dx>=0?bounds.max.x:bounds.min.x,frontZ=dz>=0?bounds.max.z:bounds.min.z;
 return dx*(frontX-player.x)+dz*(frontZ-player.z)<-margin;
}

// Slab test along the sightline to the player. Exclude the very ends
// so a low prop at the player's feet or an object past the camera
// does not vanish when using the general orbit.
export function blocksOrbitSight(bounds,aim,eye){
 let lo=.045,hi=.975;
 for(const axis of ['x','y','z']){
  const start=aim[axis],delta=eye[axis]-start;
  if(Math.abs(delta)<1e-6){
   if(start<bounds.min[axis]||start>bounds.max[axis])return false;
   continue;
  }
  const a=(bounds.min[axis]-start)/delta,b=(bounds.max[axis]-start)/delta;
  lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
  if(lo>hi)return false;
 }
 return true;
}
