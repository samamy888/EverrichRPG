// Authored game scale, not dimensions measured at Taoyuan Airport.
export const tpeHallLayout=Object.freeze({
 bounds:Object.freeze({minX:-17,maxX:17,minZ:-12.15,maxZ:5.35}),
 sideDoorX:16.84,bankHalfWidth:2.04, bankHalfDepth:.66,
 queueNear:-2.55,queueFar:-6.16,
 concourse:Object.freeze({minZ:-1.65,maxZ:3.1}),
});
export const tpeEntryCeiling=Object.freeze({minX:-16.23,maxX:16.23,minZ:1.06,maxZ:5.23,y:3.06});
export const tpeHallInfo=Object.freeze({x:-.6,z:-2.13,w:2.68,d:.65,point:Object.freeze({id:'tpe-hall-info',x:-.6,z:-1.19,h:'查看航廈資訊',radius:1.15})});
export const hallBanks=Object.freeze([-12,-4,4,12].map((x,i)=>Object.freeze({x,z:-7.10,n:10+i})));
export const hallBankBoxes=Object.freeze(hallBanks.map(({x,z})=>Object.freeze({
 minX:x-tpeHallLayout.bankHalfWidth,maxX:x+tpeHallLayout.bankHalfWidth,minZ:z-tpeHallLayout.bankHalfDepth,maxZ:z+tpeHallLayout.bankHalfDepth
})));
export const hallQueueRails=Object.freeze(hallBanks.flatMap(({x})=>[-1.60,1.60].map(side=>Object.freeze({
 minX:x+side-.07,maxX:x+side+.07,minZ:tpeHallLayout.queueFar,maxZ:tpeHallLayout.queueNear
}))));
export const tpeHallBlocks=Object.freeze([...hallBankBoxes,...hallQueueRails,Object.freeze({minX:tpeHallInfo.x-tpeHallInfo.w/2,maxX:tpeHallInfo.x+tpeHallInfo.w/2,minZ:tpeHallInfo.z-tpeHallInfo.d/2,maxZ:tpeHallInfo.z+tpeHallInfo.d/2})]);
export const tpeHallBlocked=(x,z)=>tpeHallBlocks.some(b=>x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ);
