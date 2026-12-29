// Map labels for existing named interactions, not a directory of real airport tenants.
const store=(zone,id,label,mapX,mapY,width)=>Object.freeze({zone,id,label,mapX,mapY,width});
export const tpeMapStores=Object.freeze([
 store('terminal','shop','二航精品櫃',209,152,68),
 store('terminal','portal','香氛・雨後森林',290,152,86),
 store('gateWalk','beauty','美妝選物',300,96,62)
]);
export function tpeStorePoint(zone,point){
 const named=tpeMapStores.find(shop=>(shop.zone===zone||zone==='atrium'&&shop.zone==='terminal')&&shop.id===point.id);
 return named?{...point,mapStoreName:named.label}:point;
}
