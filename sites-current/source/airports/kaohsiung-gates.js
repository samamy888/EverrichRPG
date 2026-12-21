import {markSeat} from '../engine/seat-interaction.js';
// Original, compressed lounges. The published gate ranges and traveler-facing
// materials are references, not a reconstruction of real access or equipment.
import {concourseDepth as d,wingX} from './kaohsiung-wing-layout.js';
import {retailRowsFor} from './kaohsiung-retail.js';
import {wait,clerk} from '../engine/crowd-model.js';
const east='khh-east',west='khh-lounge';
// Each number branches independently from the same playable aisle.
// Positive Z is the outer edge of the U in both rooms. Longitudinal
// offsets are intentionally for play, not measured from the airport.
const layout={
 [east]:{21:[44.1,1],22:[23.8,1],23:[7.4,1],24:[53.2,-1],25:[34.7,-1],26:[15.2,-1]},
 [west]:{27:[40.4,-1],28:[22.8,-1],29:[6.3,-1],30:[52.7,1],31:[33.7,1],32:[15.5,1]},
};
const scale=.83,halfBay=2.61,baseDepth=9.03;
export const oldGateDestination=id=>id==='khh-east-gates'?east:id==='khh-west-gates'?west:id;
export const wingGateBounds=b=>({...b,minZ:-15.70,maxZ:15.70});
export const khhGateNumbers=id=>Object.keys(layout[id]).map(Number);
export function khhGatePlacement(id,n){
 const [along,side]=layout[id][n];
 return {n,along,side,x:wingX(id,along),z:side*(baseDepth+(n%3)*.13)};
}
export const gateToWing=(id,p,n=p.gate)=>{
 const {x,z,side}=khhGatePlacement(id,n),facing=-side;
 return {...p,x:x+p.x*scale*facing,z:z+p.z*facing,...(p.yaw==null?{}:{yaw:p.yaw+(side===1?Math.PI:0)})};
};
const pockets=id=>khhGateNumbers(id).map(n=>khhGatePlacement(id,n));
const accent=[0xcfa657,0xa97667,0x7a9c93,0x799f69,0x6dacae,0xd09b68,0xa87c5b,0xa981a1,0x6b90a4,0x9b8cac,0x55a0b7,0xbb826d];
const themes=['電影時光','織紋風景','悅讀文學','濕地候鳥','島嶼風景','幸福滋味','藝陣光影','原藝丰采','港都印象','福蝶飛舞','藍海記憶','藝桐作客'];
export const khhGatePoint=n=>({x:1.62,z:-3.38,gate:n,id:n===23?'khh-boarding':'notice',radius:.91,
 h:n===23?'23 號門 · 掃登機證':n+' 號門 · 航班牌',...(n===23?{}:{body:'目前沒有可搭乘的遊戲航班，可以在這裡候機、看窗景。海風島的模擬航班請到東翼 23 號門。'})});
const block=(x,z,w,d)=>({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
const deskZ=-4.78,seatRows=[-1.72,-.39,.94,2.27];
// KIA public exhibition: Gate 23 is the literature lounge.
// Game-scale woodland-blue carpet and a low, curved wood bookshelf.
export const gate23Reading=Object.freeze({x:-1.55,z:-4.49,r:.86,segments:11});
const readingShelf=Array.from({length:gate23Reading.segments},(_,i)=>{
 const {x,z,r,segments}=gate23Reading;
 const a=Math.PI*.26+i*Math.PI*1.48/(segments-1);
 return {x:x+r*Math.sin(a),z:z+r*Math.cos(a),a};
});
export const gate23ReadingBlocks=()=>readingShelf.map(({x,z})=>block(x,z,.40,.40));
export function dressGate23Reading(g,box){
 const wood=0xc78f55,edge=0xefc997,tomes=[0x546779,0x9c5149,0xa38450,0x466c63,0xc6ad80];
 for(const [i,{x,z,a}] of readingShelf.entries()){
  const segment=(ink,y,w,h,d,v=0)=>box(g,ink,x+Math.sin(a)*v,y,z+Math.cos(a)*v,w,h,d);
  for(const y of [.105,.52,.94,1.32]){
   const plank=segment(y===1.32?edge:wood,y,.42,.061,.28);plank.rotation.y=a;
   plank.name='KHH G23 · curved bookcase shelf';
  }
  const back=segment(wood,.69,.40,1.21,.047,.11);back.rotation.y=a;
  for(const [j,y] of [.31,.73,1.12].entries()){
   for(let k=0;k<3;k++){
    const slide=(k-1)*.088;
    const book=box(g,tomes[(i+j+k)%tomes.length],x+Math.cos(a)*slide,y+(k%2)*.021,z-Math.sin(a)*slide,.066,.267+(k%2)*.042,.169);
    book.rotation.y=a;book.name='KHH G23 · reading collection';
   }
  }
 }
}

// Only actual store and gate footprints extend beyond the wide shell.
export function wingPerimeterBlocks(id,shell){
 const blocks=[];
 for(const side of [-1,1]){
  const edge=side===1?shell.maxZ:-shell.minZ;
  const clip=(l,r,end)=>{
   if(r-l>.005)blocks.push(side===1?{minX:l,maxX:r,minZ:end,maxZ:16}:{minX:l,maxX:r,minZ:-16,maxZ:-end});
  };
  const extras=[
   ...pockets(id).filter(p=>p.side===side).map(p=>[p.x-halfBay,p.x+halfBay,Math.abs(p.z)+6.38]),
   ...retailRowsFor(id).filter(p=>p.dir===side).map(p=>[p.minX,p.maxX,Math.max(edge,Math.abs(p.z)+p.depth-.24)]),
  ].sort(([a],[b])=>a-b);
  let start=shell.minX-.8;
  for(const [l,r,end] of extras){clip(start,l,edge);clip(l,r,end);start=r;}
  clip(start,shell.maxX+.8,edge);
  for(const row of retailRowsFor(id).filter(p=>p.dir===side)){
   for(const gap of row.gaps.filter(q=>!q.open)){
    const a=row.z+row.dir*.23,b=row.z+row.dir*(row.depth-.1);
    blocks.push({minX:gap.minX-.055,maxX:gap.maxX+.055,minZ:Math.min(a,b),maxZ:Math.max(a,b)});
   }
  }
  for(const gate of pockets(id).filter(p=>p.side===side)){
   const a=gate.z-side*2.95,b=gate.z+side*6.47;
   for(const x of [gate.x-halfBay,gate.x+halfBay]){
    blocks.push({minX:x-.08,maxX:x+.08,minZ:Math.min(a,b),maxZ:Math.max(a,b)});
   }
  }
 }
 return blocks;
}
export function inlineKhhGateData(id,journey={}){
 const gates=khhGateNumbers(id);
 const into=(n,p)=>gateToWing(id,p,n);
 return {
  blocks:gates.flatMap(n=>[
   block(1.58,deskZ,1.53,.80),...seatRows.map(z=>block(-1.11,z,3.39,.72)),block(0,d.glassLocal+.20,5.8,.48),
   ...(n===29?[block(1.88,2.32,1.53,.75)]:[]),...(n===23?gate23ReadingBlocks():[]),
  ].map(b=>{const a=into(n,{x:b.minX,z:b.minZ}),c=into(n,{x:b.maxX,z:b.maxZ});return {minX:Math.min(a.x,c.x),minZ:Math.min(a.z,c.z),maxX:Math.max(a.x,c.x),maxZ:Math.max(a.z,c.z)};})),
  points:[...gates.flatMap(n=>[n===23&&journey.gate?journey.gate:into(n,khhGatePoint(n)),into(n,{x:-1.22,z:3.33,id:'lounge',h:'在 '+n+' 號門候機椅休息',radius:.73})]),...(journey.traveler?[journey.traveler]:[])],
  crowd:[...gates.flatMap((n,i)=>[
   into(n,wait(-1.25,3.63,Math.PI-(i%2)*.35,i%2+1)),...(i%2===0?[into(n,clerk(1.58,deskZ-.66,'airport'))]:[]),
  ]),...(journey.traveler?[{...wait(journey.traveler.x,journey.traveler.z-.37,0,2),quest:'luggage-tag'}]:[])]
 };
}
export function dressInlineKhhGates(ctx,wingDecoration){
 const {id,g,T,box}=ctx,band=new T.Group();
 band.name='KHH · inline gate bays and waiting seats';g.add(band);
 const clean=0xd8dcce,floor=0xe3e0d5;
 // Draw only the in-use rear extensions; dark exterior seams separate each
 // pocket. The main stone aisle remains continuous in front.
 const views=pockets(id).map(({n,x,z,side})=>{
  const cell=new T.Group();cell.position.set(x,0,z);cell.rotation.y=side>0?Math.PI:0;cell.scale.x=scale;band.add(cell);
  const c=(...a)=>box(cell,...a),w=halfBay*2/scale,near=4.22,far=d.glassLocal;
  const pad=c(clean,0,-.116,(far+near)/2,w,.23,near-far);pad.name='KHH · local waiting pocket '+n;
  c(floor,0,.011,(far+near)/2,w,.022,near-far);
  for(const e of [-w/2,w/2]){
   const stop=2.95;
   c(0xd5e1df,e,.29,(far+stop)/2,.15,.58,stop-far);
   c(0x456d77,e,.600,(far+stop)/2,.17,.038,stop-far);
  }
  c(0x3c6a77,0,.028,near-.14,w-.17,.012,.068);
  const overhead=ctx.sign(cell,n+' 號門　›',0,2.99,near+.19,2.70,'#183448');
  overhead.name='KHH G'+n+' · approach sign';overhead.scale.y=.72;
  return {x,z,side,art:dressKhhGate({...ctx,g:cell},n)};
 });

 return {view(player,camera,dt,reduced){
  wingDecoration?.view?.(player,camera,dt,reduced);
  for(const {x,z,side,art}of views)art.view(player,{x:(camera.x-x)/(-side*scale),y:camera.y,z:(camera.z-z)*-side});
 }};
}
function dressKhhGate({id,T,g,box,disc,sign,own},n){
 const roof=new T.Group(),glassWall=new T.Group();
 roof.name='KHH gate lounge · white ribs';glassWall.name='KHH gate lounge · daylight facade';
 g.add(roof,glassWall);
 const c=(...args)=>box(g,...args),r=(...args)=>box(roof,...args),w=(...args)=>box(glassWall,...args);
 const rear=d.glassLocal;
 for(const x of [-2.62,0,2.62]){
  const zs=[rear,-5.69,-4.28,-2.46,.40,2.79],ys=[2.86,3.88,4.79,5.38,5.79,5.98];
  for(let j=0;j<zs.length-1;j++){
   const dz=zs[j+1]-zs[j],dy=ys[j+1]-ys[j],span=Math.hypot(dz,dy);
   r(0xf1f0e7,x,(ys[j]+ys[j+1])/2,(zs[j]+zs[j+1])/2,.20,.19,span+.06).rotation.x=-Math.atan2(dy,dz);
   if(x===0)r(0xdee6e2,0,(ys[j]+ys[j+1])/2+.095,(zs[j]+zs[j+1])/2,5.62,.076,span+.06).rotation.x=-Math.atan2(dy,dz);
  }
 }
 r(0xfffaee,0,5.48,-.62,3.95,.048,.10,true);
 const x=0,i=(n-21)%6;
  const gx=1.58, col=accent[n-21];
  const seatArea=c(n===23?0x407fa4:id===west?0xdad4c7:0xd6e0df,x-1.12,.024,.27,3.62,.015,5.72);seatArea.name='KHH G'+n+' · seating island';
  for(const [j,z] of seatRows.entries()){
   for(let k=0;k<5;k++){
    const u=x-2.47+k*.68;
    markSeat(c(id===west&&n===29?(k%2?0xe6b45e:0xb96164):0x9b9e97,u,.45,z,.61,.084,.49),j?0:Math.PI).name='KHH G'+n+' · metal seat';
    const back=c(0xb7b8af,u,.688,z+(j?-.24:.24),.61,.41,.082);back.rotation.x=j?-.13:.13;
    c(0x596973,u+.325,.574,z,.041,.046,.51);
   }
   c(0x596973,x-1.11,.318,z,3.34,.087,.19);
   for(const px of [x-2.23,x-.01]){
    c(0x71828a,px,.197,z,.086,.39,.088);
    c(0x9ba7a9,px,.049,z,.090,.065,.68);
   }
  }
  if(n===23){
   const rug=c(0x4786ac,-1.11,.031,-4.04,3.60,.018,4.65);rug.name='KHH G23 · blue reading carpet';
   c(0x8fc1d7,-1.11,.042,-6.32,3.46,.004,.045);
   dressGate23Reading(g,box);
  }
  w(0x98b5bf,x,.21,rear,5.89,.42,.22);
  const gl=own(new T.MeshBasicMaterial({color:0xbcdfec,transparent:true,opacity:.64,side:T.DoubleSide,depthWrite:false}));
  const window=new T.Mesh(own(new T.PlaneGeometry(5.88,2.08)),gl);
  window.position.set(x,1.45,rear+.03);glassWall.add(window);
  for(const dx of [-2.95,-1.47,.0,2.89])w(0xe4eee9,x+dx,1.55,rear+.065,.11,2.56,.095);
  for(const y of [.52,1.37,2.34])w(0xedf1eb,x,y,rear+.08,5.86,.066,.12);
  c(0x526c7d,gx,1.19,rear+.11,2.17,2.37,.12).name='KHH G'+n+' · boarding portal';
  c(0x83a7b4,gx,1.19,rear+.185,1.78,2.17,.064);
  c(0xccdedf,gx,1.19,rear+.23,.047,2.13,.042);
  c(0x3c5668,gx,.45,deskZ,1.42,.90,.71);
  c(0xf1e9d8,gx,.929,deskZ,1.53,.065,.78);
  c(col,gx,.49,deskZ+.368,1.30,.44,.045);
  c(0x293f4c,gx-.34,1.11,deskZ-.10,.38,.22,.12);
  const num=sign(g,n+'  登機門',gx,3.09,-3.64,2.64,'#183448');num.name='KHH G'+n+' · numbered gate sign';
  const info=sign(g,n===23?'ER021  海風島':'候機  /  WAITING',gx,2.57,rear+.41,2.18,'#235565');info.scale.y=.75;
  const theme=sign(g,themes[n-21],x-1.55,1.89,rear+.61,1.81,id===west?'#765344':'#355963');theme.scale.y=.83;
  c(col,x-1.54,1.17,rear+.49,1.71,.58,.075);
  if(i%2===0) {
   c(0x687c86,x+2.60,.23,-2.95,.12,.46,.12);
   c(0x687c86,x+2.60,.23,-4.32,.12,.46,.12);
   c(0x9e5362,x+2.60,.425,-3.64,.054,.048,1.34);
  }
  if(n===29){
   disc(g,0x76a3a7,1.88,.41,2.32,1.51,.82,.74);
   disc(g,0xf3ecdd,1.88,.855,2.32,1.61,.08,.78);
   const info=sign(g,'旅客服務',1.88,2.16,2.29,1.62,'#377477');info.scale.y=.81;
  }
 return {view(_player,camera){
  roof.visible=camera.y<5.30&&camera.z>rear;
  glassWall.visible=camera.z>rear;
 }};
}
