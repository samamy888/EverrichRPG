import {checkinX as cx,checkinZ as cz} from './kaohsiung-checkin-size.js';
import {dressKhhCalmFloor} from './kaohsiung-calm-floor.js';
import {checkinIslands,checkinRails,checkinFacilities,arrivalsFacilities} from './kaohsiung-halls.js';

const paintSizes={arrival:[24.25,11.02],checkin:[26.08,11.48]};
export function addHallDesign(ctx,level,{facilitiesOnly=false,skipFacilities=[]}={}){
 const {T,g,box,disc,sign,own,texture}=ctx;
 const add=(...a)=>box(g,...a);
 const txt=(text,x,y,z,w,col='#23485d',rotation=0)=>{
  const m=sign(g,text,x,y,z,w,col);m.rotation.y=rotation;m.scale.y=.69;return m;
 };
 const islandTones=[0x175568,0x28516e,0x38685e,0xe2b837];
 if(!facilitiesOnly){
 if(level==='checkin'){
  dressKhhCalmFloor(ctx,{checkinBands:true});
 }else{
 const [w,d]=paintSizes[level],floorTex=texture(1536,720,(a,W,H)=>{
  const tones=level==='arrival'?['#bdbbb4','#c8c7bd','#c4c5bb','#babdb8']:['#c2c3bf','#c6c5bc','#bdbfb9','#c8cbc4'];
  a.fillStyle='#a6adaa';a.fillRect(0,0,W,H);
  for(let i=0;i<25;i++)for(let j=0;j<11;j++){
   const u=i*W/25,v=j*H/11;
   a.fillStyle=tones[(i*29+j*17+(i*j)%5)%4];
   a.fillRect(u+1,v+1,W/25-1.5,H/11-1.5);
   a.fillStyle='#e8e9df40';a.fillRect(u+8,v+3,W/25-10,1.3);
  }
  a.fillStyle='#525e64';
  for(const r of [H*.15,H*.84])a.fillRect(0,r,W,6);
  if(level==='arrival'){
   // An original harbor motif makes the meeting point recognizable from
   // above without furniture blocking the route to the glass doors.
   a.fillStyle='#788f90';a.fillRect(W*.26,H*.40,W*.47,H*.33);
   a.fillStyle='#a8bbb1';a.fillRect(W*.275,H*.418,W*.44,H*.293);
   for(let j=0;j<5;j++){
    a.beginPath();a.moveTo(W*.285,H*(.48+j*.047));
    a.bezierCurveTo(W*.43,H*(.37+j*.047),W*.50,H*(.56+j*.047),W*.705,H*(.466+j*.047));
    a.strokeStyle=j%2?'#b4b99b':'#74979a';a.lineWidth=3.8;a.stroke();
   }
   a.fillStyle='#e3d5aa';
   a.beginPath();a.arc(W*.51,H*.556,H*.055,0,Math.PI*2);a.fill();
   a.fillStyle='#305a64';a.font='bold 32px sans-serif';a.textAlign='center';
   a.fillText('會合',W*.51,H*.568);
  }
 });
 const floor=new T.Mesh(own(new T.PlaneGeometry(w,d)),own(new T.MeshStandardMaterial({map:floorTex,roughness:.66})));
 floor.rotation.x=-Math.PI/2;floor.position.set(0,.002,level==='arrival'?0:-.28);g.add(floor);
 floor.name='KHH HALL · original stone grid';
 }
 }
 for(const f of level==='checkin'?checkinFacilities:arrivalsFacilities){
  if(skipFacilities.includes(f.key))continue;
  const shell=new T.Group();shell.position.set(f.x,0,f.z);if(f.toward<0)shell.rotation.y=Math.PI;g.add(shell);
  shell.name='KHH facility · '+f.key;
  const b=(...a)=>box(shell,...a),[c,light]=f.palette;
  const placard=(y,z,bg,width=Math.min(f.w+.10,3.12))=>{
   const m=sign(shell,f.title,0,y,z,width,bg);m.scale.y=.65;return m;
  };
  const foreground=f.toward<0;
  const backSign=(y,z,bg)=>{
   if(!foreground)return;
   const m=sign(shell,f.title,0,y,z,Math.min(f.w+.02,2.40),bg);m.rotation.y=Math.PI;m.scale.y=.60;
  };
  // Different silhouettes, not a row of identical signs.
  if(f.kind==='shop'||f.kind==='cafe'){
   const top=foreground?1.64:2.05;
   b(c,0,foreground?.87:1.26,-.27,f.w,foreground?1.72:2.44,.26);
   b(light,0,top,.02,f.w+.10,.13,.67);
   b(0xf9edc9,0,top-.061,.245,f.w-.23,.047,.082,true);
   for(const side of [-1,1])b(0x65767a,side*(f.w/2-.08),top*.5,-.115,.13,top,.44);
   for(let j=0;j<3;j++){
    b(0xe3d5ae,0,.52+j*.37,-.047,f.w-.24,.057,.28);
    for(let k=0;k<5;k++)b([0xceaa71,0x728ba0,0x88a78d,0xc08876,0xdfc69a][(k+j)%5],(k-2)*(f.w-.40)/5,.62+j*.37,-.022,.11+(k%3)*.055,.16,.1);
   }
   b(c,0,.44,.28,f.w-.28,.78,.25);b(light,0,.85,.30,f.w-.16,.08,.34);
   const shopTone=f.kind==='shop'?'#33575a':'#684c31';
   placard(top+.24,.102,shopTone);backSign(top+.22,-.405,shopTone);
  }else if(f.kind==='bank'||f.kind==='clinic'){
   b(c,0,foreground?.76:1.09,-.25,f.w,foreground?1.48:2.12,.31);
   b(light,0,.57,.056,f.w-.22,1.14,.50);
   for(let k=0;k<2;k++){
    const x=(k-.5)*f.w*.47;
    b(0x395665,x,1.20,.08,f.w*.41,.39,.13);
    b(0xadccd2,x,1.201,.152,f.w*.34,.28,.031);
    b(0x8abac2,x,.967,.36,.23,.057,.064,true);
   }
   placard(foreground?1.57:1.95,.052,f.kind==='clinic'?'#366553':'#264e73');backSign(1.51,-.41,'#264e73');
  }else if(f.kind==='baggage'){
   b(c,0,.44,-.05,f.w,.88,.72);b(light,0,.895,-.04,f.w+.07,.077,.78);
   for(let i=0;i<3;i++){
    const x=(i-1)*f.w*.27;
    b([0xb18b59,0x547585,0x7b8776][i],x,1.105,-.14,.31,.35,.31);
    b(0x465c61,x,1.292,-.14,.18,.038,.067);
   }
   placard(1.80,-.24,'#71513e');
  }else if(f.kind==='info'){
   b(0xb4cdcd,0,.08,0,f.w+.12,.15,1.46);
   b(c,0,.43,.15,f.w,.81,.53);b(light,0,.866,.15,f.w+.08,.086,.60);
   for(const side of [-1,1])b(c,side*(f.w*.45),.40,-.31,.18,.78,.72);
   b(0x435c65,-f.w*.23,1.03,.01,.37,.26,.078);
   b(0xe7cf99,f.w*.25,.946,.15,.24,.055,.15);
   placard(1.93,-.47,'#255e70',Math.max(1.93,f.w+.12));
  }else{
   b(c,0,.438,-.01,f.w,.875,.73);b(light,0,.895,0,f.w+.08,.078,.78);
   b(0xb6c7c8,0,1.11,-.25,.51,.33,.065);
   b(0x496674,0,1.105,-.206,.42,.242,.025);
   placard(1.75,-.29,'#344f60');backSign(1.75,-.307,'#344f60');
  }
 }
 if(facilitiesOnly)return;
 if(level==='checkin'){
  for(const [index,i] of checkinIslands.entries()){
   const island=new T.Group();island.position.set(i.x,0,i.z);g.add(island);island.name='KHH check-in island '+i.label;
   const b=(...x)=>box(island,...x);
   b(0x909b9e,0,.077,0,1.56,.15,3.27);
   b(0xd7dddb,0,.47,0,1.40,.79,3.15);
   for(const side of [-1,1]){
    b(0xf1f2eb,side*.42,.92,0,.69,.093,3.24);
    b(0x84999d,side*.712,.21,0,.029,.095,3.04);
    for(const z of [-.99,.02,1.00]){
     b(0xcfd6d2,side*.708,.51,z,.025,.47,.010);
     b(0x344855,side*.55,1.10,z,.088,.26,.30);
     b(0x9ecad2,side*.603,1.105,z,.016,.192,.24,true);
    }
   }
   for(const z of [-.89,.89]){
    b(0x9aa8ac,0,1.29,z,.075,1.58,.078);
    for(const side of [-1,1]){
     const frame=b(0x213c4d,side*.08,2.11,z,.085,.43,.71);
     frame.name='KHH 3F · paired counter display';
     b(0x427192,side*.129,2.11,z,.014,.36,.62,true);
     b(0xc5d7d9,side*.139,2.18,z,.011,.027,.38);
     b(0xa7c3c9,side*.139,2.07,z,.011,.023,.27);
    }
   }
   const tone=islandTones[index];
   // Four physical check-in islands are recognized from the doorway:
   // tall two-sided totems plus low matching fascia on the first desk.
   const marker=b(tone,0,2.53,1.155,1.30,.70,.22);
   marker.name='KHH check-in · double-face pylon '+i.label;
   b(0xc5d1d0,0,1.55,1.17,.17,1.58,.14);
   b(0xc7dedc,0,2.858,1.15,1.27,.045,.245,true);
   const labelFace=texture(256,128,(a,w,h)=>{
    a.fillStyle='#'+tone.toString(16).padStart(6,'0');a.fillRect(0,0,w,h);
    a.fillStyle=i.label==='D'?'#4c4326':'#acd6cb';a.fillRect(15,17,5,h-34);
    a.fillStyle=i.label==='D'?'#252a2c':'#f8faf0';a.font='bold 91px sans-serif';
    a.textAlign='center';a.textBaseline='middle';a.fillText(i.label,w/2,h/2);
   });
   const panelShape=own(new T.PlaneGeometry(1.29,.64));
   const ink=own(new T.MeshBasicMaterial({map:labelFace}));
   for(const side of [-1,1]){
    const face=new T.Mesh(panelShape,ink);
    face.position.set(0,2.54,1.155+side*.116);
    if(side<0)face.rotation.y=Math.PI;
    else face.name='KHH check-in · entry-facing letter '+i.label;
    island.add(face);
   }
   b(0xf1f2eb,0,.56,1.60,1.47,.56,.060);
   b(tone,0,.25,1.644,1.43,.055,.019);
   b(0x99bbb8,0,.86,1.625,1.44,.046,.055);
   const band=add(0x959f9c,i.x,.016,i.z+1.86,1.08,.010,.045);
   band.name='KHH check-in · floor bay marker '+i.label;
  }
  for(const r of checkinRails){
   for(const z of [r.z-r.d/2,r.z,r.z+r.d/2]){
    disc(g,0x9ba6a8,r.x,.055,z,.198,.06,.198);
    disc(g,0xb7c4c7,r.x,.42,z,.049,.81,.049);
   }
   add(0xb12e3d,r.x,.79,r.z,.033,.064,r.d).name='KHH check-in · open queue belt';
  }
  const service=checkinFacilities.find(f=>f.kind==='info');
  const column=disc(g,0x4a8190,service.x,1.37,service.z-.42,.19,2.64,.19);
  column.name='KHH check-in · staffed service beacon';
  const icon=txt('ⓘ',service.x,2.59,service.z-.23,.61,'#1a6978');
  icon.scale.y=1.10;
  txt('A–D　報到 CHECK-IN',0,3.43,cz(-1.79),3.79);
  txt('電梯下 1F　迎客大廳',cx(-7.46),2.99,cz(4.16),3.43,'#255c67');
 }else{
  const art=texture(760,235,(a,w,h)=>{
   a.fillStyle='#dad0ae';a.fillRect(0,0,w,h);
   for(let x=0;x<25;x++)for(let y=0;y<8;y++){
    a.fillStyle=['#b49670','#c7ae83','#dbc095','#d6c4a4','#977d62','#aa886e'][(x*7+y*13+(x*y)%5)%6];
    a.fillRect(x*30.4+1.2,y*29.38+1.2,28,27.3);
   }
   for(let j=0;j<6;j++){
    a.beginPath();a.moveTo(28,120+j*10);a.bezierCurveTo(204,168+j*8,426,38+j*12,732,94+j*10);
    a.lineWidth=4.2-j*.31;a.strokeStyle=['#513d37','#78554c','#f4d9ab','#755947','#795a51','#d4a575'][j];a.stroke();
   }
   for(const [x,y] of [[152,127],[275,118],[465,98],[570,95]]){
    a.fillStyle='#684f43';a.beginPath();a.ellipse(x,y,15,9,.32,0,6.284);a.fill();
    a.fillRect(x+12,y-40,4,39);
   }
  });
  const mural=new T.Mesh(own(new T.PlaneGeometry(5.29,1.67)),own(new T.MeshBasicMaterial({map:art})));
  add(0x8e8170,-.43,2.00,-5.04,5.52,1.88,.21);
  mural.position.set(-.43,2.00,-4.919);g.add(mural);mural.name='KHH ARRIVAL · original ceramic welcome mural';
  const meetX=-.6,meetZ=-.88;
  add(0x315e69,meetX,2.48,meetZ,3.94,.56,.24).name='KHH ARRIVAL · public meeting-point marker';
  for(const dir of [-1,1]){
   txt('會合點　MEET',meetX,2.50,meetZ+dir*.129,3.65,'#315e69',dir>0?0:Math.PI).scale.y=.95;
  }
  for(const x of [-2.39,1.19])add(0xb5c6c4,x,3.05,meetZ,.055,.68,.064);
  add(0xcee5dc,meetX,2.219,meetZ,3.58,.034,.13,true);
  const service=arrivalsFacilities.find(f=>f.kind==='info');
  const serviceTag=add(0x337580,service.x,2.31,service.z-.53,3.12,.49,.22);
  serviceTag.name='KHH ARRIVAL · traveler service header';
  txt('ⓘ   旅客服務',service.x,2.31,service.z-.407,2.98,'#337580').scale.y=1.05;
  for(const x of [service.x-1.23,service.x+1.23]){
   add(0x9cc1be,x,1.43,service.z-.53,.10,1.33,.10);
  }
  const doorwayX=.93;
  const gla=own(new T.MeshBasicMaterial({color:0xa9d7dc,transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false}));
  for(const side of [-1,1]){
   const glazed=new T.Mesh(own(new T.PlaneGeometry(1.66,2.24)),gla);
   glazed.position.set(doorwayX+side*2.35,1.25,5.22);g.add(glazed);
   glazed.name='KHH ARRIVAL · glazed pickup exit wing '+side;
   for(const o of [-.84,.84])add(0x93b3be,glazed.position.x+o,1.25,5.22,.058,2.48,.10);
   add(0x9dbcc4,glazed.position.x,1.16,5.24,1.66,.037,.092);
  }
  txt('1F　小客車接送・計程車',doorwayX,2.69,3.91,3.84,'#3a575d');
  txt('電梯上 3F 報到',3.55,2.54,-4.13,2.10,'#255c67');
  txt('1F 地面往國內線',8.12,2.53,-.85,3.12,'#285b68');
  for(const x of [-6.02,4.17,7.6]){
   disc(g,0xabb7b7,x,2.14,-4.4,.34,4.24,.34);
   add(0xc5d4d4,x,4.20,-4.15,1.88,.15,1.62);
   add(0xffefce,x,4.107,-3.75,1.60,.04,.148,true);
  }
 }
}
