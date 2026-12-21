// Compressed decorative 3F ramps, not lane-by-lane airport measurements.
// MOTC: south ingress, north egress, T2 departure traffic joins 航站北路.
// https://www.motc.gov.tw/ch/app/data/view?id=14&module=news&serno=86cb6ae1-1314-4992-8b22-facf89cf7bd9
export const tpeCurbRoadEnds=Object.freeze([
 Object.freeze({id:'south-approach',side:-1,length:15,bend:5.9,fall:.84}),
 Object.freeze({id:'north-egress',side:1,length:17,bend:7.5,fall:1.28})
]);
export function curbRampPoint(end,t,lateral=0){
 const x=end.side*(12.86+end.length*(t-.15*t*t)),z=5.43+end.bend*t*t;
 const dx=end.side*end.length*(1-.30*t),dz=2*end.bend*t,norm=Math.hypot(dx,dz);
 return {x:x-lateral*dz/norm*end.side,y:-.107-end.fall*t*t,z:z+lateral*dx/norm*end.side};
}
export function dressCurbRoadEnds({T,g,own,box}){
 const root=new T.Group();root.name='T2 curb · open approach and exit';g.add(root);
 const material=color=>own(new T.MeshStandardMaterial({color,roughness:.88,side:T.DoubleSide}));
 const asphalt=material(0x465763),deck=material(0x788b95),line=material(0xe5e7e0),outer=material(0xe2c37c);
 function ribbon(end,name,a,b,dy,mat,t0=0,t1=1,steps=30,drop=0){
  const positions=[],indices=[];
  for(let i=0;i<=steps;i++){
   const t=t0+(t1-t0)*i/steps;
   for(const [offset,shift] of [[a,0],[b,-drop]]){
    const p=curbRampPoint(end,t,offset);positions.push(p.x,p.y+dy+shift,p.z);
   }
   if(i){const n=(i-1)*2;if(end.side>0)indices.push(n,n+1,n+2,n+1,n+3,n+2);else indices.push(n,n+2,n+1,n+1,n+2,n+3);}
  }
  const geo=own(new T.BufferGeometry());geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,mat);mesh.name=name;root.add(mesh);
 }
 for(const end of tpeCurbRoadEnds){
  const k='T2 ramp · '+end.id;
  ribbon(end,k+' deck',-3.04,3.04,-.20,deck);
  ribbon(end,k+' asphalt',-2.85,2.85,0,asphalt);
  for(const edge of [-2.78,2.78]){
   ribbon(end,k+' shoulder',edge-.04,edge+.04,.016,outer);
   ribbon(end,k+' fascia',edge,edge,-.009,deck,0,1,30,.20);
   ribbon(end,k+' curb rail',edge,edge,.28,deck,0,1,30,.26);
  }
  for(let i=0;i<12;i++){
   const t=.019+i*.081;
   ribbon(end,k+' divider',-.277,-.203,.018,line,t,t+.042,3);
  }
  if(box)for(const t of [.34,.72]){
   const p=curbRampPoint(end,t,.06),bottom=-3.6,height=p.y-bottom-.17;
   box(root,0x8b9da4,p.x,bottom+height*.5,p.z,.60,height,.67);
  }
 }
 return root;
}
