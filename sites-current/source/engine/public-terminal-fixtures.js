// Authored public information points share the scene and map fixture records.
// These are game additions, not a directory of exact real-world tenant positions.
export const publicInfoPoints=space=>Object.freeze(space.fixtures.filter(p=>p.info).map(p=>Object.freeze({
 id:'fixture-public-info',fixtureId:p.id,x:p.x,z:p.z,h:p.label,radius:1.25,info:p.info
})));
export function drawPublicInfoBoard(c,{x,z,width:w,depth:d}){
 c(0x385765,x,.12,z,w,.22,d);
 c(0x526f7b,x,.74,z,w*.16,1.35,d*.65);
 c(0x355563,x,1.45,z,w,1.13,d*.53);
 c(0xd6e7e7,x,1.45,z+d*.278,w*.86,.96,.028);
 for(let row=0;row<4;row++)c(row===0?0x417a91:0x92afb3,x,1.78-row*.19,z+d*.30,w*.62,.075,.017);
}
