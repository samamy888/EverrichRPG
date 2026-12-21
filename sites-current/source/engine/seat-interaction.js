export const seatAction='fixture-seat',standAction='fixture-stand';
const offsets=[.54,.64,.76,.88,1.02,1.18,1.38,1.57];
export const markSeat=(mesh,yaw=0,offset=0)=>{if(mesh?.userData)mesh.userData.worldSeat={yaw,offset};return mesh;};
export function clearSeatSpot(p,b,blocked){
 return p&&p.x>b.minX+.17&&p.x<b.maxX-.17&&p.z>b.minZ+.17&&p.z<b.maxZ-.17&&[[0,0],[.14,0],[-.14,0],[0,.14],[0,-.14]].every(([dx,dz])=>!blocked(p.x+dx,p.z+dz));
}
export function seatApproaches(seat,b,blocked){
 const s=Math.sin(seat.yaw),c=Math.cos(seat.yaw);
 return offsets.flatMap(d=>[0,.23,-.23].map(side=>({x:seat.x+s*d+c*side,z:seat.z+c*d-s*side}))).filter(p=>clearSeatSpot(p,b,blocked));
}
export function buildSeatFixtures(T,root,bounds,blocked,extra=[]){
 root.updateMatrixWorld(true);
 const out=[],center=new T.Vector3(),q=new T.Quaternion(),look=new T.Vector3(),side=new T.Vector3();
 const add=seat=>{
  if(seat.x<bounds.minX||seat.x>bounds.maxX||seat.z<bounds.minZ||seat.z>bounds.maxZ)return;
  const approaches=seatApproaches(seat,bounds,blocked);
  if(approaches.length)out.push({seat,approaches});
 };
 root.traverse(o=>{
  const spec=o.userData.worldSeat;if(!spec||!o.isMesh)return;
  const box=new T.Box3().setFromObject(o);if(box.isEmpty())return;
  box.getCenter(center);o.getWorldQuaternion(q);side.set(spec.offset??0,0,0).applyQuaternion(q);
  look.set(Math.sin(spec.yaw),0,Math.cos(spec.yaw)).applyQuaternion(q);
  add({x:center.x+side.x,z:center.z+side.z,y:box.max.y,yaw:Math.atan2(look.x,look.z)});
 });
 extra.forEach(add);return out;
}
export function nearestSeat(fixtures,from,floorY,blocked){
 let best=null,limit=.68;
 for(const {seat,approaches} of fixtures){
  if(Math.abs(from.x-seat.x)>2.2||Math.abs(from.z-seat.z)>2.2||seat.y-floorY<.20||seat.y-floorY>.86)continue;
  for(const p of approaches){
   const d=Math.hypot(from.x-p.x,from.z-p.z);if(d>=limit)continue;
   if([.25,.50,.75,1].some(t=>blocked(from.x+(p.x-from.x)*t,from.z+(p.z-from.z)*t)))continue;
   best={id:seatAction,h:'坐下休息',...p,seat};limit=d;
  }
 }
 return best;
}
export function standFromSeat(sitting,bounds,blocked){
 const spot=[sitting.from,...seatApproaches(sitting.seat,bounds,blocked)].find(p=>clearSeatSpot(p,bounds,blocked));
 return spot&&{...spot};
}

// The C rig's leg is a single node. Rotate the lower vertices around a knee
// hinge once, cache the posed geometry, and use the original when standing.
const kneeCache=new WeakMap();
export function setCSeatPose(T,rig,active){
 if(!rig?.legs?.length)return;
 let state=kneeCache.get(rig);
 if(!state&&!active)return;
 if(!state){
  const entries=[],pad=rig.root.getObjectByName('Soft support shadow');
  rig.root.updateWorldMatrix(true,true);
  for(const leg of rig.legs){
   const inv=leg.matrixWorld.clone().invert();
   leg.traverse(mesh=>{
    if(!mesh.isMesh||!mesh.geometry?.attributes?.position)return;
    const source=mesh.geometry,bent=source.clone(),pos=bent.attributes.position;
    const toLeg=inv.clone().multiply(mesh.matrixWorld),back=toLeg.clone().invert();
    const p=new T.Vector3(),knee=-.137;
    for(let i=0;i<pos.count;i++){
     p.fromBufferAttribute(pos,i).applyMatrix4(toLeg);
     const a=Math.max(0,Math.min(1,(knee+.025-p.y)/.050))*Math.PI/2;
     const dy=p.y-knee,z=p.z;p.y=knee+dy*Math.cos(a)-z*Math.sin(a);p.z=dy*Math.sin(a)+z*Math.cos(a);
     p.applyMatrix4(back);pos.setXYZ(i,p.x,p.y,p.z);
    }
    pos.needsUpdate=true;bent.computeVertexNormals();bent.computeBoundingBox();bent.computeBoundingSphere();entries.push({mesh,source,bent});
   });
  }
  state={entries,pad,active:false};kneeCache.set(rig,state);
 }
 if(state.active!==active){
  for(const {mesh,source,bent} of state.entries)mesh.geometry=active?bent:source;
  if(state.pad)state.pad.visible=!active;state.active=active;
 }
 if(active){
  for(const leg of rig.legs){leg.position.z=.005;leg.position.y=.3412;leg.rotation.x=-Math.PI/2;}
  for(const arm of rig.arms)arm.rotation.x=-.29;
 }
}
