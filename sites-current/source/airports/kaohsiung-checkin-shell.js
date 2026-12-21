import {checkinBounds as b,checkinGateX as gate,checkinHeight as height} from './kaohsiung-checkin-size.js';
export function dressKhhCheckinShell({T,g,box,own}){
 const groups={};
 for(const key of ['rear','west','east']){
  const group=new T.Group();group.name='KHH 3F · '+key+' cutaway wall';groups[key]=group;g.add(group);
 }
 const back=b.minZ-.15;
 for(const [l,r] of [[b.minX,-gate-1.84],[-gate+1.84,gate-1.84],[gate+1.84,b.maxX]]){
  box(groups.rear,0xf2f2ed,(l+r)/2,1.6,back,r-l,3.20,.22);
 }
 box(groups.rear,0xe9eeeb,0,5.15,back,b.maxX-b.minX,3.9,.22);
 const glazing=own(new T.MeshBasicMaterial({color:0xd0ebf5,transparent:true,opacity:.71,depthWrite:false,side:T.DoubleSide}));
 for(const side of [-1,1]){
  const x=(side<0?b.minX:b.maxX)+side*.11;
  const part=groups[side<0?'west':'east'];
  for(let i=0;i<8;i++){
   const step=(b.maxZ-b.minZ)/8,z=b.minZ+(i+.5)*step;
   box(part,0xe2e8e3,x,1.54,z,.19,3.08,step+.02);
   box(part,0xeef1ec,x,6.71,z,.19,1.34,step+.02);
   const pane=new T.Mesh(own(new T.PlaneGeometry(step-.18,2.96)),glazing);
   pane.rotation.y=Math.PI/2;pane.position.set(x,4.54,z);part.add(pane);
   box(part,0xcbd7d8,x,4.55,z-step/2,.23,3.16,.13);
  }
 }
 return {rear:groups.rear,view(camera){
  const high=camera.y>height*.9;
  groups.rear.visible=!high&&camera.z>b.minZ-.14;
  groups.west.visible=!high&&camera.x>b.minX+.12;
  groups.east.visible=!high&&camera.x<b.maxX-.12;
 }};
}
