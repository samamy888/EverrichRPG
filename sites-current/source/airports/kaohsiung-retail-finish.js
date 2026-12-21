import {mountWingWayfinding} from './kaohsiung-wing-entry-sign.js';
import {wingColumnPlan,wingColumnFootprint} from './kaohsiung-wing-columns.js';
import {dressRetailCeiling,roofY} from './kaohsiung-retail-ceiling.js';
import {retailFor,retailRowsFor} from './kaohsiung-retail.js';

// Styling has no collision authority. The same full-height shop bounds
// remain walkable even when a foreground panel becomes translucent.
export function facadeInSightline(player,eye,plane){
 const dz=eye.z-player.z;
 if(Math.abs(dz)<.001)return false;
 const t=(plane.z-player.z)/dz;
 if(t<0||t>1)return false;
 const x=player.x+(eye.x-player.x)*t;
 const y=(player.y??0)+.72+(eye.y-(player.y??0)-.72)*t;
 return Math.abs(x-plane.x)<plane.w*.5+.41&&y<plane.h+.13;
}

// Finish families intentionally share dimensions and occlusion, not visual
// identity. Each applies independently to a verified or illustrative shop.
const palette=Object.freeze({
 beauty:{height:2.94,front:0xc1ccca,edge:0xe0eeec,light:0xe0f6ff,sign:'#cfd9d9',ink:'#35474c',bounce:'#e0f2ff'},
 leather:{height:2.83,front:0x292729,edge:0x886b41,light:0xffdbad,sign:'#2f2928',ink:'#f4e1c2',bounce:'#ffd39a'},
 coach:{height:2.83,front:0x292729,edge:0x886b41,light:0xffdbad,sign:'#2f2928',ink:'#f4e1c2',bounce:'#f2c58e'},
 watch:{height:2.76,front:0x8d8983,edge:0xa07f53,light:0xffe7c2,sign:'#4b4641',ink:'#fff0cf',bounce:'#fbe4b4'},
 fashion:{height:2.69,front:0xb2b8b6,edge:0x949f9e,light:0xeaf4fb,sign:'#c4cbca',ink:'#2d494f',bounce:'#e9f4f6'},
 luggage:{height:2.82,front:0x8e2429,edge:0xddd9ce,light:0xffefe0,sign:'#84242c',ink:'#fff7e7',bounce:'#f6e4cc'},
 care:{height:2.78,front:0x9bb8ac,edge:0xccdcd5,light:0xe4f9ed,sign:'#547665',ink:'#f3f8e8',bounce:'#d5f8e4'},
 gifts:{height:2.74,front:0x315c62,edge:0xa58154,light:0xffe6b4,sign:'#284d55',ink:'#f5e5be',bounce:'#ffd7a1'},
 scent:{height:2.87,front:0xdcd4c1,edge:0xb69b61,light:0xffedd3,sign:'#f0e8da',ink:'#403529',bounce:'#fff0d2'},
 craft:{height:2.60,front:0x4a8183,edge:0xb8a17a,light:0xe0f1e8,sign:'#38666b',ink:'#fff0cb',bounce:'#d5ecdb'},
 liquor:{height:2.67,front:0x46484a,edge:0xb89462,light:0xf9d5a4,sign:'#484b49',ink:'#ffead1',bounce:'#e9bb82'},
});
export const finishFor=kind=>palette[kind];

export function dressRetailFinish({id,room,T,g,box,disc,sign,own,texture}){
 const bounds=room.visualBounds??room.bounds;
 const left=bounds.minX,right=bounds.maxX,wide=right-left,from=bounds.minZ,to=bounds.maxZ,deep=to-from;
 const west=id==='khh-lounge', wing=west?'west':'east';
 const c=(...a)=>box(g,...a),d=(...a)=>disc(g,...a);
 const flat=(map)=>own(new T.MeshBasicMaterial({map}));
 const plane=(w,h,mat,x,y,z)=>{const p=new T.Mesh(own(new T.PlaneGeometry(w,h)),mat);p.position.set(x,y,z);g.add(p);return p;};
 const richer=(rgb,roughness=.42,metalness=.0,extra={})=>own(new T.MeshStandardMaterial({color:rgb,roughness,metalness,...extra}));
 const surface=(mat,x,y,z,w,h,depth)=>{
  const m=c(0xffffff,x,y,z,w,h,depth);
  m.material=mat;return m;
 };

 // Single baked terrazzo, grout and storefront light bounce. This is
 // static artwork, not a second rendered scene or real-time reflections.
 const stone=texture(1792,512,(ctx,W,H)=>{
  const px=x=>(x-left)/wide*W,pz=z=>(z-from)/deep*H;
  const tint=(x,z,r,at,edge)=>{
   const a=ctx.createRadialGradient(px(x),pz(z),0,px(x),pz(z),r);
   a.addColorStop(0,at);a.addColorStop(1,edge);
   ctx.fillStyle=a;ctx.fillRect(px(x)-r,pz(z)-r,r*2,r*2);
  };
  const shades=west?['#c9c8c1','#c7c7bf','#c8c8c0','#cac9c2']:['#cfcbc0','#cecbbf','#cfccc2','#d0cdc2'];
  const columns=Math.round(wide/1.85),rows=Math.round(deep/1.85),cw=W/columns,ch=H/rows;
  ctx.fillStyle=west?'#bcbdb5':'#c3c0b5';ctx.fillRect(0,0,W,H);
  for(let x=0;x<columns;x++)for(let z=0;z<rows;z++){
   ctx.fillStyle=shades[(x*17+z*3+x*z)%4];
   ctx.fillRect(x*cw+.65,z*ch+.65,cw-1.30,ch-1.30);
  }
  for(let i=0;i<730;i++){
   const x=(i*181.7+Math.sin(i*4.1)*29)%W,y=(i*130.51+Math.cos(i)*13)%H;
   ctx.fillStyle=i%5?'#f7f4e619':'#87847916';ctx.fillRect(x,y,i%3+1,1);
  }
  // A little warm spill next to the storefront, not a colored strip
  // across the walking line. Independent interior flooring stays intact.
  for(const s of retailFor(id)){
   const tone=finishFor(s.kind).bounce;
   for(let j=0;j<Math.ceil(s.w/2.5);j++){
    const x=s.x+s.w*((j+.45)/Math.ceil(s.w/2.5)-.5);
    tint(x,s.z-s.dir*.21,west?65:63,tone+'25',tone+'00');
   }
  }
 });
 const floor=plane(wide,deep,flat(stone),(left+right)/2,.003,(from+to)/2);
 floor.rotation.x=-Math.PI/2;floor.name='KHH '+wing+' · polished stone and baked bounce';
 for(const z of [-3.40,3.69]){
  c(0x526e79,(left+right)/2,.014,z,wide-.43,.014,.068).name='KHH '+wing+' · full-length aisle tile inlay';
 }
 for(let x=left+2.45;x<right-2.05;x+=7.60){
  const band=c(0x819e9f,x,.015,-3.88,1.76,.013,.053);
  band.rotation.y=.58;
 }

 const ceiling=dressRetailCeiling({id,room,T,g,box,disc,own,texture});
 const steel=richer(west?0x506374:0x829497,.32,.49),dark=richer(0x344654,.44,.23);
 for(const {x,z} of wingColumnPlan(id,bounds)){
  const top=roofY(z),foot=.48;
  const shaft=d(0x71808a,x,(top+foot)/2,z,.43,top-foot+.02,.43);shaft.material=steel;
  shaft.name='KHH '+wing+' · structural column';
  const base=d(0x263745,x,.24,z,wingColumnFootprint,.48,wingColumnFootprint);base.material=dark;
  base.name='KHH '+wing+' · grounded column foot';
  d(west?0x9eafb6:0xa4b5ab,x,top-.056,z,.48,.132,.48).name='KHH '+wing+' · roof column collar';
 }
 const downlights=richer(0xf5e9d3,.31,.05,{emissive:0xffeac3,emissiveIntensity:.33});
 mountWingWayfinding({T,g,box,sign},{x:west?11.18:-11.18,z:-4.89,axis:'x',wing});

 // Blue-green diamond window as an original end-of-concourse landmark.
 const endX=west?left+.17:right-.17;
 const marker=texture(256,256,(ctx,W,H)=>{
  ctx.fillStyle='#d9f2f3';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#b9d3d6';ctx.fillRect(0,H*.55,W,H*.45);
  ctx.lineWidth=10;ctx.strokeStyle='#387e92';
  ctx.beginPath();ctx.moveTo(W/2,9);ctx.lineTo(W-9,H/2);ctx.lineTo(W/2,H-9);ctx.lineTo(9,H/2);ctx.closePath();ctx.stroke();
  ctx.beginPath();ctx.moveTo(W/2,9);ctx.lineTo(W/2,H-9);ctx.moveTo(9,H/2);ctx.lineTo(W-9,H/2);ctx.stroke();
 });
 const window=plane(2.75,2.75,flat(marker),endX,1.77,-2.38);
 window.rotation.y=west?Math.PI/2:-Math.PI/2;
 window.name='KHH '+wing+' · diamond window at far end';
 const occluders=[];
 for(const row of retailRowsFor(id)){
  const {minX,maxX,z,dir,key}=row,w=maxX-minX;
  const transparent={transparent:dir>0||west};
  const cuts=Math.ceil(w/3.1);
  for(let i=0;i<cuts;i++){
   const span=w/cuts,u=minX+(i+.5)*span;
   // Continuous silhouette but independent fade per bay: a player
   // in front of one boutique doesn't ghost the entire street.
   const canopy=richer(west?0xbec5c6:0xe0dcd2,.41,.24,transparent);
   const metal=richer(west?0x646e73:0x5c6f79,.46,.34,transparent);
   const edgeLight=richer(west?0xe6eee9:0xf5ead5,.47,.18,{...transparent,emissive:west?0xd7edf1:0xf7dfb8,emissiveIntensity:.32});
   surface(canopy,u,3.65,z+dir*.10,span-.009,.22,.46).name='KHH retail · '+key+' shared canopy '+i;
   surface(metal,u,3.795,z+dir*.13,span-.009,.071,.42);
   surface(edgeLight,u,3.532,z-dir*.147,span-.025,.027,.053);
   for(const a of [-.27,.27]){
    const brace=surface(metal,u+a*span,3.945,z+dir*.18,.066,.47,.069);
    brace.rotation.x=dir*.53;
   }
   if(dir>0||west)occluders.push({x:u,w:span,h:4.19,z:z+.10,materials:[canopy,metal,edgeLight]});
  }
  for(const gap of row.gaps){
   if(gap.open)continue;
   const available=gap.maxX-gap.minX;
   if(available<.12)continue;
   const width=Math.min(.62,available-.05);
   const column=richer(0xc2beb2,.36,.36,transparent);
   const skirt=richer(west?0x646e73:0x5c6f79,.46,.34,transparent);
   surface(column,gap.seam,1.50,z+dir*.12,width,3,.28).name='KHH retail · '+key+' dividing pilaster';
   surface(skirt,gap.seam,.20,z+dir*.12,width+.012,.40,.29);
   if(dir>0||west)occluders.push({x:gap.seam,w:width,h:3,z:z+.12,materials:[column,skirt]});
  }
 }
 const facet=own(new T.BufferGeometry());
 facet.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,0,.92,0],3));facet.computeVertexNormals();

 const woodgrain=texture(512,288,(ctx,W,H)=>{
  ctx.fillStyle='#9c7655';ctx.fillRect(0,0,W,H);
  for(let i=0;i<103;i++){ctx.fillStyle=i%3?'#e2c4a023':'#4931263c';ctx.fillRect(i*5.12,0,(i%3+1)*.62,H);}
  for(let x=0;x<W;x+=128){ctx.fillStyle='#76543b';ctx.fillRect(x,0,2,H);}
 });
 const walnut=richer(0xc5a882,.39,.12,{map:woodgrain}),brass=richer(0xa68e62,.29,.54),gL=richer(0xb6cfcb,.26,.13),white=richer(0xe7e9e1,.40,.09);
 for(const s of retailFor(id)){
  const beauty=s.kind==='beauty', coach=s.kind==='coach',profile=finishFor(s.kind);
  const boutique=s.layout.boutique;
  const pilot=s.layout.openSide!==undefined;
  // Open bays identify the store with signage, not a full-height portal.
  const top=pilot?3.39:s.kind==='beauty'?3.30:s.kind==='watch'?2.94:3.08;
  const fz=s.z+(pilot?.25:0), w=s.w, x=s.x;
  const cut=s.dir>0;
  const mutable=(color,r,m)=>richer(color,r,m,cut||west?{transparent:true}:null);
  const facade=mutable(profile.front,.33,.26),reveal=mutable(profile.edge,.38,.32),glow=mutable(profile.light,.36,.0);
  glow.emissive.setHex(profile.light);glow.emissiveIntensity=.47;
  const sign=texture(768,128,(ctx,W,H)=>{
   ctx.fillStyle=profile.sign;ctx.fillRect(0,0,W,H);
   ctx.fillStyle=profile.ink;ctx.font=['beauty','gifts','watch','care','craft','liquor'].includes(s.kind)?'bold 33px sans-serif':'bold 37px serif';
   ctx.textAlign='center';ctx.fillText(beauty?'美妝香氛   BEAUTY & FRAGRANCE':s.kind==='leather'?'TOD’S  /  SHOES & LEATHER':coach?'COACH  /  BAGS & ACCESSORIES':s.kind==='luggage'?'TUMI  /  TRAVEL LUGGAGE':s.kind==='scent'?'JO MALONE  /  FRAGRANCE':s.kind==='fashion'?'FASHION AVENUE':s.title,W/2,76,W-100);
   ctx.fillStyle=beauty?'#effbff':profile.ink;ctx.fillRect(20,109,W-40,3);
  });
  const face=own(new T.MeshBasicMaterial({map:sign,transparent:cut||west}));
  surface(facade,x,top, fz,w+.08,pilot?.34:.55,pilot?.16:.27).name='KHH '+wing+' · '+s.key+' full-height facade';
  const lip=pilot?.175:.28;
  surface(reveal,x,top-lip,fz,w+.14,.050,pilot?.20:.39);
  surface(glow,x,top-lip-.041,fz+.08,w-.15,.028,.067);
  const board=plane(w-.22,pilot?.27:.40,face,x,top+.026,fz+.14);
  if(cut)plane(w-.22,pilot?.27:.40,face,x,top+.026,fz-.14).rotation.y=Math.PI;
  for(const q of [-1,1]){
   if(q===s.layout?.openSide)continue;
   const at=x+q*(w/2-.115);
   surface(facade,at,1.34,fz,pilot?.15:.265,2.67,pilot?.17:.325);
   surface(reveal,at-q*(pilot?.08:.13),1.34,fz,.05,2.67,pilot?.18:.33);
   surface(facade,at,.046,fz,pilot?.18:.29,.09,pilot?.19:.355);
   if(boutique){
    surface(facade,at-q*.17,1.41,fz,.43,2.79,.214);
    surface(glow,at-q*.19,1.42,fz-.124,.28,2.21,.03);
   }
   if(beauty)surface(glow,at,1.35,fz+.174,.134,1.23,.046);
  }
  if(beauty){
   surface(white,x,2.71,fz-s.depth+.32,w-.2,.23,.35);
   for(let i=0;i<7;i++){
    const u=x+(i-3)*w/7;
    surface(gL,u,1.44,fz-s.depth+.19,.076,2.87,.16);
    surface(downlights,u,2.28,fz-s.depth+.34,.40,.05,.098);
   }
   const divider=Math.min(1.18,w*.22);
   surface(reveal,x+divider,1.39,fz-.48,.16,2.38,.17);
   surface(glow,x+divider,1.47,fz-.36,.091,1.46,.034);
  }else{
   // Full-size pillars and an exposed low rear ledge keep the cutaway
   // readable. The oak window display faces the continuous arcade.
   for(let i=1;i<=5;i++)surface(brass,x-w*.46+i*w*.15,.89,fz+s.dir*(s.depth-.39),.031,1.28,.084);
   if(coach){
    for(let j=0;j<20;j++){
     const u=x+(j-9.5)*(w-.37)/20;
     surface(glow,u,top+.389,fz,w*.036,.32,.14);
    }
   }
  }
  const trimBits=[];
  if(s.key==='west-coach'||s.key==='west-tods'){
   // Keep the v45 structural cornice continuous. Individual wayfinding and
   // boutique trim stay within the existing shop's own frame/occluder.
   const coachFrame=s.key==='west-coach';
   const outer=mutable(coachFrame?0x2d2926:0x795438,.46,.22);
   const inner=mutable(coachFrame?0xb49770:0xc09056,.37,.31);
   const warm=mutable(coachFrame?0xffe2b0:0xffcd88,.38,.05);
   warm.emissive.setHex(coachFrame?0xffe2b0:0xffbd73);
   warm.emissiveIntensity=.57;
   trimBits.push(outer,inner,warm);
   const front=fz-.20, span=w-.77;
   for(const q of [-1,1]){
    const u=x+q*span/2;
    surface(outer,u,1.42,front,.295,2.68,.067).name='KHH retail · '+s.key+' framed jamb '+q;
    surface(inner,u-q*.073,1.42,front-.047,.041,2.61,.037);
    if(coachFrame)for(let i=0;i<4;i++)surface(warm,u+q*.022,.66+i*.46,front-.06,.123,.315,.027);
    else surface(warm,u-q*.10,1.58,front-.062,.044,1.87,.018);
   }
   surface(outer,x,2.74,front,span+.18,.19,.082);
   surface(inner,x,2.652,front-.045,span+.06,.045,.032);
   // Show the same distinct trim from the arcade-facing isometric camera.
   surface(outer,x,3.08,fz+.151,w-.06,.46,.075).name='KHH retail · '+s.key+' dual-aspect fascia';
   plane(w-.24,.33,face,x,3.10,fz+.199);
   surface(inner,x,2.861,fz+.198,w-.12,.046,.036);
   for(const q of [-1,1]){
    const u=x+q*span/2;
    surface(outer,u,1.42,fz+.190,.205,2.58,.058);
    if(coachFrame)for(let i=0;i<4;i++)surface(warm,u,.71+i*.45,fz+.224,.088,.28,.025);
    else surface(warm,u,1.56,fz+.227,.044,1.70,.025);
   }
   for(let i=0;i<(coachFrame?5:3);i++){
    const n=coachFrame?5:3,u=x+(i-(n-1)/2)*span/n;
    surface(warm,u,2.61,front+.057,coachFrame?.26:.44,.047,.19);
   }
  }
  if(s.kind==='scent'){
   // Geometric canopy on the east-side Jo Malone storefront, with
   // pearl/ochre facets and three arched ivory backlit display niches.
   const pale=mutable(0xdfd3ac,.46,.13),gold=mutable(0xaa8d52,.4,.23);
   trimBits.push(pale,gold);
   surface(pale,x,3.08,fz+.165,w-.09,.43,.093).name='KHH retail · east-jomalone ivory facade';
   plane(w-.25,.36,face,x,3.08,fz+.219);
   surface(gold,x,2.866,fz+.218,w-.12,.048,.048);
   surface(glow,x,2.84,fz+.161,w-.24,.024,.108);
   for(let j=0;j<14;j++){
    const p=new T.Mesh(facet,[glow,pale,gold][j%3]);p.scale.set((w-.36)/13,.29,1);
    p.position.set(x+(j-6.5)*(w-.38)/14,top+.15+(j%2)*.03,fz+.17);
    p.rotation.z=j%2?Math.PI:0;g.add(p);
   }
   for(let j=-1;j<=1;j++){
    const u=x+j*w*.275,bz=fz+s.dir*(s.depth-.68);
    const rad=w*.106;
    for(let k=0;k<9;k++){
     const a=k*Math.PI/9,b=(k+1)*Math.PI/9;
     const dx=(Math.cos(b)-Math.cos(a))*rad,dy=(Math.sin(b)-Math.sin(a))*rad*.58;
     const seg=surface(reveal,u+(Math.cos(a)+Math.cos(b))*.5*rad,1.59+(Math.sin(a)+Math.sin(b))*.29*rad,bz,Math.hypot(dx,dy)+.024,.039,.057);
     seg.rotation.z=Math.atan2(dy,dx);
    }
    c(0xeee4d0,u,1.29,bz,w*.211,.041,.068,true);
    c(0xe8ddc1,u-rad,1.41,bz,.047,.36,.095);
    c(0xe8ddc1,u+rad,1.41,bz,.047,.36,.095);
   }
  }
  if(s.kind==='gifts'||s.kind==='craft'){
   for(let j=0;j<12;j++)surface(reveal,x+(j-5.5)*(w-.35)/12,top+.33,fz,.063,.152,.27);
   if(s.kind==='gifts')surface(glow,x,top-.37,fz+.15,w-.54,.021,.056);
  }
  if(s.kind==='care'){
   const u=x-w*.36;
   surface(glow,u,top+.29,fz,.13,.36,.169);
   surface(glow,u,top+.29,fz,.37,.12,.17);
  }
  if(s.kind==='watch'){
   // Brass-lined oval ceiling ring above the glass watch island.
   const cap=d(0xd8c7a6,x-w*.12,2.39,fz+s.dir*1.05,1.94,.046,.80);cap.material=reveal;
   const halo=d(0xf2e6cc,x-w*.12,2.35,fz+s.dir*1.05,1.80,.041,.69);halo.material=glow;
  }
  if(cut){
   const rearZ=s.z+s.depth-.19;
   const rear=own(new T.MeshBasicMaterial({color:0xbead98,transparent:true,opacity:.26,depthWrite:false}));
   surface(rear,x,1.50,rearZ,w-.08,1.19,.04).name='KHH '+wing+' · '+s.key+' rear cutaway';
   occluders.push({x,w,h:2.16,z:rearZ,max:.26,materials:[rear]});
  }
  if(cut||west)occluders.push({x,w,h:top+.28,z:fz,materials:[facade,reveal,glow,face,...trimBits]});
  board.name='KHH '+wing+' · readable sign '+s.key;
 }
 const alphaFor=(m,alpha)=>{
  m.opacity=alpha;m.depthWrite=alpha>.985;
 };
 return {view(player,eye,dt,reduced){
  ceiling.view(player,eye,dt,reduced);
  for(const cut of occluders){
   const goal=facadeInSightline(player,eye,cut)?.08:(cut.max??1);
   const a=cut.materials[0].opacity, v=reduced||dt===0?goal:a+(goal-a)*Math.min(1,dt*13);
   for(const m of cut.materials)alphaFor(m,Math.abs(v-goal)<.012?goal:v);
  }
 }};
}
