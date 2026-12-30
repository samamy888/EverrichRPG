import {markSeat} from './engine/seat-interaction.js';
import {dPierLayout,dPierAdditions} from './airports/taoyuan-d-pier.js';
// Scene-by-scene public-facing art pass. All layouts below are game layouts.
import {curb} from './curb-layout.js';
import {aStudy} from './a-layout.js';

// Metadata covers custom rooms too; their 3D art is built by room.decorate.
export const finishLabels=Object.freeze({
 'tpe-departure-checkpoint':'二航安檢大廳與遊戲查驗','tpe-t1-departure-control':'一航安檢大廳與木色指標',
 plaza:'玻璃雨棚與藍色出境門廊',t2hall:'高挑桁架與出境資訊牆',
 atrium:'瀑布牆、圓燈與挑高零售',atriumDeck:'玻璃欄板與中庭環廊',
 terminal:'弧形免稅店面與展示島',gateWalk:'木色弧廊、影像角與亮面地坪',
 dPier:'精品長廊、落地窗與可搭乘的電動步道','tpe-mrt-a12':'A12 第一航廈月台與往 A13 標示','tpe-mrt-a13':'A13 第二航廈月台與往 A12 標示',
 t1hall:'暖色屋架與出境大廳',t1a:'藍燈廊道與下層候機室',
 t1gates:'低天花、斜窗架與電動步道',garden:'空中花園與木質休息角',
 'tpe-public-dining-4f':'非管制餐飲與候座區','tpe-observation-north-5f':'北側露台與海岸遠景',observation:'露天欄杆與遠端機坪',north:'大窗、冷白高棚與北廊指標',
 'tpe-t1-public-b1':'一航地下公共服務與候座',
 'tpe-t1-public-b2':'一航地下機捷連通與框構',
 'tpe-t1-public-4f':'一航上層公共休息走廊',
 'tpe-t1-curb':'一航路緣、入口與計程車',
 'tpe-t1-arrival':'一航入境走廊及查驗服務',
 'tpe-t1-baggage':'一航分組行李轉盤',
 'tpe-t1-meet':'一航接機資訊及等候座椅',
 'tpe-t2-public-b1':'二航地下通道與候座',
 'tpe-t2-public-b2':'二航地下餐飲與連通指標',
 'tpe-arrival-2f':'二航入境窗口與走廊',
 'tpe-baggage-1f':'二航行李轉盤與提領區',
 'tpe-meet-1f':'二航接機服務及玻璃門',
 forest:'紫霧、孢子與樹影'
});
export const dBelt=Object.freeze({minX:-7.65,maxX:7.65,minZ:1.92,maxZ:3.51,dir:1,speed:1.82});
export const dFurniture=Object.freeze([
 ...[dBelt.minZ,dBelt.maxZ].map(z=>Object.freeze({minX:-6.48,maxX:6.48,minZ:z-.10,maxZ:z+.10})),
 Object.freeze({minX:-7.90,maxX:10.18,minZ:-5.35,maxZ:-3.55}),
 ...dPierAdditions
]);
export const dRideAt=({x,z})=>x>=dBelt.minX&&x<dBelt.maxX&&z>dBelt.minZ+.035&&z<dBelt.maxZ-.035;
export const advanceDBelt=(p,dt)=>dRideAt(p)?Math.min(dBelt.maxX,p.x+dBelt.speed*dt):p.x;
export const dArtBlocked=(x,z)=>dFurniture.some(b=>x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ);

export function finishAirportScene({id,T,g,box,disc,sphere,sign}){
 if(!Object.hasOwn(finishLabels,id))return null;
 const owned=new Set(),own=v=>(owned.add(v),v);
 g.name='FINISH · '+id;
 const c=(color,x,y,z,sx,sy,sz,glow=false)=>box(g,color,x,y,z,sx,sy,sz,glow);
 const ring=(color,x,y,z,sx,sy,sz,glow=false)=>disc(g,color,x,y,z,sx,sy,sz,glow);
 const plane=(w,h,material,x,y,z)=>{
  const m=new T.Mesh(own(new T.PlaneGeometry(w,h)),material);
  m.position.set(x,y,z);g.add(m);return m;
 };
 const flat=(color,options={})=>own(new T.MeshBasicMaterial({color,...options}));
 const std=(color,options={})=>own(new T.MeshStandardMaterial({color,roughness:.57,...options}));
 const thinSign=(label,x,y,z,w,color='#1c4163',s=.60)=>{
  c(0x485965,x,y,z-.038,w+.07,w*.25*s+.066,.09);
  const n=sign(g,label,x,y,z+.012,w,color);n.scale.y=s;return n;
 };
 const floor=(w,d,material,x,y,z)=>{
  const m=plane(w,d,material,x,y,z);m.rotation.x=-Math.PI/2;return m;
 };
 const texture=(w,h,draw)=>{
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;
  draw(cv.getContext('2d'),w,h);
  const t=own(new T.CanvasTexture(cv));t.colorSpace=T.SRGBColorSpace;return t;
 };
 const shelf=(x,z,w,front=0xc5ae93)=>{
  c(front,x,.78,z,w,1.56,.16);
  for(let i=0;i<3;i++){
   const y=.42+i*.46;
   c(0x9a7d62,x,y,z+.15,w-.12,.06,.28);
   c(0xffdfaa,x,y+.044,z+.273,w-.18,.024,.043,true);
   for(let j=0;j<4;j++)c([0xb2aa87,0xd5c1a2,0x85988e,0xdbbea5][j],x+(j-1.5)*w*.21,y+.16,z+.148,.14+(i%2)*.08,.18,.14);
  }
 };
 const rail=(color,x,y,z,w)=>c(color,x,y,z,w,.041,.049);
 let animate=()=>{};
 switch(id){
 case 'plaza':
  // Keep the central door readable from player height. Signs hang by the glass
  // rather than introducing obstacles on the pedestrian lane.
  thinSign('接送區  PICK-UP / DROP-OFF',-6.25,3.29,curb.facadeZ+.60,5.31,'#23485c');
  thinSign('出境  DEPARTURES',7.08,3.25,curb.facadeZ+.60,4.0,'#264b69');
  for(const x of [-8,-4,4.1,8.4])c(0xe2ece6,x,4.49,curb.facadeZ+1.69,1.28,.045,.11,true);
  for(let i=0;i<8;i++)c(0xe7d5a4,-8.92+i*2.43,.026,2.45,1.44,.014,.048);
  break;
 case 't2hall':
  for(let i=0;i<5;i++){
   const x=-8.48+i*4.24;
   const a=c(0x8299a5,x-.88,4.67,-4.02,2.42,.089,.11);
   const b=c(0x8299a5,x+.88,4.67,-4.02,2.42,.089,.11);
   a.rotation.z=.49;b.rotation.z=-.49;
   c(0xd5e7ec,x,4.19,-3.94,3.63,.054,.112,true);
  }
  thinSign('第二航廈  出境報到',0,3.18,-3.62,4.53,'#1d4267');
  thinSign('出境資訊  DEPARTURES',5.81,2.74,-4.16,4.19);
  thinSign('報到櫃台  CHECK-IN',-6.17,2.74,-4.18,4.59);
  break;
 case 'atrium':
  // Warm highlights live under the deck; do not interfere with paired escalators.
  for(const x of [2.35,5.15,7.95])for(const z of [-4.71,-4.19])
   c(0xffe1b7,x,2.746,z,2.20,.034,.075,true);
  break;
 case 'atriumDeck':
  rail(0xc1d5dd,4.21,3.755,-2.61,11.9);
  for(const x of [.54,3.86,7.18])c(0xabc3c7,x,3.41,-2.603,1.52,.032,.026);
  thinSign('4F 中庭上層  ATRIUM',2.68,4.12,-5.34,3.35,'#294e64');
  break;
 case 'terminal':
  for(const x of [-5.9,-4,-2.1])c(0xf3d5a2,x,.759,-3.302,1.04,.032,.029,true);
  for(const x of [3.01,6.39])c(0xd9b289,x,2.57,-4.92,.023,.51,.066);
  break;
 case 'gateWalk':
  // Existing C8 alcove and window seats stay in place. The far side
  // brightens into terrazzo before the D-side threshold.
  c(0x9bacad,9.0,.020,.235,8.36,.020,.10);
  for(const x of [8.60,11.11])c(0xe0d7c3,x,.031,1.04,1.15,.014,.043);
  thinSign('C 區候機  ·  中央中庭',9.55,2.82,-2.19,3.74);
  for(const x of [3.95,7.2,10.45])c(0xe6eded,x,3.39,-3.52,1.69,.040,.084,true);
  break;
 case 'dPier':{
  // The D5 public passenger-view sample has flat strip lights and an
  // open boutique opposite a red service island, unlike C5's timber arch.
  const {bounds,bypass,seatZ,seats,d5Z,d5Plinths}=dPierLayout;
  c(0xc8c8c1,0,.004,(bypass.minZ+bypass.maxZ)*.5,20.31,.014,bypass.maxZ-bypass.minZ).name='TPE D · clear bypass';
  for(const z of [bypass.minZ,bypass.maxZ])c(0x9baaa6,0,.018,z,20.27,.013,.043);
  floor(4.65,2.12,std(0x8e8274,{roughness:.92}),-5.25,.021,d5Z+.13);
  for(const x of d5Plinths){
   c(0xa4444b,x,.38,d5Z,1.69,.72,.63).name='TPE D5 · service plinth';
   c(0xf3ede0,x,.762,d5Z,1.83,.10,.76);
  }
  for(const z of [5.90,7.60])for(const x of [-7.1,-5.27,-3.44])
   c(0xf6ead7,x,3.84,z,1.36,.041,.095,true).name='TPE D5 · segmented light';
  for(const x of seats)for(const dx of [-1.03,-.343,.343,1.03]){
   markSeat(c(0x4e6266,x+dx,.40,seatZ,.65,.20,.62),Math.PI).name='TPE D · seats';
   c(0x56666a,x+dx,.69,seatZ+.28,.65,.44,.13);
   c(0x8b9690,x+dx,.181,seatZ,.385,.35,.33);
  }
  const railZ=bounds.maxZ+.05;
  // Open a genuine mid-wing connector in the inner rail.
  for(const [a,b] of [[-10.35,-.75],[2.35,10.35]]){
   c(0x596b70,(a+b)/2,.84,railZ,b-a,.075,.084);
   c(0x939f9b,(a+b)/2,.09,railZ,b-a,.18,.095);
  }
  for(let x=-10.1;x<=10.11;x+=2.02)if(Math.abs(x-.8)>1.60)c(0xa2afab,x,.52,railZ,.091,1.04,.096);
  // Mixed metal/glass movator, with a full parallel walking aisle.
  // No timing or exact dimensions are taken from the photo.
  const {minX,maxX,minZ,maxZ,speed}=dBelt,L=maxX-minX,z=(minZ+maxZ)*.5,w=maxZ-minZ;
  c(0x3e4c54,0,.036,z,L,.080,w+.165).name='D PIER · motorized walkway';
  const map=texture(200,82,(a,W,H)=>{
   a.fillStyle='#66818e';a.fillRect(0,0,W,H);
   for(let k=0;k<20;k++){a.fillStyle=k%5?'#475965':'#87969d';a.fillRect(k*10,0,2,H);}
   for(let i=0;i<2;i++){
    const x=53+i*104;
    a.strokeStyle='#e2e3ce';a.lineWidth=3;a.beginPath();a.moveTo(x-6,24);a.lineTo(x+8,41);a.lineTo(x-6,58);a.stroke();
   }
  });
  map.wrapS=T.RepeatWrapping;map.repeat.x=L/3.3;
  floor(L,w, std(0xffffff,{map,roughness:.67}),0,.079,z);
  for(const rz of [minZ,maxZ]){
   c(0x879aa3,0,.096,rz,13.01,.12,.13);
   c(0x647e8d,0,.709,rz,13.02,.081,.13);
   // A narrow single plane per side, instead of dozens of glass draw calls.
   const guard=plane(12.95,.47,flat(0xa9cbd6,{side:T.DoubleSide,transparent:true,opacity:.36,depthWrite:false}),0,.383,rz);
   guard.name='D PIER · bridge rail';
   for(let i=0;i<8;i++)c(0x91a5ae,-6.36+i*1.81,.40,rz,.044,.59,.052);
  }
  for(const x of [minX,maxX])c(0xcbb482,x,.050,z,.30,.075,w+.19);
  for(const x of [-5.62,0,5.62]){
   c(0x353d42,x,1.51,-4.43,4.90,3.01,.20);
   shelf(x,-4.19,4.37);
   c(0xf1ede5,x,2.94,-4.06,4.80,.35,.60).name='D5 · open boutique header';
   c(0xfff2d4,x,2.74,-3.88,4.59,.055,.075,true);
   c(0xe4c084,x,2.55,-3.95,4.85,.52,.27);
   for(let i=0;i<12;i++)c(0x583e29,x-2.20+i*.40,2.54,-3.80,.037,.42,.039);
   c(0xffe1ab,x,2.266,-3.84,4.61,.047,.062,true);
  }
  thinSign('精選免稅  SELECT',-5.62,2.67,-3.779,2.75,'#4a3828');
  thinSign('旅人選物  TRAVEL',0,2.67,-3.779,2.69,'#4a3828');
  thinSign('伴手禮  GIFTS',5.62,2.67,-3.779,2.48,'#4a3828');
  thinSign('往北廊廳  NORTH',4.15,3.39,-1.97,3.44);
  c(0x24446c,6.81,.019,.272,3.21,.020,.73);
  for(let i=0;i<3;i++){
   const x=6.09+i*.52;
   for(const z0 of [-.15,.15]){
    const chevron=c(0xeeeadd,x,.033,.272+z0,.34,.026,.044);
    chevron.rotation.y=z0<0?.75:-.75;
   }
  }
  // Separate, brighter threshold at the D-to-north connection.
  for(const xx of [7.44,8.44,9.44]){
   c(0xb3c3cb,xx,.034,.25,.095,.015,1.97);
   c(0xf4faf9,xx,3.50,-.47,.20,.053,1.36,true);
  }
  thinSign('前往北廊廳  D11–D18',9.25,2.92,-1.25,2.70,'#24446c');
  animate=t=>{map.offset.x=-(t*speed/3.3)%1;};
  break;}
 case 't1hall':
  for(const x of [-8.73,-5.8,-2.9,0,2.9,5.8,8.73]){
   const blade=c(0xb3a186,x,4.59,-4.11,.10,.24,2.06);blade.rotation.z=(x>0?-1:1)*.08;
   c(0xf8ecce,x,4.436,-4.08,.055,.040,1.91,true);
  }
  thinSign('第一航廈  出境大廳',0,3.10,-3.79,4.69,'#324756');
  thinSign('A 區、B 區  DEPARTURES',-6.07,2.76,-3.87,4.80,'#2b475b');
  break;
 case 't1a':
  thinSign('下層候機室  A1–A3',aStudy.stairX,2.03,aStudy.stairZ-.29,3.48,'#1e425e');
  for(const x of [-15.5,-9.85,-4.2,1.45,7.1,12.75,18.4])c(0xb3c7eb,x,2.91,-3.76,2.15,.023,.103,true);
  break;
 case 't1gates':
  for(const x of [-9.5,-6.35,-3.17,0,3.17,6.35,9.50])c(0x88b8f2,x,2.98,-2.8,2.79,.042,.127,true);
  thinSign('電動步道 · B 區方向',-7.20,2.36,-1.51,4.07);
  break;
 case 'garden':
  for(const x of [-4.5,4.5])for(const z of [-3.50,2.10,3.60]){
   c(0x77664e,x,.51,z,1.39,.062,1.07);
   for(let i=0;i<3;i++)sphere(g,[0x536b4a,0xa6b06f,0x779065][i],x+(i-1)*.24,1.16+i*.08,z+.08,.40,.73,.36);
  }
  c(0xad8f63,0,.025,-3.43,9.2,.035,.42);
  for(let i=0;i<12;i++)c(0x837753,-4.02+i*.73,.048,-3.43,.021,.019,.41);
  break;
 case 'observation':
  c(0x728d9c,0,1.08,-5.468,20.7,.072,.062);
  for(const x of [-5.4,3.7])c(0xe2e9e0,x,.58,-5.004,1.19,.106,.12);
  thinSign('南側戶外觀景台',2.76,1.21,-5.34,3.15,'#2d627a');
  break;
 case 'north':
  // Only supplement the existing measured-length model's visual entry.
  // Buried positions, service gates and other non-traveler spaces aren't modeled.
  for(const x of [-354,-348,-342,-336])c(0xd9e4df,x,.019,.251,2.65,.016,.34);
  for(const [x,w] of [[-350,5.5],[-332,6.8]])thinSign('北廊廳  NORTH',x,3.36,-7.69,w,'#34516b');
  break;
 case 'forest':{
  const lights=[];
  for(const [x,z,base] of [[-7.8,-2.12,.43],[-6.7,-3.87,.31],[7.1,-2.35,.51],[7.77,1.93,.28],[1.55,-4.46,.38]]){
   ring(0x715c85,x,.13,z,.32,.25,.30);
   ring(0xd58cbd,x,base,z,.65,.17,.64,true);
   const layer=ring(0x90c5c4,x+.17,base+.28,z+.11,.14,.11,.13,true);lights.push([layer,base+.28,x]);
  }
  animate=t=>{for(const [light,base,x] of lights)light.position.y=base+.12*Math.sin(t*.74+x);};
  break;}
 }
 return {animate,dispose(){
  g.traverse(o=>{if(o.material?.map&&!owned.has(o.material)){o.material.map.dispose();o.material.dispose();o.geometry.dispose();}});
  for(const resource of owned)resource.dispose();
 }};
}
