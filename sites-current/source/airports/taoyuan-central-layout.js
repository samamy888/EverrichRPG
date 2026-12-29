import {t2CorridorBounds} from './taoyuan-corridor-layout.js';
// Game scene layout inspired by the user's H-shaped public map. The two
// existing retail/atrium scene modules share one ground level and coordinate
// system; "terminal" survives only as a legacy save/link alias.
export const centralZone='atrium',legacyRetailZone='terminal';
export const canonicalTpeZone=id=>id===legacyRetailZone?centralZone:id;
export const retailOffset=11.5-t2CorridorBounds.terminal.minX;
export const centralBounds=Object.freeze({minX:-11.5,maxX:retailOffset+t2CorridorBounds.terminal.maxX,minZ:-5.65,maxZ:8.2});
export const centralWingDoors=Object.freeze({
 dPier:Object.freeze({axis:'x',edge:centralBounds.minX+.16,dir:-1,center:.25,width:1.35,wingAxis:'z',wingDir:1,wingCenter:.8,label:'D 區候機'}),
 gateWalk:Object.freeze({axis:'x',edge:centralBounds.maxX-.16,dir:1,center:.25,width:1.35,wingAxis:'z',wingDir:1,wingCenter:0,label:'C 區候機'})
});
export const centralRetailPoint=(p)=>({...p,x:p.x+retailOffset,
 ...(typeof p.npcLabelFoot==='object'?{npcLabelFoot:{...p.npcLabelFoot,x:p.npcLabelFoot.x+retailOffset}}:{}),
 ...(p.shop?.door?{shop:{...p.shop,door:{...p.shop.door,x:p.shop.door.x+retailOffset}}}:{})
});
export const centralRetailPoints=Object.freeze([
 centralRetailPoint({id:'shop',x:-4,z:-2.5,h:'逛精品櫃',mapStoreName:'二航精品櫃',npcLabelFoot:{x:-4.21,z:-4.21},npcLabelRange:.36,shop:{key:'terminal',title:'二航精品櫃',door:{x:-4,z:-2.25,dir:-1,half:1.78}}}),
 centralRetailPoint({id:'portal',x:4.7,z:-2.65,h:'試聞雨後森林',mapStoreName:'香氛・雨後森林'}),
 centralRetailPoint({id:'lounge',x:4.5,z:3.65,h:'坐下休息'})
]);
export const centralForestReturn=Object.freeze({x:retailOffset+4.7,z:-1.82,yaw:0});
export const centralRetailArrival=Object.freeze({x:retailOffset,z:3.6,yaw:Math.PI});
export const isTpeWing=id=>['dPier','gateWalk','t1a','t1gates'].includes(id);
// Local wing geometry is preserved; orient the camera and overview together
// so the long axis reads vertically and the connector faces the central hall.
export const tpeWingYawOffset=id=>(id==='dPier'||id==='tpe-t1-departure-control')?-Math.PI/2:['gateWalk','t1a','t1gates'].includes(id)?Math.PI/2:0;
