import {t2PublicEscalator} from './airports/taoyuan-public-vertical.js';
import {defineTerminalSpace} from './engine/terminal-space.js';
// Authored game scale, not dimensions measured at Taoyuan Airport.
export const tpeHallLayout=Object.freeze({
 bounds:Object.freeze({minX:-17,maxX:17,minZ:-14.90,maxZ:5.35}),
 sideDoorX:16.84,bankHalfWidth:2.04, bankHalfDepth:.66,
 queueNear:-2.55,queueFar:-6.16,
 concourse:Object.freeze({minZ:-1.65,maxZ:3.1}),
});
// Two fictional, reciprocal game entrances share the north facade.
export const tpeHallSecurityDoors=Object.freeze([-6.5,6.5].map((x,i)=>Object.freeze({
 x,z:tpeHallLayout.bounds.minZ+.16,openingHalfWidth:2.24,width:1.68,pair:'t2-security-'+(i?'right':'left')
})));
export const tpeHallSecurityDoor=tpeHallSecurityDoors[1]; // legacy primary marker
export const tpeEntryCeiling=Object.freeze({minX:-16.23,maxX:16.23,minZ:1.06,maxZ:5.23,y:3.06});
export const tpeHallInfo=Object.freeze({x:-.6,z:-2.13,w:2.68,d:.65,point:Object.freeze({id:'tpe-hall-info',x:-.6,z:-1.19,h:'查看航廈資訊',radius:1.15})});
export const hallBanks=Object.freeze([-12,-4,4,12].map((x,i)=>Object.freeze({x,z:-7.10,n:10+i})));
export const hallBankBoxes=Object.freeze(hallBanks.map(({x,z})=>Object.freeze({
 minX:x-tpeHallLayout.bankHalfWidth,maxX:x+tpeHallLayout.bankHalfWidth,minZ:z-tpeHallLayout.bankHalfDepth,maxZ:z+tpeHallLayout.bankHalfDepth
})));
export const hallQueueRails=Object.freeze(hallBanks.flatMap(({x})=>[-1.60,1.60].map(side=>Object.freeze({
 minX:x+side-.07,maxX:x+side+.07,minZ:tpeHallLayout.queueFar,maxZ:tpeHallLayout.queueNear
}))));
export const tpeHallKiosks=Object.freeze([-10.1,0,10.3].flatMap((x,i)=>[-.63,.63].map((dx,j)=>({
 id:'t2-self-checkin-'+i+'-'+j,x:x+dx,z:-12.45,width:.50,depth:.50,height:1.16,
 kind:'kiosk',color:0x657c85
}))));
const fromRect=(o,i)=>({id:'fixed-'+i,x:(o.minX+o.maxX)/2,z:(o.minZ+o.maxZ)/2,width:o.maxX-o.minX,depth:o.maxZ-o.minZ,render:false});
export const tpeHallSpace=defineTerminalSpace({
 id:'t2hall',floor:'3F',bounds:tpeHallLayout.bounds,
 solids:[...hallBankBoxes.map(fromRect),...hallQueueRails.map((o,i)=>fromRect(o,i+4)),
 {id:'info',x:tpeHallInfo.x,z:tpeHallInfo.z,width:tpeHallInfo.w,depth:tpeHallInfo.d,render:false},...tpeHallKiosks,
 {id:'t2-public-escalator-ramp',x:t2PublicEscalator.lower.x,z:t2PublicEscalator.lower.z-1.95,width:1.72,depth:3.40,render:false}],
 fixtures:[tpeHallInfo.point,...hallBanks.map(b=>({id:'island-'+b.n,x:b.x,z:b.z}))],
 paths:[{id:'roving-west',x:-14,z:-10.45,toX:14,toZ:-10.45}]
});
export const tpeHallBlocks=tpeHallSpace.blocks;
export const tpeHallBlocked=tpeHallSpace.blocked;
