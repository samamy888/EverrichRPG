// Only explicitly marked, immutable ground fixtures are eligible. Camera
// cutaways, seat interaction meshes, animated belts and transparent glass keep
// their independent scene objects. Shared geometry/material remain owned by
// the existing primitive caches.
const tag='staticAirportFloor';
export const markStaticFloor=mesh=>{
 if(mesh?.isMesh)mesh.userData[tag]=true;
 return mesh;
};

export function batchStaticFloors(T,root){
 const groups=new Map();
 root.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||!o.userData[tag]||!o.parent||!o.visible||o.children.length||
   o.material?.transparent||Array.isArray(o.material)||o.material?.map||o.layers.mask!==1||
   o.name||Object.keys(o.userData).some(k=>k!==tag))return;
  const key=[o.parent.uuid,o.geometry.uuid,o.material.uuid,o.castShadow,o.receiveShadow,o.renderOrder].join(':');
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(o);
 });
 let before=0,after=0;
 for(const objects of groups.values()){
  if(objects.length<2)continue;
  const first=objects[0],parent=first.parent;
  const batch=new T.InstancedMesh(first.geometry,first.material,objects.length);
  batch.name='Airport static floor batch';batch.userData[tag]=true;
  batch.castShadow=first.castShadow;batch.receiveShadow=first.receiveShadow;batch.renderOrder=first.renderOrder;
  objects.forEach((o,i)=>{if(o.matrixAutoUpdate)o.updateMatrix();batch.setMatrixAt(i,o.matrix);parent.remove(o);});
  batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();parent.add(batch);
  before+=objects.length;after++;
 }
 return {before,after,saved:before-after};
}
export function disposeStaticFloorBatches(root){
 root.traverse(o=>{if(o.isInstancedMesh&&o.userData[tag])o.dispose();});
}
