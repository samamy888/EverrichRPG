// Public-facing, photo-inspired composition, not a survey or an airport route.
import {upLane,downLane,stepCount,stepPosition} from './escalators.js';
import {displayIsland,islandBounds,mapLandmark,t2Islands,trussCanopy,wayfinding} from './t2-photo-architecture.js';
export { atriumRidePoint } from './escalators.js';
export const atriumLower=upLane.lower, atriumUpper=upLane.upper;
// Extend the camera-side walkable floor, not the roofline or the upper deck.
// These scene units are authored for clearance; no distance is measured from photos.
const lowerFloor=Object.freeze({minZ:-6.55,maxZ:8.95,width:24.8});
const floorCenter=(lowerFloor.minZ+lowerFloor.maxZ)/2;
const floorDepth=lowerFloor.maxZ-lowerFloor.minZ;
const openWalk=Object.freeze({left:-10.36,right:10.36,near:4.78,far:7.85});
export const atriumFurnishings=Object.freeze([
 {minX:-4.57,maxX:-2.39,minZ:-1.98,maxZ:-1.22},
 {minX:4.53,maxX:6.71,minZ:-2.02,maxZ:-1.26},
 {minX:-6.19,maxX:-5.20,minZ:-1.51,maxZ:-.65},
 {minX:6.55,maxX:7.29,minZ:-1.95,maxZ:-1.17},
 {minX:9.82,maxX:10.75,minZ:-1.87,maxZ:-.83}
]);
export const photoAtriumFurnishings=Object.freeze(atriumFurnishings.map((b,i)=>i===1?islandBounds(t2Islands.atrium):b));
export const isAtrium=id=>id==='atrium'||id==='atriumDeck';

export function buildAtrium({T,g,scene,box,disc,sphere,sign,study=false,refined=false,photoT2=false}){
 g.name='PHOTO · atrium';
 const owned=new Set(),own=r=>(owned.add(r),r);
 const tint=(x,gray=0xbcbfc0)=>study?gray:x;
 const mat=(color,o={})=>own(new T.MeshStandardMaterial({color,...o}));
 const add=(geo,material,x,y,z)=>{
  const n=new T.Mesh(own(geo),material);n.position.set(x,y,z);g.add(n);return n;
 };
 const cube=(c,x,y,z,a,b,d,glow=false)=>box(g,tint(c),x,y,z,a,b,d,glow&&!study);
 const plane=(w,h,m,x,y,z)=>add(new T.PlaneGeometry(w,h),m,x,y,z);
 const steel=mat(tint(0xa9b8bf),{metalness:.25,roughness:.48});
 function tube(ax,ay,az,bx,by,bz,r=.052){
  const d=new T.Vector3(bx-ax,by-ay,bz-az),n=add(new T.CylinderGeometry(r,r,d.length(),8),steel,ax+d.x/2,ay+d.y/2,az+d.z/2);
  n.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return n;
 }
 let seed=1401;
 const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const image=(w,h,draw)=>{
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=own(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;return t;
 };
 const poly=(c,color,list)=>{
  c.fillStyle=color;c.beginPath();c.moveTo(...list[0]);for(const v of list.slice(1))c.lineTo(...v);c.closePath();c.fill();
 };
 scene.background=new T.Color(tint(0xb1c8d7,0xaeb2b5));scene.fog=null;
 cube(0x596972,0,-.36,floorCenter,25,.65,floorDepth+.10).name='T2 atrium · lower slab';
 cube(0x83979e,0,-.047,lowerFloor.maxZ-.10,24.68,.065,.15).name='T2 atrium · cutaway edge';
 const floorMap=!study?image(1024,608,(c,w,h)=>{
  c.fillStyle='#a6aca9';c.fillRect(0,0,w,h);
  for(let i=0;i<14500;i++){c.fillStyle=['#5f676742','#efeee080','#c1b49e5a','#56697636'][i%4];c.fillRect(rng()*w,rng()*h,.6+rng()*2.8,.6+rng()*1.55);}
  for(let x=10;x<w;x+=82){c.fillStyle='#66787660';c.fillRect(x,0,1.1,h);}
  for(let y=13;y<h;y+=73){c.fillStyle='#66787660';c.fillRect(0,y,w,1.1);}
  for(let i=0;i<12;i++){const x=i*83;poly(c,'#bbdbeb72',[[x,0],[x+68,0],[x+204,264],[x+128,264]]);poly(c,'#57758344',[[x+66,0],[x+76,0],[x+215,264],[x+205,264]]);}
  if(refined&&!photoT2){
   c.beginPath();c.moveTo(378,407);c.bezierCurveTo(489,369,495,318,577,315);c.bezierCurveTo(670,310,792,283,887,240);c.strokeStyle='#4869818c';c.lineWidth=19;c.stroke();
   c.strokeStyle='#a6b7bc96';c.lineWidth=4;c.stroke();
   for(const [x,y] of [[565,316],[682,303],[796,277],[865,250]])
    poly(c,'#efe5c6',[[x-10,y-4],[x+2,y-5],[x+2,y-9],[x+13,y-3],[x+4,y+4],[x+3,y+1],[x-8,y+2]]);
  }
  for(const x of [728,813,895]){
   const d=c.createRadialGradient(x,91,4,x,91,92);d.addColorStop(0,'#f4d5a27d');d.addColorStop(1,'#f4d5a200');c.fillStyle=d;c.fillRect(x-92,0,184,183);
  }
 }):null;
 const ground=plane(lowerFloor.width,floorDepth,mat(tint(0xf3f6f4),{map:floorMap,roughness:.53}),0,.009,floorCenter);
 ground.rotation.x=-Math.PI/2;ground.name='T2 atrium · continuous lower floor';
 // Low inlaid edges make the broader walk clear without adding blockers or
 // suggesting these are actual airside passenger markings.
 const {left:l,right:r,near,far}=openWalk;
 const inset=cube(0xb4c5ca,(l+r)/2,.011,(near+far)/2,r-l,.004,far-near);
 inset.name='T2 atrium · clear foreground walk';
 for(const z of [near,far])cube(0x719296,0,.014,z,r-l,.007,.043).name='T2 atrium · inlaid aisle edge';
 for(let x=l+.18;x<r;x+=2.10)cube(0x99aeb3,x,.016,far-.28,.040,.008,.47);
 // At both ends the wider lane feeds back into the same doorway axis.
 for(const dir of [-1,1]){
  const guide=cube(0x719296,dir*9.93,.014,2.49,.062,.007,4.56);
  guide.name='T2 atrium · inset return to existing doorway';
 }

 // Two-level atrium. Keep the upper roof edge cut away on the player side.
 cube(0x657581,0,2.55,-5.99,24.3,5.15,.55);
 const span=12.55,left=-2.40,right=10.15,deckZ=-4.25;
 cube(0xd5d8d0,(left+right)/2,2.98,deckZ,span,.32,3.25);
 cube(photoT2?0xc6cecd:0xc4b795,(left+right)/2,3.14,deckZ,span,.051,3.19);
 if(photoT2){
  for(let i=0;i<7;i++)cube(0xe1e1da,left+.89+i*1.78,2.90,-2.59,1.75,.18,.16);
  cube(0x576c77,(left+right)/2,2.77,-2.59,span,.034,.133);
 }
 cube(0xf0efe8,(left+right)/2,2.88,-2.61,span,.092,.12);
 const cleanGlass=own(new T.MeshBasicMaterial({color:tint(0xa7ccdd),transparent:true,opacity:.23,depthWrite:false,side:T.DoubleSide}));
 for(let i=0;i<7;i++){
  const x=-1.1+i*1.66;
  plane(1.61,.65,cleanGlass,x,3.52,-2.63);
  cube(0x7f99a4,x-.83,3.51,-2.60,.052,.77,.048);
 }
 cube(0x7d929e,4.28,3.91,-2.65,11.71,.061,.067);
 // Adjacent escalators stay physically separate, including handrails.
 const lanes=[upLane,downLane].map(lane=>{
  const {lower,upper,z,up}=lane,dx=upper.x-lower.x,dy=upper.y-lower.y;
  const ramp=cube(0x394650,lower.x+dx*.5,dy*.5-.17,z,Math.hypot(dx,dy),.13,1.16);
  ramp.rotation.z=Math.atan2(dy,dx);
  const steps=Array.from({length:stepCount},(_,i)=>cube(i%5===0?(up?0x6c8d88:0x8d7659):0x414b54,0,0,z,dx/stepCount*.99,.09,1.035));
  for(const edge of [z-.60,z+.60]){
   tube(lower.x,.70,edge,upper.x,dy+.70,edge,.054);
   tube(lower.x,.43,edge,upper.x,dy+.43,edge,.032);
   for(let i=0;i<7;i++){const u=i/6;tube(lower.x+dx*u,dy*u,edge,lower.x+dx*u,dy*u+.64,edge,.026);}
  }
  for(const [x,y] of [[lower.x-.40,0],[upper.x+.26,dy]]){
   cube(up?0x36877c:0xc69b62,x,y+.043,z,.44,.076,1.02,true);
  }
  const x=up?lower.x-.83:upper.x+.76,y=up?.018:dy+.016,dir=up?1:-1;
  for(const side of [-1,1]){
   const chevron=cube(up?0x5ac5b1:0xeac27d,x-.11*dir,y,z+side*.137,.36,.014,.072,true);
   chevron.rotation.y=dir*side*.67;
   chevron.name=up?'T2 atrium · UP floor chevron':'T2 atrium · DOWN floor chevron';
  }
  return {lane,steps};
 });
 // Original abstract stone/river installation, redrawn from scratch.
 cube(0x27414a,-6.78,2.64,-5.47,9.03,5.14,.28);
 const riverMap=!study?image(640,384,(c,w,h)=>{
  const b=c.createLinearGradient(0,0,0,h);b.addColorStop(0,'#466962');b.addColorStop(.34,'#29474d');b.addColorStop(1,'#172d39');c.fillStyle=b;c.fillRect(0,0,w,h);
  for(let i=0;i<490;i++){
   const x=rng()*w,y=rng()*h,k=4+rng()*36;
   poly(c,['#172b31a8','#49625568','#678b6958'][i%3],[[x-k,y],[x+k,y-6],[x+k*.55,y+k*.37],[x-k*.8,y+k*.41]]);
  }
  for(let j=0;j<9;j++){
   const x=51+j*65,midY=80+(j%3)*21;
   c.beginPath();c.moveTo(x-42,midY);c.bezierCurveTo(x-19,midY+33,x+40,midY+35,x+9,h-31);c.strokeStyle=j%2?'#1d648d':'#317c9e';c.lineWidth=15+4*(j%3);c.stroke();
   c.strokeStyle='#7dc7de9b';c.lineWidth=3+j%3;c.stroke();
  }
 }):null;
 plane(8.77,4.90,mat(tint(0xd5e8ee,0xaeb2b3),{map:riverMap,roughness:.8,emissive:study?0:0x0b2836,emissiveIntensity:.22}),-6.78,2.65,-5.307).name='PHOTO · river relief';
 for(let i=0;i<11;i++){
  const x=-10.77+i*.79;
  const n=cube(0x2f4950,x,2.48+rng()*1.20,-5.291,.21+rng()*.59,2.7+rng()*.7,.21);
  n.rotation.z=(rng()-.5)*.31;
 }
 // Blue daylight reads as glazing above. The purple shimmer stays in the grove.
 const roofPanels=own(new T.MeshBasicMaterial({color:tint(0x9ecbe1,0xc4c8ca),side:T.DoubleSide,transparent:true,opacity:.49,depthWrite:false}));
 if(photoT2)trussCanopy({T,g,add,own,tint},{xMin:-11.95,xMax:11.95,front:-3.15,back:-5.88,y:6.08});
 else for(let i=0;i<7;i++){
  const x=i*3.42-10.25;
  const panel=plane(3.32,2.40,roofPanels,x,6.10,-4.62);
  panel.rotation.x=-Math.PI/2+.11;
  tube(x-1.70,5.90,-5.80,x-1.70,6.28,-3.41,.055);
  tube(x-1.70,5.90,-5.80,x+1.70,6.28,-3.41,.037);
  tube(x+1.70,5.90,-5.80,x-1.70,6.28,-3.41,.037);
  if(i%2===0)tube(x-1.50,0,-5.74,x-1.50,6.03,-5.74,.098);
 }
 for(let i=0;i<6;i++){
  const x=-9.7+i*3.8;
  tube(x,5.15,-4.65,x,5.93,-4.65,.024);
  disc(g,tint(0xc6d9df),x,5.16,-4.65,.78,.071,.78);
  disc(g,tint(0xe5f2f4),x,5.115,-4.65,.65,.022,.65,!study);
  if(photoT2){
   disc(g,0xe7e8df,x,5.106,-4.65,1.12,.056,1.12);
   disc(g,0xffe9c3,x,5.065,-4.65,.91,.032,.91,true);
   disc(g,0xe1e0d5,x,4.988,-4.65,.58,.12,.58);
   disc(g,0xffe9c3,x,4.920,-4.65,.47,.023,.47,true);
  }
 }
 for(const z0 of [-5.82,-4.6,-3.42])tube(-11.94,6.03,z0,11.94,6.17,z0,.070);
 for(const x of [2.35,5.15,7.95]){
  cube(0x634f42,x,1.25,-5.21,2.68,2.47,.14);
  cube(0x94765e,x,2.53,-4.85,2.67,.21,.76);
  cube(0xffd599,x,2.37,-4.77,2.43,.048,.61,true);
  for(let j=0;j<3;j++)cube(0xc9ab84,x,1.01+j*.41,-5.04,2.32,.056,.30);
 }
 if(photoT2){
  displayIsland({g,box,disc},t2Islands.atrium);
  mapLandmark({T,g,add,own,texture:image,box},6.45,4.02,-4.80);
  wayfinding({g,box,sign},{x:6.05,y:2.24,z:-3.13,w:3.22,title:'免稅街  DUTY FREE',sub:'往右  ·  逛街與候機'});
 }
 for(const x of [-8.45,8.30]){
  if(photoT2&&x>0)continue;
  const label=x<0?'往二航報到大廳':'往免稅街・香氛櫃';
  cube(0x4a6275,x,1.25,-1.14,.072,2.51,.079);
  sign(g,label,x,2.49,-1.07,3.64,'#20374c');
 }
 if(refined){
  // Populate the sides, not the walking lane or the escalator entrance.
  for(const [x,z] of photoT2?[[-3.48,-1.6]]:[[-3.48,-1.6],[5.62,-1.65]]){
   cube(0x87735c,x,.34,z,1.88,.23,.47);
   cube(0x6b777a,x-.67,.13,z,.074,.26,.38);
   cube(0x6b777a,x+.67,.13,z,.074,.26,.38);
   for(let k=0;k<6;k++)cube(0xb69675,x,.476,z-.18+k*.074,1.86,.038,.053);
  }
  for(const [x,z] of [[-5.7,-1.08],[6.92,-1.55]]){
   cube(0x7a8a88,x,.28,z,.70,.56,.64);
   for(let j=0;j<6;j++)sphere(g,[0x5d795e,0x849570,0x769067][j%3],x+Math.cos(j*1.15)*.24,.78+(j%3)*.13,z+Math.sin(j*.94)*.19,.45,.59,.44);
  }
  for(let j=0;j<2;j++){
   const x=10.09+j*.39,z=-1.48;
   cube(0xa4b0b6,x,.59,z,.34,.38,.61);cube(0x526d7b,x,.82,z+.30,.37,.05,.045);
   for(const w of [-.13,.13])disc(g,0x333f45,x+w,.12,z,.104,.12,.105);
  }
 }
 sign(g,'上樓 ↑',-10.10,1.29,-2.51,1.19,'#215f58');
 sign(g,'下樓出口',-10.05,.99,-4.12,1.60,'#594329');
 sign(g,'下樓 ↓',-1.05,4.13,-4.72,1.42,'#594329');
 return {reveal(){},animate(t){for(const {lane,steps} of lanes)steps.forEach((step,i)=>{const p=stepPosition(i,study?0:t,lane);step.position.set(p.x,p.y-.038,p.z);});},dispose(){
  g.traverse(o=>{if(o.material?.map&&!owned.has(o.material)){o.material.map.dispose();o.material.dispose();o.geometry.dispose();}});
  for(const r of owned)r.dispose();
 }};
}
