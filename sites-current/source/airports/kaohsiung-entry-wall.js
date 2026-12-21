// Fictional airport interior partition, derived from the two game passages.
// Each opening is a real gap between the solid wall sections.
export function khhEntryWallSpans(doors,{minX,maxX}){
 const openings=[...doors].sort((a,b)=>a.center-b.center);
 let start=minX;
 const piers=[];
 for(const p of openings){
  piers.push([start,p.center-p.width]);
  start=p.center+p.width;
 }
 piers.push([start,maxX]);
 return {openings,piers};
}

export function dressKhhEntryWall({T,g,box,sign,doors,bounds,cutaway=false}){
 if(doors.length!==2)return;
 const {openings,piers}=khhEntryWallSpans(doors,bounds);
 const {dir,edge}=openings[0],z=d=>edge+dir*d;
 const shell=new T.Group();
 shell.name='KHH · integrated departures partition';
 if(cutaway)shell.userData.departureCut={axis:'z',edge,dir};
 g.add(shell);
 const b=(...a)=>box(shell,...a);
 const plaster=0xd9dcd6,base=0x7d898c,shadow=0x9ca5a1,metal=0x607579;
 const h=3.23,top=4.38,front=z(.035),wallZ=z(.34);
 for(const [lo,hi] of piers){
  const x=(lo+hi)/2,w=hi-lo;
  if(cutaway)box(g,base,x,.21,wallZ,w,.42,.54).name='KHH entry · low cutaway sill';
  b(plaster,x,h/2,wallZ,w,h,.61).name='KHH entry · solid pier';
  b(0xc5cec9,x,.285,z(.014),w,.56,.061);
  b(base,x,.079,z(-.019),w,.151,.051);
  for(let seam=lo+1.52;seam<hi-.13;seam+=1.52)
   b(0xb0bab6,seam,1.75,front,.021,2.36,.019);
 }
 b(plaster,0,(h+top)/2,wallZ,bounds.maxX-bounds.minX,top-h,.61).name='KHH entry · continuous lintel';
 b(0x9baba9,0,top,z(.02),bounds.maxX-bounds.minX,.115,.105);
 for(const p of openings){
  const x=p.center,w=p.width*2;
  const facingCheckin=dir<0;
  // The long cheeks start at the face of the partition, never in front
  // of the clear width. They return into the passage behind the lintel.
  for(const side of [-1,1]){
   b(shadow,x+side*(p.width+.099),h/2,z(.805),.198,h,1.01).name='KHH entry · recessed jamb';
   b(metal,x+side*(p.width+.043),h/2,z(.041),.086,h,.075);
   b(base,x+side*(p.width+.054),.081,z(.80),.108,.162,.99);
  }
  b(shadow,x,h+.055,z(.68),w,.11,1.36);
  b(0xf8eccc,x,h+.005,z(.62),w*.78,.018,.105,true).name='KHH entry · recessed light';
  // A shallow interior beyond the transition plane grounds the opening
  // in the adjacent room instead of showing the world background.
  b(0xc8c8c1,x,-.040,z(1.40),w,.095,2.87).name='KHH entry · continuous threshold';
  for(const s of [-1,1])b(0xb8c2bc,x+s*(p.width+.055),h/2,z(2.01),.11,h,1.91);
  b(facingCheckin?0xb8ceca:0xd4d3c4,x,1.66,z(3.01),w+.27,3.32,.14);
  b(facingCheckin?0x8caaa5:0xa4ada2,x,.51,z(2.93),w,.071,.035);
  b(0x879a94,x,.009,z(-.106),w,.009,.052);
  const plate=sign(shell,facingCheckin?'出境通關  DEPARTURES':'返回報到大廳  CHECK-IN',x,3.69,z(-.028),w*.96,'#234f60');
  plate.rotation.y=facingCheckin?0:Math.PI;
  plate.scale.y=.63;
 }
}
