// Camera-relative input and collision in the current room's local coordinates.
export function cameraInput(sx,sy,out){
 const power=Math.min(1,Math.hypot(sx,sy));
 return out.set(.866*sx+.5*sy,-.5*sx+.866*sy).normalize().multiplyScalar(power);
}
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
export function moveInRoom(pos,vector,dt,bounds,speed,clipEdges,isBlocked){
 const ox=pos.x,oz=pos.z;
 const candidate={x:clamp(ox+vector.x*dt*speed,bounds.minX,bounds.maxX),z:clamp(oz+vector.y*dt*speed,bounds.minZ,bounds.maxZ)};
 const step=clipEdges?clipEdges(candidate):candidate;
 if(!isBlocked(step.x,oz))pos.x=step.x;
 if(!isBlocked(pos.x,step.z))pos.z=step.z;
 return Math.hypot(pos.x-ox,pos.z-oz);
}
export const insideRect=(b,x,z)=>x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ;
export const beltAt=(belts,pos)=>belts?.find(b=>insideRect(b,pos.x,pos.z));
export function walkBelt(b,pos,dt){
 if(!b)return pos.x;
 const step=(b.dir??1)*(b.speed??1.8)*dt;
 return b.vertical?clamp(pos.z+step,b.minZ,b.maxZ):clamp(pos.x+step,b.minX,b.maxX);
}
