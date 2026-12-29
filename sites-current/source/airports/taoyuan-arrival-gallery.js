// Compressed game galleries derived from the published 2F wing silhouettes.
// T1's central connection is an authored game connector; no exact public
// location or airport procedure is claimed. Existing central save coordinates
// and the fictional arrival interaction remain intact.
import {defineTerminalSpace} from '../engine/terminal-space.js';
const rect=(id,l,r,n,s,kind,collision)=>({id,x:(l+r)/2,z:(n+s)/2,width:r-l,depth:s-n,kind,collision});
const near=-10.6,far=8.3,crossN=-1.5,crossS=4.5;
export function buildArrivalGallery(id,terminal,admit){
 const wing=terminal==='T1'?{cx:16,half:3.2,length:48,centre:6.6}:{cx:19.5,half:3.5,length:60,centre:7.6};
 const {cx,half,length,centre}=wing,wide=cx+half,inner=cx-half,end=length/2;
 const bounds={minX:-wide,maxX:wide,minZ:-end,maxZ:end};
 const floors=[rect('west gallery',-wide,-inner,-end,end,'floor',false),rect('east gallery',inner,wide,-end,end,'floor',false),
 rect('central arrival',-centre,centre,near,far,'floor',false),rect('west connector',-inner,-centre,crossN,crossS,'floor',false),
 rect('east connector',centre,inner,crossN,crossS,'floor',false)];
 const voids=[rect('central north void',-centre,centre,-end,near,'void',true),rect('central south void',-centre,centre,far,end,'void',true),
 ...[-1,1].flatMap(dir=>{const [l,r]=dir<0?[-inner,-centre]:[centre,inner];return [rect('north shoulder '+dir,l,r,-end,crossN,'void',true),rect('south shoulder '+dir,l,r,crossS,end,'void',true)]})];
 const spawn={x:cx,z:end-3,yaw:Math.PI};
 const route=[spawn,{x:cx,z:2.18},{x:0,z:2.18},{x:0,z:admit.z},{x:admit.x,z:admit.z}];
 const paths=[{id:'west',x:-cx,z:-end+1,toX:-cx,toZ:end-1},{id:'east',x:cx,z:-end+1,toX:cx,toZ:end-1},
 {id:'cross',x:-cx,z:2.18,toX:cx,toZ:2.18},{id:'admit',x:0,z:2.18,toX:0,toZ:-10.35}];
 const space=defineTerminalSpace({id,floor:'2F',bounds,solids:[...floors,...voids,{id:'arrival-desk',x:3.96,z:-7.32,width:1.14,depth:.48,kind:'desk'}],
  fixtures:[{id:'entry',x:cx,z:end-3,label:'下機'}, {id:'admit',x:admit.x,z:admit.z,label:'入境查驗（遊戲）'},{id:'down',x:0,z:-9.7,label:'往 1F 行李提領'}],
  paths,map:terminal==='T1'?{originX:28,originY:30,width:284,height:346,reverseZ:true}:{originX:65,originY:48,width:290,height:194,reverseZ:true}});
 return {space,spawn,route,wing};
}
export function drawArrivalGallery({g,box,sign,T,own,layout}){
 const {space,wing}=layout,c=(...a)=>box(g,...a);
 const floors=space.solids.filter(s=>s.kind==='floor');
 const isFloor=(x,z)=>floors.some(s=>Math.abs(x-s.x)<=s.width/2+.001&&Math.abs(z-s.z)<=s.depth/2+.001);
 const glass=T&&own?own(new T.MeshBasicMaterial({color:0x96c5d2,transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide})):null;
 // Render floor and perimeter from the same footprint; avoid glazing across
 // the adjacent slab joins. The centre lane contains no new scenery blockers.
 for(const s of floors){
  const l=s.x-s.width/2,r=s.x+s.width/2,n=s.z-s.depth/2,b=s.z+s.depth/2;
  c(0x536b76,s.x,-.21,s.z,s.width,.42,s.depth);
  c(0xe0e3dd,s.x,.012,s.z,s.width,.025,s.depth);
  for(let x=l+1.25;x<r;x+=2.5)c(0xc6d0d0,x,.027,s.z,.024,.008,s.depth);
  for(let z=n+1.25;z<b;z+=2.5)c(0xc6d0d0,s.x,.027,z,s.width,.008,.024);
  for(const [axis,edge,a,d,dir] of [['x',l,n,b,-1],['x',r,n,b,1],['z',n,l,r,-1],['z',b,l,r,1]]){
   const count=Math.ceil((d-a)/1.75),span=(d-a)/count;
   for(let i=0;i<count;i++){
    const along=a+(i+.5)*span,x=axis==='x'?edge:along,z=axis==='z'?edge:along;
    if(isFloor(x+(axis==='x'?dir*.08:0),z+(axis==='z'?dir*.08:0)))continue;
    if(axis==='z'&&Math.abs(z+10.6)<.05&&Math.abs(x)<1.65)continue;
    c(0x9daeb3,x,.18,z,axis==='x'?.16:span,.36,axis==='x'?span:.16);
    c(0x8c9fa6,x,1.50,z,.10,2.94,.10);
    c(0x8c9fa6,x,2.95,z,axis==='x'?.13:span,.13,axis==='x'?span:.13);
    if(glass){const pane=new T.Mesh(own(new T.PlaneGeometry(span-.06,2.48)),glass);pane.position.set(x,1.65,z);if(axis==='x')pane.rotation.y=Math.PI/2;g.add(pane);}
   }
  }
 }
 for(const p of space.paths){
  const dx=p.toX-p.x,dz=p.toZ-p.z,m=c(0x91b3b6,(p.x+p.toX)/2,.039,(p.z+p.toZ)/2,.10,.012,Math.hypot(dx,dz));
  m.rotation.y=Math.atan2(dx,dz);
 }
 for(const side of [-1,1]){
  const x=side*wing.cx;
  for(const z of [-wing.length/2+3,wing.length/2-3]){
   const m=sign(g,'入境  ARRIVALS',x,2.2,z,2.7,'#28517c');if(m?.rotation&&z>0)m.rotation.y=Math.PI;
  }
 }
 c(0x8aa6a4,3.96,.49,-7.32,1.14,.95,.48);
 sign(g,'入境  ↓  1F 行李提領',0,2.42,-9.26,3.6,'#28517c');
 sign(g,'中央入境走道',0,2.46,2.18,3.5,'#28517c');
}
