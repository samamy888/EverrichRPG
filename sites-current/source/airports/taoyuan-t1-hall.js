// Original compressed game coordinates, not surveyed values or counter assignments.
const bounds=Object.freeze({minX:-17,maxX:17,minZ:-8.2,maxZ:7.2});
export const t1Hall=Object.freeze({
 bounds, sideDoorX:bounds.maxX-.16, aDoorZ:bounds.maxZ-.16,
 streetDoorX:0,boardingX:Object.freeze([-10.2,10.2]),boardingZ:bounds.minZ+.16,
 aisle:Object.freeze({minZ:-1.70,maxZ:2.5}), counterZ:-5.55, deskHalfWidth:1.90,
 queueFar:-4.96,queueNear:-2.59
});
export const t1Banks=Object.freeze([-14,-6.4,-2.1,2.1,6.4,14].map((x,i)=>Object.freeze({
 x,label:(2*i+1)+'／'+(2*i+2),checkinZ:-1.03,
 id:i===1?'tpe-t1-checkin':'tpe-t1-checkin-'+(2*i+1)
})));
export const t1HallBlocks=Object.freeze(t1Banks.flatMap(({x})=>[
 {minX:x-1.93,maxX:x+1.93,minZ:t1Hall.counterZ-.53,maxZ:t1Hall.counterZ+.53},
 ...[-1.73,1.73].map(d=>({minX:x+d-.10,maxX:x+d+.10,minZ:t1Hall.queueFar,maxZ:t1Hall.queueNear}))
]));
export const t1HallBlocked=(x,z)=>t1HallBlocks.some(b=>x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ);

export function dressT1Hall({T,g,scene,box,disc,sign}){
 const {bounds:b,aisle,counterZ,deskHalfWidth,queueFar,queueNear}=t1Hall;
 const c=(...p)=>box(g,...p);
 const width=b.maxX-b.minX,depth=b.maxZ-b.minZ,mid=(b.maxZ+b.minZ)/2;
 const steel=0xdde3e3,glass=0xb2cad1,wood=0xb49874,trim=0x57676c;
 scene.background=new T.Color(0xc4d5dc);scene.fog=null;
 c(0xa2aaad,0,-.37,mid,width+.74,.58,depth+.68);
 for(let x=b.minX;x<b.maxX;x+=2){
  const w=Math.min(2,b.maxX-x);
  for(let z=b.minZ;z<b.maxZ;z+=2){
   const d=Math.min(2,b.maxZ-z);
   c((Math.round((x-b.minX+z-b.minZ)/2)%2)?0xdedbd3:0xd4d4cf,x+w*.5,-.038,z+d*.5,w-.019,.076,d-.019);
  }
 }
 for(const zz of [aisle.minZ,aisle.maxZ])c(0xa3b4b6,0,.012,zz,width-.26,.021,.063);
 const rib=(a,b,color=steel,thick=.17)=>{
  const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p),m=p.lerp(q,.5);
  const mesh=c(color,m.x,m.y,m.z,thick,d.length(),thick);
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return mesh;
 };
 // High curved profile and repeated silver frames with alternating skylights.
 // Keep the camera side open so the game floor stays readable from above.
 const roof=[[-8.39,4.77],[-6.15,6.26],[-3.87,7.02],[-1.60,7.19],[.4,6.94]];
 for(let i=0;i<=9;i++){
  const span=width/9,left=b.minX+i*span,x=left+span*.5;
  if(i<9){
   c(glass,x,2.37,b.minZ-.105,span-.10,4.6,.13);
   c(steel,x,1.04,b.minZ+.018,span,.094,.24);
  }
  c(trim,left,2.55,b.minZ-.035,.13,5.1,.21);
  for(let j=0;j<roof.length-1;j++){
   const [[za,ya],[zb,yb]]=roof.slice(j,j+2);
   const name=rib([left,ya,za],[left,yb,zb]);name.name='T1 · roof rib';
   if(i===9)continue;
   const z=(za+zb)*.5,y=(ya+yb)*.5;
   const panel=c(j%2===0?0xc4d3d7:0xe6e8e2,x,y+.08,z,span-.16,.075,Math.hypot(zb-za,yb-ya)-.014);
   panel.rotation.x=-Math.atan2(yb-ya,zb-za);
   rib([left,y-.24,z],[left+span,y-.24,z],j%2===0?0xcbdcde:0xb8c5c6,.061);
   if(j%2===0)c(0xf2f6eb,x,y-.13,z,3.30,.031,.087,true);
  }
 }
 c(0x879ea3,0,4.63,b.minZ-.035,width+.22,.17,.23);
 for(const x of [-14.58,-2.8,2.8,14.58]){
  // Slender columns sit at the back wall, outside the playable circulation.
  disc(g,steel,x,2.47,b.minZ-.01,.42,4.94,.42);
  rib([x,4.09,b.minZ],[x-.56,5.13,b.minZ+.89],steel,.144);
  rib([x,4.09,b.minZ],[x+.56,5.13,b.minZ+.89],steel,.144);
 }
 sign(g,'第一航廈 1F　出境資訊',0,4.03,-7.61,6.25,'#27475a');
 sign(g,'報到櫃台　CHECK-IN',0,2.87,-7.58,4.28,'#456066');
 for(const x of t1Hall.boardingX){
  for(const dx of [-.64,.64])c(0xb48b43,x+dx,.018,-4.60,.055,.016,6.2);
  for(const z of [-2.2,-4.4,-6.6])for(const side of [-1,1])c(0xb48b43,x+side*.17,.02,z,.46,.018,.078).rotation.y=-side*.68;
 }
 sign(g,'1F 室外路緣',0,2.62,4.90,3.35,'#29465a');
 sign(g,'← 航廈轉乘',-14.19,2.95,-3.97,3.60,'#29465a');
 for(const x of t1Hall.boardingX)sign(g,'↑ 登機手扶梯 3F',x,2.95,-3.97,2.45,'#29465a');

 for(const {x,label} of t1Banks){
  c(wood,x,.48,counterZ,deskHalfWidth*2,.92,1.02).name='T1 · check-in bank';
  c(0xe9e6dc,x,.962,counterZ,deskHalfWidth*2+.09,.12,1.10);
  for(const offset of [-1.22,0,1.22]){
   c(trim,x+offset,1.13,counterZ+.02,.54,.26,.14);
   c(0x9bc2bc,x+offset,1.18,counterZ+.101,.42,.11,.026,true);
  }
  sign(g,'報到 '+label,x,2.34,counterZ-.31,3.15,'#365a58');
  c(0xc5c8bc,x,.008,(queueFar+queueNear)/2,3.47,.014,queueNear-queueFar);
  for(const side of [-1.73,1.73]){
   c(0x596a6d,x+side,.63,(queueFar+queueNear)*.5,.035,.055,queueNear-queueFar);
   for(const z of [queueFar,queueNear-0.065]){
    disc(g,0x687a7c,x+side,.33,z,.057,.65,.057);
    disc(g,0x8e999a,x+side,.023,z,.16,.043,.16);
   }
  }
 }
}
