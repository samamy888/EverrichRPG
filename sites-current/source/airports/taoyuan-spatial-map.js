// Shared SVG styling/shape primitives. These trace the game layout, not a surveyed airport plan.
export const insetPlanShape=(x,y,w,h,k=8)=>`M${x+k} ${y}H${x+w-k}L${x+w} ${y+k}V${y+h-k}L${x+w-k} ${y+h}H${x+k}L${x} ${y+h-k}V${y+k}Z`;
export function tpeSpatialArea(put,id,d,tone,active){
 put('path',{d,transform:'translate(0 3)',class:'tpe-plan-depth','aria-hidden':'true'});
 put('path',{d,class:'tpe3f-zone '+tone+(active?' tpe3f-here':''),'data-area':id,...(active?{'aria-current':'location'}:{})});
}
export function tpePlanGrid(svg,node,id,width,height){
 const defs=node('defs',{}),pattern=node('pattern',{id,width:16,height:16,patternUnits:'userSpaceOnUse'});
 pattern.append(node('path',{d:'M16 0H0V16',class:'tpe-plan-grid'}));defs.append(pattern);
 svg.append(defs);svg.append(node('rect',{width,height,fill:`url(#${id})`,'aria-hidden':'true'}));
}
