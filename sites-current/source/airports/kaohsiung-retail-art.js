import {retailFor,retailFurniture,retailRowsFor} from './kaohsiung-retail.js';

// The near wall is a cutaway, so the isometric camera can still see the
// player's feet. Materials and fixture silhouettes distinguish the shops.
export function dressKaohsiungRetail({id,T,g,box,disc,own,texture}){
 const trim={
  coach:[0x3c2e28,0xb9976f,0x2a2627,0xb3a290],
  watch:[0x5d493d,0xe3ca9e,0x93938b,0xe7ddc2],
  fashion:[0xd9d6cf,0xe4e3df,0xc6c5be,0xe4dfd6],
  luggage:[0xe5ddd1,0xd9c6a1,0x8d262f,0xe4d8bc],
  care:[0xd1dfd8,0xeeeeea,0x5c9170,0xe8eddf],
  beauty:[0xf0e9e4,0xfdf8f4,0xdce8dc,0xfaefec],
  scent:[0xe2e9e3,0xf6fbf8,0xadc8b8,0xe5eff0],
  leather:[0x4c3a2d,0xd9b68b,0x3a302c,0xdcc5ad],
  gifts:[0xb18058,0xe8cfa4,0x9e4537,0xf0e6ce],
  craft:[0x5e8782,0xe4caa1,0x385d66,0xe1e7dd],
  liquor:[0x454743,0xc99f6c,0x736149,0xd7cac0],
 };
 const palettes={
  coach:[0x3e2a25,0x9b7352,0x935d45,0x253e45,0xcba882],
  watch:[0xd0ad56,0xc7d3d1,0x914046,0x5d727c,0x353632],
  fashion:[0x242b35,0xa26753,0x3d5c64,0x836c5f,0xb4a58a],
  luggage:[0x24384a,0x677682,0x25292f,0xa28461,0x8d353c],
  care:[0xb7d8be,0xeeeecc,0x5baf90,0x8cb0b5,0xf0dbab],
  beauty:[0xe5a5ab,0xfef3e9,0xa73e58,0xc98190,0xa69caf],
  scent:[0xacc0c0,0xe6ca94,0x7496a6,0xf3ddc1,0xd5bcc5],
  leather:[0x52352d,0x8e563a,0xa76e46,0x24292d,0xd0ac86],
  gifts:[0xb75134,0xeecca1,0xd8a556,0x9f463f,0xe4e9d7],
  craft:[0x407782,0xdeaa64,0xc37055,0xc1c98b,0xd9d9b6],
  liquor:[0xa26a37,0x556b57,0xae844c,0x445e7a,0xd7c8a2],
 };
 const glass=own(new T.MeshBasicMaterial({color:0xb5d6d2,opacity:.22,transparent:true,depthWrite:false,side:T.DoubleSide}));
 const flat=(color,map)=>own(new T.MeshBasicMaterial({color,map,side:T.DoubleSide}));
 const panel=(w,h,mat,x,y,z)=>{const p=new T.Mesh(own(new T.PlaneGeometry(w,h)),mat);p.position.set(x,y,z);g.add(p);return p;};
 for(const row of retailRowsFor(id)){
  const {minX,maxX,z,depth,dir,key}=row,w=maxX-minX,x=(minX+maxX)/2,mid=z+dir*depth/2;
  if(dir>0){
   box(g,0x4a626f,x,-.31,mid,w,.60,depth).name='KHH retail · '+key+' shared slab';
   box(g,0xd8d1c3,x,.001,mid,w,.025,depth).name='KHH retail · '+key+' shared terrace';
   box(g,0xb09b84,x,.088,z+dir*(depth-.073),w,.176,.15);
  }
  // Unit widths vary but the terrazzo and threshold keep a consistent datum.
  box(g,key.startsWith('west')?0xaaa198:0xc1a98d,x,.027,z+dir*.10,w-.04,.026,.22).name='KHH retail · '+key+' continuous entrance sill';
  for(const s of row.stores){
   const tile=s.kind==='scent'?0xf0ede6:s.kind==='gifts'?0xe0c8a7:trim[s.kind][3];
   box(g,tile,s.x,.021,mid,s.w,.013,depth);
   for(let j=1;j<6;j++)box(g,s.layout.boutique?0x9f8e7c:0xb9a992,s.x,.03,z+dir*j*depth/6,s.w-.03,.007,.012);
  }
  for(const gap of row.gaps){
   const gw=gap.maxX-gap.minX;
   box(g,0xd1c5b1,gap.seam,.023,mid,gw,.016,depth);
   if(!gap.open){
    box(g,key.startsWith('west')?0x8f7e6e:0xc1b6a3,gap.seam,.36,mid+dir*.08,gw+.06,.72,depth-.34);
    box(g,key.startsWith('west')?0xb6a48f:0xd7ccbb,gap.seam,.725,mid+dir*.08,gw+.07,.04,depth-.34);
   }
  }
 }
 for(const s of retailFor(id)){
  const {x,z,w,dir:k,kind,display,depth}=s,[back,shelf,frame]=trim[kind];
  const near=k===1,open=s.layout.style==='open-perfume',backAt=depth-.13,shelfAt=depth-.47;
  const c=(rgb,u,y,v,a,b,d,glow)=>box(g,rgb,x+u,y,z+k*v,a,b,d,glow);
  for(const side of [-1,1].filter(v=>v!==s.layout.openSide)){
   const edge=side*(w/2-.08), sideH=s.layout.boutique?(near?.54:1.74):(near?.32:.71);
   c(s.layout.boutique?frame:0xe3dace,edge,sideH/2,(depth+.52)/2,.16,sideH,depth-.52);
   c(s.layout.boutique?back:0xb9aa95,edge,sideH+.012,(depth+.52)/2,.167,.026,depth-.52);
  }
  if(s.layout.boutique){
   const weave=texture(320,256,(ctx,W,H)=>{
    ctx.fillStyle=kind==='luggage'?'#bcb6ad':'#ab927a';ctx.fillRect(0,0,W,H);
    for(let i=0;i<38;i++){
     ctx.fillStyle=i%2?'#725e4c36':'#f1dac146';ctx.fillRect(0,i*7,W,.9);
     for(let j=0;j<52;j++){ctx.fillStyle='#50382722';ctx.fillRect(j*6+i%2*3,i*7+2,2,1.8);}
    }
   });
   const carpet=panel(w-.43,depth-1.09,flat(0xffffff,weave),x,.038,z+k*(depth/2+.33));carpet.rotation.x=-Math.PI/2;
  }
  const eastGift=s.key==='east-gifts';
  // Mark each store from the player's high camera without rebuilding walls
  // or creating collision at the shared, flush threshold.
  if(open||eastGift||s.key==='west-coach'||s.key==='west-tods'){
   const tones=open?[0xf4ede1,0xad965e]:eastGift?[0xceb18a,0x57817a]:s.key==='west-coach'?[0x9d7e68,0x43362c]:[0xc79665,0x755336];
   const trimv=.78,wd=w-.48;
   c(tones[0],0,.040,trimv,wd,.008,.86).name='KHH retail · '+s.key+' inlaid vestibule';
   for(const side of [-1,1]){
    c(tones[1],0,.047,trimv+side*.355,wd-.14,.006,.036);
    c(tones[1],side*(wd*.5-.079),.047,trimv,.036,.006,.732);
   }
   if(eastGift)for(let j=1;j<16;j++){
    c(j%2?0xb89972:0xe1c9a7,(j/16-.5)*(wd-.27),.046,trimv,.013,.006,.66);
   }
  }
  if(open){
   // Pale stone across the shared retail bay and dark skirting per the panorama.
   for(let j=0;j<8;j++){
    const v=.62+(j%3)*1.42+j*.043,u=(j*.91)%3.96-1.92;
    const vein=c(0xe0d8d1,u,.036,v,.61+(j%4)*.19,.006,.022);
    vein.rotation.y=(j%2?.32:-.35);
   }
   for(let j=1;j<7;j++)c(0xd1cbc4,(j/7-.5)*w,.020,depth/2,.014,.009,depth-.22);
   c(0x343233,0,.12,depth-.22,w-.18,.24,.13);
  }
  if(!s.layout?.row){c(display,0,.022,.06,w,.019,.105);c(frame,0,.025,.29,w-.06,.012,.036);}
  if(!near)c(back,0,1.22,backAt,w-.08,2.44,.20);
  else c(open?0xede5d9:s.layout.boutique?0x523c2f:back,0,.54,backAt,w-.08,1.08,.20);
  const pack=(u,y,v,col,i,sz=1)=>{
   const h=(.175+(i%3)*.043)*sz,wide=(.155+(i%2)*.024)*sz;
   if(kind==='liquor'||kind==='scent'){
    disc(g,col,x+u,y+h*.46,z+k*v,wide,h*.91,wide*.83);
    disc(g,0xd3b89d,x+u,y+h+.012,z+k*v,wide*.44,.063*sz,wide*.41);
    if(i%2===0)c(0xd5c7a2,u,y+h*.46,v-k*.066,wide*.61,h*.27,.011);
   }else if(kind==='watch'){
    c(col,u,y+.052*sz,v,.073*sz,.086*sz,.168*sz);
    disc(g,0xe9d9ad,x+u,y+.111*sz,z+k*v,.107*sz,.025*sz,.105*sz);
    disc(g,0x344354,x+u,y+.125*sz,z+k*v,.075*sz,.012*sz,.072*sz);
   }else if(kind==='fashion'){
    for(const j of [-1,1])c(col,u+j*.055*sz,y+.08*sz,v,.088*sz,.056*sz,.038*sz);
    c(0xc0a476,u,y+.08*sz,v,.048*sz,.014*sz,.018*sz);
   }else if(kind==='luggage'){
    const hh=.24*sz+(i%2)*.07;
    c(col,u,y+hh*.55,v,.20*sz,hh,.140*sz);
    c(0x908b83,u,y+hh+.027,v,.10*sz,.031,.035);
    for(const j of [-1,1])c(0x25272c,u+j*.063*sz,y+.017,v,.046*sz,.032,.038*sz);
   }else if(kind==='leather'||kind==='coach'){
    c(col,u,y+.104*sz,v,.228*sz,.195*sz,.15*sz);
    c(col,u,y+.235*sz,v,.154*sz,.034*sz,.043*sz);
    c(0xc7aa72,u,y+.111*sz,v-k*.081,.053*sz,.035*sz,.01);
   }else{
    c(col,u,y+h*.50,v,wide,h,.14*sz);
    if(i%2===0)c(0xe6ce9e,u,y+h*.51,v-.075,wide*.70,.051*sz,.01);
   }
  };
  const colors=palettes[kind];
  const bays=open||eastGift?3:kind==='beauty'&&w>6?4:['liquor','leather','coach','watch','luggage'].includes(kind)?3:2;
  const span=(w-.48)/bays;
  for(let j=0;j<bays;j++){
   const u=(j-(bays-1)/2)*span;
   const tiers=kind==='liquor'?4:3;
   const cabinet=c(open?0xf8f2e6:eastGift?0xb58862:back,u,near?.66:1.22,shelfAt+.26,span-.036,near?1.28:2.31,.16);
   if(open||eastGift){
    cabinet.name='KHH retail · '+s.key+' cabinet bay '+(j+1);
    if(eastGift){
     for(let grain=0;grain<8;grain++)c(grain%2?0xc49971:0x9c704c,u+(grain-3.5)*span*.11,.68,shelfAt+.174,.018,1.1,.014);
     c(0xead0a4,u,1.321,shelfAt+.008,span-.072,.10,.47);
    }
   }
   for(let row=0;row<tiers;row++){
    const y=.23+row*(near?.295:.59);
    c(open?0xfff4de:shelf,u,y,shelfAt,span-.086,.055,.50);
    c(near?0xffe3b6:0xffffff,u,y-.049,shelfAt-.245,span-.12,.023,.035,true);
    for(let i=0;i<5;i++)pack(u+span*((i+.53)/5-.5),y+.038,shelfAt-.03,colors[(i+2*j+row)%colors.length],i+row,near?.82:1.06);
   }
  }
  for(const [idx,[u,v,a,d]] of retailFurniture(s).slice(3,5).entries()){
   const h=idx===0?(open?.76:.75):.58;
   const feature=idx===0&&(open||eastGift);
   if(kind==='watch'||kind==='coach'){
    disc(g,idx===0?display:back,x+u,h*.485,z+k*v,a*.93,h*.95,d);
    disc(g,shelf,x+u,h,z+k*v,a,.08,d+.03);
   }else{
    const base=c(open?0xf0ece4:eastGift?0xa16d44:idx===0?display:back,u,h*.48,v,a*.94,h*.95,d);
    if(feature)base.name='KHH retail · '+s.key+' set-back display';
    c(open?0xfffcf5:eastGift?0xe1b481:shelf,u,h,v,a,.08,d+.025);
    if(feature){
     const slat=open?0xcfc1aa:0xc49264;
     for(let j=0;j<15;j++)c(slat,u+(j/14-.5)*a*.86,h*.45,v-d*.502,.022,h*.84,.020);
     c(open?0x474241:0x69523f,u,.067,v,a*.88,.12,d*.92);
     if(eastGift)c(0xe8ce90,u,h-.066,v-d*.514,a*.89,.043,.019,true);
    }
   }
   if(kind==='watch'){
    panel(a*.89,.255,glass,x+u,h+.154,z+k*(v-d*.47));
    c(0xfeeeda,u,h+.28,v-d*.43,a*.9,.035,.035,true);
   }
   if(kind==='leather')panel(a*.92,.28,glass,x+u,h+.315,z+k*(v-d*.48));
   for(let j=0;j<(kind==='leather'?3:4);j++)pack(u+a*(j/(kind==='leather'?3:4)-.34),h+.047,v,colors[(j+idx)%colors.length],j,1.02);
   if(kind==='beauty'){
    panel(a*.92,.34,glass,x+u,h+.43,z+k*(v+.10));
    for(let j=0;j<5;j++)c(colors[j],u+(j-2)*a*.14,h+.053,v+.23,a*.10,.022,.052);
   }
  }
  if(kind==='craft'||kind==='gifts'){
   const seal=texture(192,82,(ctx,W,H)=>{
    ctx.fillStyle=kind==='craft'?'#3a7e88':'#b56b4c';ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#ecd2a1';ctx.fillRect(0,55,W,27);ctx.beginPath();ctx.arc(143,25,13,0,7);ctx.fill();
    ctx.fillStyle='#f7ecd0';ctx.font='bold 21px sans-serif';ctx.fillText(kind==='craft'?'港灣日常':'台灣滋味',16,33);
   });
   panel(w*.42,.49,flat(0xffffff,seal),x,.7,z+k*3.15);
  }
 }
}
