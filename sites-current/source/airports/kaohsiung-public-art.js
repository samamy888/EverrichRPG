import {dressArrivalMirror} from './khh-tidelight-realm.js';
import {dressInlineKhhGates,gateToWing} from './kaohsiung-gates.js';
import {dressRetailFinish} from './kaohsiung-retail-finish.js';
import {dressKaohsiungRetail} from './kaohsiung-retail-art.js';
import {windowBays,skywalkRails,domesticCounters} from './kaohsiung-wing-layout.js';
import {addHallDesign} from './kaohsiung-hall-art.js';
import {dressKhhArrival} from './kaohsiung-arrival-refresh.js';
import {buildCurbSedan,buildCurbCross} from '../engine/curb-sedan.js';
import {dressKaohsiungLookout} from './kaohsiung-lookout.js';

// Original illustrations and traveler-facing fixtures for the KHH expansion.
export function dressKaohsiungPublic({id,room,T,g,box,disc,sphere,sign,own,texture}){
 const c=(...a)=>box(g,...a),d=(...a)=>disc(g,...a),s=(...a)=>sphere(g,...a);
 const flat=(color,more={})=>own(new T.MeshBasicMaterial({color,...more}));
 const p=(w,h,mat,x,y,z)=>{
  const n=new T.Mesh(own(new T.PlaneGeometry(w,h)),mat);n.position.set(x,y,z);g.add(n);return n;
 };
 const banner=(tex,w,h,x,y,z)=>{
  c(0x50717a,x,y,z-.075,w+.13,h+.12,.15);
  return p(w,h,flat(0xffffff,{map:tex}),x,y,z+.008);
 };
 const rail=(x,y,z,w,color=0x668392)=>c(color,x,y,z,w,.052,.058);
 const board=(title,x,y,z,w,color='#214d59')=>{const n=sign(g,title,x,y,z,w,color);n.scale.y=.65;return n;};
 if(id==='khh-east'){
  dressKaohsiungRetail({id,T,g,box,disc,sign,own,texture});
  const finish=dressRetailFinish({id,room,T,g,box,disc,sign,own,texture});
  const wetland=texture(760,288,(ctx,w,h)=>{
   const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#68bfdc');sky.addColorStop(.53,'#c0dfc8');sky.addColorStop(1,'#2a98a0');
   ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
   for(let i=0;i<6;i++){
    ctx.fillStyle=['#71b9a9','#89b083','#4c936e'][i%3];
    ctx.beginPath();ctx.moveTo(0,150+i*15);ctx.quadraticCurveTo(200,131+i*20,350,166+i*13);ctx.quadraticCurveTo(563,195+i*10,760,142+i*14);ctx.lineTo(760,170+i*18);ctx.lineTo(0,176+i*18);ctx.closePath();ctx.fill();
   }
   for(let n=0;n<20;n++){ctx.fillStyle='#deefe089';ctx.fillRect(10+n*38,207+(n%5)*8,16+(n%4)*4,2);}
   for(let j=0;j<12;j++){
    const x=42+j*62,y=101+(j*21)%57;
    ctx.beginPath();ctx.moveTo(x-11,y);ctx.quadraticCurveTo(x-4,y-13,x+1,y-1);ctx.quadraticCurveTo(x+7,y-10,x+14,y);
    ctx.lineWidth=j%3?2.1:3.4;ctx.strokeStyle=j%3?'#f5f3d9':'#2b5c6c';ctx.stroke();
   }
   ctx.fillStyle='#174e60';ctx.font='bold 28px sans-serif';ctx.fillText('濕地候鳥   WETLAND WINGS',24,47);
  });
  const w=gateToWing(id,{x:-1.49,z:-6.05},24);
  banner(wetland,2.02,1.29,w.x,1.51,w.z).name='KHH EAST · original wetland panorama';
  const film=texture(350,192,(a,w,h)=>{
   a.fillStyle='#365f79';a.fillRect(0,0,w,h);
   a.fillStyle='#eae2ca';a.font='bold 32px sans-serif';a.fillText('影像港都',32,77);
   a.font='18px sans-serif';a.fillText('CINEMA  KAOHSIUNG',34,112);
   for(const y of [9,161])for(let x=14;x<w-12;x+=39)a.fillRect(x,y,22,15);
  });
  const f=gateToWing(id,{x:-1.49,z:-6.05},21);
  const frame=banner(film,1.59,1.29,f.x,1.49,f.z);frame.rotation.y=Math.PI;frame.name='KHH EAST · original cinema sign';
  return dressInlineKhhGates({id,T,g,box,disc,sign,own},finish);
 }else if(id==='khh-arrival'){
  addHallDesign({T,g,box,disc,sign,own,texture},'arrival',{facilitiesOnly:true,skipFacilities:['info','bank']});
  dressArrivalMirror({T,g,box,disc,sign,own,texture});
  return dressKhhArrival({T,g,box,disc,sign,own,texture});
 }else if(id==='khh-pickup'){
  const back=-4.17;
  for(const [a,b] of [[-11.7,-.25],[2.1,11.7]]){
   for(let x=a;x+.68<b;x+=1.35){
    p(1.24,2.45,flat(0x97baca,{transparent:true,opacity:.40,depthWrite:false,side:T.DoubleSide}),x+.61,1.29,back);
    c(0x657d8c,x,1.32,back,.08,2.67,.12);
   }
  }
  c(0x8e9da6,0,3.02,back-.07,23.3,.20,.84);
  c(0xb7c8d0,0,3.27,-3.60,23.1,.22,1.48);
  c(0x9cafba,0,3.18,-2.31,23.11,.19,.14).name='KHH pickup · pale blue canopy beam';
  c(0x708897,0,3.29,-2.27,23.11,.047,.19);
  for(const x of [-9,-4.05,4.00,9.00]){
   d(0x9eaeb3,x,1.57,-3.01,.52,3.14,.52);
   c(0x698697,x,.115,-3.01,.57,.22,.53);
   const knee=c(0xa3b6bd,x,2.98,-2.66,.14,.93,.14);knee.rotation.x=.82;
  }
  for(let i=0;i<12;i++){
   const x=-10.57+i*1.92;
   c(0xbacbd0,x,3.208,-2.51,.10,.105,.49);
   c(0xd4e2d9,x,3.123,-2.41,.56,.052,.108,true);
  }
  c(0x505e68,0,.014,2.71,23.12,.028,3.25);
  c(0xe5c38c,0,.040,1.02,23.06,.031,.075);
  for(const [at,rgb,label,boardCol] of [[-6.02,0x60a5ba,'小客車接送  PICK-UP','#24596e'],[6.04,0xedc66e,'計程車  TAXI','#795a25']]){
   const strip=c(rgb,at,.051,1.10,8.80,.011,.131);
   strip.name='KHH pickup · '+(at<0?'car':'taxi')+' bay line';
   c(rgb,at,.052,3.44,8.80,.012,.067);
   for(const dx of [-4.36,4.36])c(rgb,at+dx,.05,2.27,.066,.013,2.30);
   const mark=texture(650,126,(a,w,h)=>{
    a.fillStyle='#'+rgb.toString(16).padStart(6,'0');a.fillRect(0,0,w,h);
    a.fillStyle='#253846';a.font='bold 59px sans-serif';a.textAlign='center';a.fillText(label,w/2,h*.70);
    a.fillStyle='#e3ebdb';a.fillRect(17,9,w-34,5);
   });
   const curb=p(3.78,.51,flat(0xffffff,{map:mark}),at,.062,1.42);curb.rotation.x=-Math.PI/2;
   curb.name='KHH pickup · '+(at<0?'car':'taxi')+' curb label';
   board(label,at,2.78,-1.22,at<0?4.00:3.61,boardCol);
  }
  // Walkable central zebra on the game sidewalk, aligned to the
  // glass doorway rather than sending the player into either parking bay.
  for(let j=0;j<5;j++){
   c(0xe0e7e5,.93,.034,-2.58+j*.28,1.59,.012,.103).name='KHH pickup · entrance crossing '+j;
  }
  board('← 小客車　｜　計程車 →',.93,2.47,-3.27,3.32);
  buildCurbCross({T,g,box,disc,own,x:-6,y:.022,z:2.41,paint:0x657f92,scale:.82});
  buildCurbSedan({T,g,box,disc,own,x:6,y:.022,z:2.41,paint:0xddb64f,taxi:true,scale:.82});
 }else if(id==='khh-link'){
  // Sloped colored window boxes, a wood ledge, and a clear pedestrian strip
  // between the rail and the stool row, as visible in the airport's photos.
  const tones=[0x398bb1,0x5f9a92,0x9ba859,0xce994c,0xa8787a,0x578b9e];
  c(0xa87b55,0,.031,-3.92,28.3,.043,2.50);
  for(let j=0;j<38;j++){
   const x=-13.83+j*.746;
   c(j%3?0xbda080:0xa18064,x,.057,-3.96,.027,.009,2.27);
  }
  c(0x995f42,0,.49,-5.12,28.2,.86,.24);
  c(0x79523e,0,3.18,-4.89,28.23,.28,.68);
  c(0xc3b9a6,0,3.37,-4.61,28.27,.182,1.09);
  // A slight tint gives the recesses a readable color rhythm at game scale,
  // without turning the windows into opaque decoration.
  const glazingTones=[0xa1cfe2,0xb2d6cf,0xcbd6ae,0xe8cf9f,0xe0bac3,0xafd0dc];
  const glazes=glazingTones.map(color=>flat(color,{opacity:.48,depthWrite:false,transparent:true,side:T.DoubleSide}));
  const strut=(tone,a,b,w,dep)=>{
   const mesh=c(tone,...a.map((v,i)=>(v+b[i])/2),w,Math.hypot(...a.map((v,i)=>b[i]-v)),dep);
   const delta=new T.Vector3(...b.map((v,i)=>v-a[i])).normalize();
   mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta);
   return mesh;
  };
  for(let i=0;i<windowBays.length;i++){
   const x=windowBays[i],tone=tones[i%tones.length],l=-5.19;
   const end=Math.min(x+2.16,14.20),width=end-x;
   const sill=1.05,top=2.72,taper=.25;
   const a=[x+.07,sill,l+.23],b=[end-.06,sill,l+.23];
   const j=[x+taper,top,l-.10],k=[end-.07,top,l-.10];
   const paneGeo=own(new T.BufferGeometry());
   paneGeo.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...k,...j],3));
   paneGeo.setIndex([0,1,2,0,2,3]);paneGeo.computeVertexNormals();
   const glass=new T.Mesh(paneGeo,glazes[i%glazes.length]);g.add(glass);glass.name='KHH skywalk · inclined glazing '+(i+1);
   strut(tone,a,j,.23,.19);
   strut(0xb5c6c6,b,k,.085,.13);
   strut(tone,j,k,.18,.19);
   c(0xe2cca0,x+width/2,1.01,l+.244,width+.074,.10,.60);
   for(let line=0;line<3;line++){
    c([0x896145,0xa17551,0xb18760][line],x+width/2,.285+line*.23,l+.272,width-.023,.19,.075);
   }
   c(0xffebbd,x+width/2,top-.11,l+.03,width-.26,.031,.082,true).name='KHH skywalk · warm reveal '+(i+1);
   if(x!==11.03){
    d(0x6e7e82,x,.063,-4.29,.42,.072,.42);
    d(0xa2b0ae,x,.46,-4.29,.075,.79,.075);
    d(0x526e79,x,.84,-4.29,.58,.106,.49);
    s(0x3e6275,x,1.025,-4.06,.49,.37,.138);
   }else{
    c(0xeac790,x,.939,-4.99,1.08,.046,.30).name='KHH skywalk · lookout ledge';
   }
  }
  // Direction cues are outside the belts. Three painted strokes at each
  // end never overlap the moving tread surface or change collision.
  for(const [x,z,dir,color,label] of [[-10.94,-1.84,-1,0xc38743,'domestic'],[10.94,-1.84,-1,0xc38743,'domestic'],[-10.94,-.22,1,0x388a91,'international'],[10.94,-.22,1,0x388a91,'international']]){
   c(color,x-dir*.16,.028,z,.64,.012,.100).name='KHH skywalk · approach '+label+' '+(x<0?'west':'east');
   for(const side of [-1,1]){
    c(color,x+dir*.12,.029,z+side*.128,.34,.012,.095).rotation.y=dir*side*.69;
   }
  }
  for(const z of skywalkRails){
   p(18.62,.55,flat(0x9eb5bd,{transparent:true,opacity:.32,depthWrite:false,side:T.DoubleSide}),0,.417,z);
   rail(0,0.701,z,18.68,0x39464e);rail(0,.135,z,18.68,0x9aabad);
   for(let i=0;i<13;i++)c(0x6d838c,-9+i*1.5,.37,z,.055,.57,.079);
  }
  for(const [x,z,label] of [[-8.10,-1.46,'國內航廈 1F'],[8.16,1.42,'國際航廈 3F']])board(label,x,2.55,z,2.93,'#22485f');
  const islands=texture(500,140,(a,w,h)=>{
   a.fillStyle='#174d61';a.fillRect(0,0,w,h);
   a.fillStyle='#eac981';a.font='bold 34px sans-serif';a.fillText('台灣景色   ISLAND VIEWS',18,48);
   for(let i=0;i<10;i++){a.fillStyle=i%2?'#678b83':'#7fab98';a.fillRect(18+i*47,89+(i%3)*7,34,4);}
  });
  const display=banner(islands,2.62,.82,-11.78,1.38,3.03);
  display.rotation.y=.19;
  c(0xa77a58,-11.78,.42,2.99,2.67,.80,.64);
  for(const [x,y] of [[-7.05,1.55],[-3.10,1.38]])board('飛航小知識',x,y,-4.86,1.42,'#24546b');
  for(const x of [-8.5,-3.5,1.5,6.5,11.5]){
   c(0xc1bbb1,x,3.56,-3.02,3.93,.111,.74);
   c(0xffeed2,x,3.49,-2.98,3.54,.043,.41,true);
  }
  return dressKaohsiungLookout({T,g,box,sphere,sign});

 }else if(id==='khh-domestic'){
  // Low pale ceiling, fluorescent panels and bold blue information desk
  // based on the authority's public Street View, not the international hall.
  const ceilingStart=-4.94,cell=1.14,span=22.04;
  // A rear cutaway retains the actual low grid language without closing
  // over the playable hall from the isometric camera.
  for(let col=0;col<19;col++)for(let row=0;row<2;row++){
   const x=-10.45+col*1.16,z=ceilingStart+cell*(row+.5);
   const light=(col%4===1&&row===0)||(col%4===3&&row===1);
   const tile=c(light?0xf8f1d8:(row+col)%4===0?0xe2e0d2:0xd0d4cc,x,3.56,z,1.125,.105,cell-.038);
   tile.name='KHH domestic · '+(light?'recessed panel':'acoustic square')+' '+col+'-'+row;
   if(light)c(0xfff3d4,x,3.489,z,.72,.038,.66,true);
   if(row===0&&col%5===0)c(0x939f9d,x,3.498,z,.38,.036,.40);
  }
  for(const z of [-4.95,-3.80,-2.66])c(0xa0aaa8,0,3.522,z,span,.038,.054);
  const [bx,bz]=[-.76,2.87];
  c(0x2d5583,bx,2.37,bz+.52,3.54,.52,.26);
  const front=board('旅客服務台　INFO',bx,2.38,bz+.659,3.68,'#214a74');
  const inside=board('旅客服務台　INFO',bx,2.38,bz+.380,3.68,'#214a74');inside.rotation.y=Math.PI;
  front.scale.y=.76;inside.scale.y=.76;
  c(0x274e7c,bx,.45,bz,3.43,.88,.69).name='KHH domestic · blue information counter';
  c(0xe9ede7,bx,.90,bz,3.56,.112,.77);
  for(const z of [bz-.352,bz+.352]){
   c(0xf1f0e8,bx,.685,z,3.18,.080,.042);
   c(0xb3d7dc,bx,.252,z,3.18,.048,.037);
  }
  for(const x of [bx-1.46,bx+1.46]){
   c(0x457999,x,.48,bz,.27,.78,.73);
  }
  const info=board('ⓘ',bx+1.28,1.26,bz-.27,.43,'#356990');info.scale.y=2.60;
  for(const x of [bx-1.68,bx+1.68])c(0x4b7295,x,1.15,bz+.51,.136,2.27,.17);
  c(0x74979c,bx,.021,bz,3.81,.025,1.51);
  c(0x5f778e,bx-.39,1.05,bz+.08,.45,.22,.13);
  c(0xe7d9a8,bx+.77,.986,bz-.08,.38,.049,.22);
  const routeArt=texture(580,141,(a,w,h)=>{
   a.fillStyle='#234455';a.fillRect(0,0,w,h);
   a.fillStyle='#cbded4';a.font='bold 28px sans-serif';a.fillText('國內線　出發資訊  /  GAME',20,38);
   for(let i=0;i<4;i++){
    a.fillStyle=i%2?'#3c677b':'#455978';a.fillRect(17+i*138,54,132,70);
    a.fillStyle='#f2e7bf';a.font='18px sans-serif';a.fillText(['離島','航線','旅程','報到'][i],34+i*138,93);
   }
  });
  banner(routeArt,6.61,1.08,4.14,2.73,-4.96);
  for(const [x,w,rgb,label] of [[-6.88,3.55,0x997351,'food'],[4.05,6.40,0x4b8798,'check-in']]){
   c(rgb,x,.031,-2.93,w,.016,.081).name='KHH domestic · '+label+' floor ribbon';
   c(rgb,x,.032,-2.62,w-.35,.012,.025);
  }
  for(const [i,x] of domesticCounters.entries()){
   c(i<2?0x638394:0x769183,x,.45,-3.88,1.40,.89,.75);
   c(0xd7d5c4,x,.924,-3.88,1.46,.083,.82);
   c(0x536a68,x,1.16,-4.05,.54,.33,.11);
   c(0x93c5bd,x,1.19,-3.986,.43,.20,.07,true);
   board('報到 '+(i+1),x,1.90,-4.24,1.17,'#375b72');
  }
  c(0xa68966,-6.88,1.03,-4.30,3.52,2.06,.32);
  c(0xe0c99c,-6.88,.94,-3.72,3.53,.09,.62);
  c(0xbb9b72,-6.88,.45,-3.74,3.43,.87,.58);
  c(0xffe4ab,-6.88,1.99,-4.02,3.36,.041,.104,true);
  board('航廈餐飲區',-6.88,2.08,-3.98,2.95,'#75583c');
  for(let j=0;j<3;j++)for(let i=0;i<7;i++){
   c([0xa49b81,0xaaa28b,0x82968d][(i+j)%3],7.68+i*.313,.31+j*.38,-4.02,.294,.341,.58);
   c(0x6d7976,7.57+i*.313,.32+j*.38,-3.716,.062,.04,.025);
  }
  board('寄物櫃',8.62,1.72,-4.15,1.85,'#425e60');
  board('搭電梯上賞機空橋',8.33,2.43,1.58,3.22);
  board('1F 地面往國際線',-7.32,2.45,1.61,3.12);
 }
}
