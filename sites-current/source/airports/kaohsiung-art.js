import {checkinColumns,checkinFlightBoard} from './kaohsiung-halls.js';
import {dressInlineKhhGates,gateToWing} from './kaohsiung-gates.js';
import {dressCheckinServices} from './kaohsiung-checkin-services.js';
import {dressCheckinExtras} from './kaohsiung-checkin-extras.js';
import {dressKhhCheckinShell} from './kaohsiung-checkin-shell.js';
import {checkinX as cx,checkinZ as cz} from './kaohsiung-checkin-size.js';
import {dressKhhCheckinRoof} from './kaohsiung-checkin-roof.js';
import {dressRetailFinish} from './kaohsiung-retail-finish.js';
import {dressKaohsiungRetail} from './kaohsiung-retail-art.js';
import {addHallDesign} from './kaohsiung-hall-art.js';
import {buildCurbSedan,buildCurbCross} from '../engine/curb-sedan.js';
import {khhDepartureTaxiBays} from '../island-home.js';
// Original meshes / textures, shaped by public KHH traveler photos.
// Details are compressed for a game camera that cuts away foreground roofing.
export function dressKaohsiung({id,room,T,g,box,disc,sphere,sign,own,texture}){
 const c=(...a)=>box(g,...a),d=(...a)=>disc(g,...a);
 const panel=(w,h,mat,x,y,z)=>{
  const n=new T.Mesh(own(new T.PlaneGeometry(w,h)),mat);n.position.set(x,y,z);g.add(n);return n;
 };
 const flat=(color,opts={})=>own(new T.MeshBasicMaterial({color,...opts}));
 const glass=flat(0x8ebcd5,{transparent:true,opacity:.41,depthWrite:false,side:T.DoubleSide});
 const bar=(co,a,b,w,depth=w)=>{
  const o=c(co,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,Math.hypot(...b.map((v,i)=>v-a[i])),depth);
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...b.map((v,i)=>v-a[i])).normalize());
 };
 const meshBand=(c0,xmin,xmax,y,z,w,h)=>{
  const m=c(c0,(xmin+xmax)/2,y,z,xmax-xmin,h,w);
  return m;
 };
 if(id==='khh-curb'){
  const side=-4.035,doorX=.55;
  c(0x334c60,-6.38,1.68,side-.08,11.27,3.36,.17);
  c(0x334c60,6.76,1.68,side-.08,10.15,3.36,.17);
  for(const [lo,hi] of [[-11.94,-.64],[1.75,11.89]]){
   for(let x=lo;x+1.19<hi;x+=1.20){
    const m=panel(1.14,2.86,glass,x+.60,1.66,side+.062);m.name='KHH · reflective entrance glazing';
    c(0xa1b3bd,x,1.66,side+.105,.073,3.32,.078);
   }
   c(0x2174ae,(lo+hi)/2,1.08,side+.133,hi-lo,.142,.032).name='KHH curb · blue glazing belt';
  }
  c(0x263e53,doorX,1.08,side-1.28,2.13,2.21,.045);
  c(0xd6e1dc,doorX,2.46,side+.11,2.61,.118,.17,true);
  for(let i=0;i<7;i++)c(0xc7d7df,0,4.18+i*.246,side-.68,22.55,.102,.43);
  for(const x of [-10.45,-6.8,-3.15,1.85,5.5,9.15]){
   c(0xa1afb6,x,2.54,side+.62,.22,4.99,.31);
   const pts=[[x,2.05,side+.63],[x,2.71,side+.83],[x,3.24,side+1.30],[x,3.55,side+1.88],[x,3.67,side+2.56]];
   for(let i=0;i<pts.length-1;i++)bar(0x9eaeb8,pts[i],pts[i+1],.17,.24);
  }
  // Public drop-off: solid metal fascia at the facade, daylight panels
  // behind it, and visible steel outriggers over the sidewalk. The outer
  // section is only a slim edge so the walkable threshold stays visible.
  const canopy=c(0xb5c2c9,0,4.04,side+.19,23.80,.29,1.02);
  canopy.name='KHH · silver metal drop-off canopy';
  c(0x748d9a,0,3.89,side+.75,23.76,.155,.16);
  c(0xd3e1e5,0,4.04,side+2.50,23.73,.14,.14).name='KHH curb · continuous canopy lip';
  c(0x778e9a,0,3.93,side+2.46,23.73,.10,.105);
  c(0xaebdc3,0,3.74,side+1.25,23.64,.11,.11);
  const daylight=flat(0xa0c6d2,{side:T.DoubleSide,transparent:true,opacity:.30,depthWrite:false});
  for(let i=0;i<11;i++){
   const x=-10.78+i*2.15;
   bar(0x849ca7,[x,3.98,side+.53],[x,3.95,side+2.51],.095,.145);
   if(i<10){
    const tile=panel(2.055,1.75,daylight,x+1.075,4.010,side+1.552);
    tile.rotation.x=-Math.PI/2;tile.name='KHH curb · diffuse daylight bay '+(i+1);
   }
   c(0xe9f5ed,x,3.88,side+2.318,.56,.034,.082,true);
  }
  for(const x of [-10.45,-6.8,-3.15,2.31,5.88,9.43]){
   bar(0xa3b1b8,[x,2.48,side+.63],[x,3.82,side+1.97],.13,.18);
  }
  // First-time players follow the teal inset path to the real entrance,
  // not a free-standing portal. Door/trigger center and both landings stay put.
  const mat=c(0x59868a,doorX,.019,side+1.05,2.34,.014,1.91);
  mat.name='KHH curb · recessed departure threshold';
  for(const dx of [-1.07,1.07]){
   c(0xa5d3cd,doorX+dx,.028,side+1.05,.057,.010,1.86);
  }
  for(const worldX of [doorX-1.19,doorX+1.19]){
   c(0x637b87,worldX,1.375,side+.054,.090,2.73,.104);
  }
  const identity=texture(704,106,(ctx,w,h)=>{
   ctx.fillStyle='#c87428';ctx.fillRect(0,0,w,h);
   ctx.font='bold 55px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillStyle='#fff7e3';ctx.fillText('高雄國際航空站',w/2,h/2);
  });
  panel(6.55,.79,flat(0xffffff,{map:identity}),0,5.86,side-.44).name='KHH · airport name';
  sign(g,'3F　國際線出境',doorX,3.23,side+.28,3.76,'#ab5721').scale.y=.64;
  // Trolley rack is along the side glazing, away from the playable entrance.
  for(let i=0;i<10;i++){
   const x=4.3+i*.38,z=side+.48;
   c(0xaab7bb,x,.27,z,.47,.070,.51);
   c(0xb7bec1,x,.51,z-.18,.35,.045,.035);
   c(0x335366,x,.58,z-.18,.34,.051,.045).name='KHH curb · parked trolley';
   for(const dx of [-.14,.14]){
    c(0x8b999f,x+dx,.362,z-.18,.023,.39,.026);
    d(0x3f5159,x+dx,.117,z+.14,.09,.13,.09);
   }
  }
  const tag=sign(g,'國際線報到  →',-4.36,2.96,side+2.19,3.03,'#235d69');
  tag.scale.y=.70;
  tag.name='KHH curb · overhead departures wayfinding';
  c(0x576776,0,-.105,4.23,23.8,.17,4.49);
  c(0xe5c978,0,.012,2.15,23.7,.031,.061);
  for(let i=0;i<8;i++)c(0xf1eddf,-10+i*2.77,.005,5.08,1.34,.022,.073);
  for(let i=0;i<9;i++)c(i%2?0x9d998a:0xb2aa92,-10.50+i*2.625,.033,1.92,2.39,.022,.17);
  // The marked stops are part of the game drop-off, not an assertion
  // that 3F has a real queued taxi rank. Both stay off the walkable strip.
  const taxiPaint=0xf2cf71;
  const legend=texture(768,190,(ctx,w,h)=>{
   ctx.clearRect(0,0,w,h);ctx.fillStyle='#ffdb81';ctx.font='bold 109px sans-serif';
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('計程車臨停  TAXI',w/2,h/2,w*.94);
  });
  const stencil=flat(0xffffff,{map:legend,transparent:true,depthWrite:false});
  for(const {model,label,x,z,width,depth,paint} of khhDepartureTaxiBays){
   const group=new T.Group();group.name='KHH 3F · taxi bay '+model;group.userData.taxiBay=model;g.add(group);
   for(const side of [-1,1]){
    box(group,taxiPaint,x,-.012,z+side*depth/2,width+.072,.011,.061);
    box(group,taxiPaint,x+side*width/2,-.012,z,.061,.011,depth);
   }
   const marking=panel(2.63,.50,stencil,x,-.010,z+depth/2+.25);
   marking.rotation.x=-Math.PI/2;marking.name='KHH 3F · painted taxi stop '+model;group.add(marking);
   (model==='altis'?buildCurbSedan:buildCurbCross)({T,g:group,box,disc,own,x,y:-.019,z,paint,taxi:true,refreshed:true,scale:.82});
   const signBoard=sign(g,'計程車臨停 · '+label,x,1.98,-.70,2.48,'#76582e');
   signBoard.name='KHH 3F · taxi sign '+model;
  }
  return;
 }
 if(id==='khh-checkin'){
  const roof=dressKhhCheckinRoof({T,g,box});
  const shell=dressKhhCheckinShell({T,g,box,own});
  for(const {x,z,diameter} of checkinColumns){
   d(0xa9b8bf,x,3.68,z,diameter-.16,7.36,diameter-.16).name='KHH · silver cylindrical pillar';
   for(let j=0;j<8;j++)d(0xc1c9c8,x,.43+j*.82,z,diameter-.14,.033,diameter-.14);
   d(0x7c8c91,x,.10,z,diameter,.15,diameter);
  }
  const vents=new T.Group();vents.name='KHH 3F · pale vent bands';shell.rear.add(vents);
  // Two shallow high wall sections, clear of doorway hardware; use render-only
  // grilles rather than entrances or functional ventilation.
  const vent=(x,y,r)=>{
   const shell=disc(vents,0x778387,cx(x),y+1.04,cz(-5.85),r*2,.15,r*2);shell.rotation.x=Math.PI/2;
   const core=disc(vents,0x343f46,cx(x),y+1.04,cz(-5.755),r*1.62,.025,r*1.62);core.rotation.x=Math.PI/2;
   for(let n=-2;n<=2;n++){
    const len=2*Math.sqrt((r*.74)**2-(n*r*.23)**2);
    box(vents,0x687679,cx(x),y+1.04+n*r*.23,cz(-5.728),len,.026,.023);
   }
  };
  for(const side of [-1,1]){
   box(vents,0xe9eeeb,cx(side*8.25),5.29,cz(-5.96),cx(8.0),2.04,.16);
   for(const x of [5.06,8.14,11.23])vent(side*x,4.65,.42);
   for(const x of [4.87,6.11,7.35,8.59,9.83,11.07])vent(side*x,3.62,.100);
  }
  const {x:bx,y:by,z:bz,w:bw,h:bh}=checkinFlightBoard;
  c(0xbfcac8,bx,by+.03,bz-.06,checkinColumns[1].x-checkinColumns[0].x+.12,.21,.34).name='KHH · between-column display support';
  c(0x3c4b58,bx,by,bz,bw,bh,.21).name='KHH · elevated flight information cabinet';
  const map=texture(960,244,(ctx,w,h)=>{
   ctx.fillStyle='#172f46';ctx.fillRect(0,0,w,h);
   ctx.fillStyle='#eee9d5';ctx.font='bold 40px sans-serif';ctx.fillText('出境航班  DEPARTURES',24,47);
   ctx.fillStyle='#b5d4d9';ctx.font='bold 20px sans-serif';ctx.fillText('遊戲示意  /  DEMO',723,46);
   const rows=['天空城  SKYBOROUGH','潮風島  TIDEBREEZE','星庭  STAR GARDEN','遠空島  OUTER SKY'];
   for(const [i,title] of rows.entries()){
    const y=63+i*43;
    ctx.fillStyle=i%2?'#253e55':'#2d4e68';ctx.fillRect(15,y,930,38);
    ctx.fillStyle='#b4dce5';ctx.font='bold 24px sans-serif';ctx.fillText('DEMO '+String(i+1).padStart(2,'0'),29,y+27);
    ctx.fillStyle='#f8f2dd';ctx.font='bold 26px sans-serif';ctx.fillText(title,215,y+28);
    ctx.fillStyle='#eee0a0';ctx.font='bold 23px sans-serif';ctx.fillText('示意  /  DEMO',738,y+27);
   }
  });
  panel(bw-.18,bh-.18,flat(0xffffff,{map}),bx,by,bz+.11).name='KHH · flight information board';
  addHallDesign({T,g,box,disc,sign,own,texture,room},'checkin');
  dressCheckinServices({T,g,box,disc,sign,own,texture});
  dressCheckinExtras({T,g,box,sphere,sign,own,texture});
  // A compact visible nameplate at the distant hall edge, not a live airline desk.
  box(g,0xdde4df,-19.55,.53,-9.37,2.74,1.01,.48).name='KHH · Distant airline counter body';
  box(g,0xf7f4e9,-19.55,1.06,-9.33,2.88,.10,.59).name='KHH · Distant airline counter top';
  const airlineSign=sign(shell.rear,'台灣虎航',-19.55,2.52,-9.77,2.73,'#40545e');
  airlineSign.name='KHH · Distant airline nameplate';airlineSign.scale.y=.68;
  return {view(player,camera,dt,reduced){roof.view(player,camera,dt,reduced);shell.view(camera);}};
 }
 if(id==='khh-lounge'){
  dressKaohsiungRetail({id,T,g,box,disc,sign,own,texture});
  const finish=dressRetailFinish({id,room,T,g,box,disc,sign,own,texture});
  const city=texture(640,240,(ctx,w,h)=>{
   const sky=ctx.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#c5ded9');sky.addColorStop(.69,'#f4d7a0');sky.addColorStop(1,'#507e87');
   ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
   ctx.fillStyle='#ead09b';ctx.beginPath();ctx.arc(478,88,44,0,7);ctx.fill();
   for(let j=0;j<18;j++){
    const bh=23+(j*17)%53;
    ctx.fillStyle=j%3===0?'#517b82':'#69898c';ctx.fillRect(j*35+19,158-bh,17+j%4*4,bh);
   }
   ctx.fillStyle='#416e75';ctx.fillRect(331,77,18,81);ctx.fillRect(335,58,10,22);
   ctx.fillStyle='#5d9699';ctx.fillRect(0,158,w,51);
   for(let i=0;i<12;i++){ctx.fillStyle=i%2?'#d4e4d186':'#345d744a';ctx.fillRect(30+i*51,176+(i%4)*8,26+i%3*8,2);}
   ctx.fillStyle='#214853';ctx.fillRect(0,209,w,31);ctx.fillStyle='#f9e6bf';ctx.font='bold 23px sans-serif';ctx.fillText('港都印象   KAOHSIUNG',29,232);
  });
  const p=gateToWing(id,{x:-1.49,z:-6.06},29);
  c(0x5f777c,p.x,1.49,p.z-.092,1.75,1.40,.16);
  panel(1.69,1.34,flat(0xffffff,{map:city}),p.x,1.49,p.z).name='KHH · original harbor artwork';
  return dressInlineKhhGates({id,T,g,box,disc,sign,own},finish);
 }
}
