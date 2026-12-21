import {markSeat} from '../engine/seat-interaction.js';
import {khh2fShop,khh2fShopBlocks,dressKhh2fShop} from './kaohsiung-2f-shop.js';
import {khh2fMuralBand as muralBand,paintKhhHarbourMural} from './kaohsiung-harbour-mural.js';
// Original game interpretation, not a measured real arrivals plan.
export const khh2fStairs=Object.freeze({top:-28,bottom:-33.2,landing:-34.18,exit:-37.45,width:2.9,drop:2.62,steps:16});
export const khh2fBounds=Object.freeze({minX:-4.25,maxX:khh2fShop.maxX,minZ:-37.66,maxZ:7});
export function khh2fWalkingHeight(z){
 const {top,bottom,drop}=khh2fStairs;
 return -drop*Math.max(0,Math.min(1,(top-z)/(top-bottom)));
}
export const arrivalStairCut=Object.freeze({hold:.40,ease:1.08,swap:.10,finish:.30});
export const arrivalStairWeight=remaining=>{
 const u=Math.max(0,Math.min(1,remaining/arrivalStairCut.ease));
 return u*u*(3-2*u);
};
export const khh2fSpawn=Object.freeze({x:0,z:5.25,yaw:Math.PI});
const props=Object.freeze([
 {kind:'planter',x:-3.77,z:1.3,w:.51,d:.52},
 {kind:'bench',x:3.75,z:-4.6,w:.65,d:2.02},
 {kind:'trolley',x:-3.68,z:-10.8,w:.58,d:.83},
 {kind:'planter',x:3.77,z:-15.2,w:.51,d:.52},
 {kind:'bench',x:-3.75,z:-22.2,w:.65,d:2.02},
 {kind:'planter',x:3.77,z:-24.4,w:.51,d:.52},
]);
export const khh2fBlocks=Object.freeze(props.map(({x,z,w,d})=>Object.freeze({
 minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2
})).concat([
 ...khh2fShopBlocks,
 {minX:4.25,maxX:7.62,minZ:-38,maxZ:khh2fShop.minZ+.16},
 {minX:4.25,maxX:7.62,minZ:khh2fShop.maxZ-.16,maxZ:7.10},
 {minX:-4.4,maxX:-1.30,minZ:-34.19,maxZ:-27.94},
 {minX:1.30,maxX:4.4,minZ:-34.19,maxZ:-27.94},
].map(Object.freeze)));
export function dressKhh2fCorridor({T,g,box,sphere,own,texture,sign}){
 const group=(name,parent=g)=>{const p=new T.Group();p.name=name;parent.add(p);return p;};
 const roof=group('2F · low white ceiling'), sideNeg=group('2F · west scenic wall'), sidePos=group('2F · east scenic wall');
 const endNeg=group('2F · far wall'),endPos=group('2F · near wall'),base=group('2F · satin stone'),loose=group('2F · corridor furnishings');
 const add=(p,name,c,x,y,z,w,h,d,glow=false)=>{const m=box(p,c,x,y,z,w,h,d,glow);m.name=name;return m;};
 const z0=-10.5;
 add(base,'stone foundation',0xbabdb7,0,-.145,z0,8.65,.28,35.18);
 const floor=add(base,'pale grey satin stone',0xdbddd7,0,-.019,z0,8.68,.038,35.18);floor.material=own(floor.material.clone());floor.material.roughness=.38;
 for(let z=-27;z<7;z+=2){
  add(base,'fine transverse grout',0xc7ccc5,0,.002,z,8.48,.004,.013);
  for(const x of [-2.94,2.94])add(base,'stone perimeter line',0xc5cbc3,x,.002,z,.031,.004,2.01);
 }
 for(const x of [-2.32,0,2.32])add(base,'long satin highlight',0xe5e7df,x,.002,z0,.060,.004,34.9);
 add(roof,'broad low white deck',0xf5f5ee,0,2.91,z0,8.7,.13,35.22);
 for(let z=-26;z<7;z+=2.62){
  if(z<muralBand.minZ||z>muralBand.maxZ)for(const x of [-2.47,0,2.47]){
   add(roof,'recessed grid panel border',0xd4d7d4,x,2.834,z,1.71,.034,1.20);
   add(roof,'diffuse rectangular ceiling light',0xfffff3,x,2.807,z,1.58,.032,1.09,true);
   for(const dx of [-.39,0,.39])add(roof,'ceiling grid divider',0xd3dad9,x+dx,2.784,z,.018,.014,1.08);
   add(roof,'ceiling grid divider',0xd3dad9,x,2.784,z,1.58,.014,.018);
  }
  if(Math.round(z)%3===0)for(const x of [-3.7,3.7])add(roof,'inset spot',0xfff4d6,x,2.830,z+.9,.105,.024,.105,true);
  for(const x of [-.32,.32])add(base,'soft floor light wash',0xe1e4dc,x,.004,z,.61,.005,.59);
 }
 const ribZ=(muralBand.minZ+muralBand.maxZ)/2,ribD=muralBand.maxZ-muralBand.minZ;
 for(let x=-4.1;x<=4.12;x+=.245)add(roof,'low ceiling slat',0xd5d8d1,x,2.801,ribZ,.091,.049,ribD-.04);
 for(const x of [-2.19,2.19])add(roof,'continuous strip over harbour mural',0xfffbeb,x,2.765,ribZ,.096,.026,ribD-.31,true);
 const paintMaps=[0,1,2].map(i=>texture(256,128,(c,w,h)=>{
  c.fillStyle=['#ccedf2','#dce9d5','#f5e5c4'][i];c.fillRect(0,0,w,h);
  c.fillStyle='#f9f2da';c.beginPath();c.ellipse(w*(.23+.1*i),h*.38,13,13,0,0,2*Math.PI);c.fill();
  for(const [j,col] of ([
    ['#a7c9c9','#739caa','#527a8f'],['#bacfb0','#829f82','#5b826f'],['#c9c7a4','#96a697','#658e95']
  ][i]).entries()){
   c.fillStyle=col;c.beginPath();c.moveTo(0,h);
   for(let k=0;k<=10;k++)c.lineTo(k*w/10,h*(.48+j*.11)+Math.sin(k*1.66+j+i)*(.12-j*.019)*h);
   c.lineTo(w,h);c.closePath();c.fill();
  }
  c.fillStyle='#bcdce0';c.fillRect(0,h*.83,w,h*.17);
  for(let j=0;j<4;j++){c.fillStyle=j%2?'#d8edea':'#9dc2c7';c.fillRect((j*39+31+i*13)%w,h*(.87+.027*j),32,1.2);}
 }));
 const artMats=paintMaps.map(map=>own(new T.MeshBasicMaterial({map,side:T.DoubleSide})));
 const rim=[0x6faddf,0x83bd9b,0xe6bd73];
 const glass=own(new T.MeshBasicMaterial({color:0x9ed8eb,transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide}));
 const structural=(side,i)=>i%2===(side>0?0:1)&&!(side===muralBand.side&&i>=muralBand.firstBay&&i<=muralBand.lastBay);
 const bayDepth=2.90;
 const bayZ=i=>-26.4+i*3.15;
 for(const side of [-1,1]){
  const wall=side<0?sideNeg:sidePos;
  const runs=side<0?[[-28.09,7.09]]:[[-28.09,khh2fShop.minZ],[khh2fShop.maxZ,7.09]];
  for(const [a,b] of runs){
   // Street View has real glazed bays, not dark panels backed by solid walls.
   let cursor=a;
   const fill=(from,to)=>{
    if(to-from>.002)add(wall,'matte white wall shell',0xebece3,side*4.40,1.42,(from+to)/2,.17,2.86,to-from);
   };
   for(let i=0;i<11;i++){
    const z=bayZ(i),lo=z-bayDepth/2,hi=z+bayDepth/2;
    if(!structural(side,i)||lo<a+.01||hi>b-.01)continue;
    fill(cursor,lo);cursor=hi;
    add(wall,'glazed bay sill',0xe1e8e7,side*4.38,.225,z,.23,.45,bayDepth);
    add(wall,'glazed bay lintel',0xdde7e9,side*4.38,2.67,z,.23,.40,bayDepth);
    const pane=new T.Mesh(own(new T.PlaneGeometry(bayDepth,2.02)),glass);
    pane.name='2F · translucent window';pane.position.set(side*4.40,1.46,z);pane.rotation.y=Math.PI/2;wall.add(pane);
    for(const dz of [-1.43,0,1.43])add(wall,'pale window mullion',0xbad1da,side*4.30,1.46,z+dz,.085,2.08,.055);
    for(const y of [.45,1.14,1.80,2.46])add(wall,'pale glass crossbar',0xc7dbe0,side*4.29,y,z,.105,.049,bayDepth);
    const diagonal=add(wall,'blue exterior brace',0x6197ac,side*4.62,1.37,z,.17,3.25,.16);
    diagonal.rotation.x=(i%4<2?1:-1)*.67;
   }
   fill(cursor,b);
   add(wall,'pale skirting',0xc9cfcc,side*4.29,.09,(a+b)/2,.04,.18,b-a);
  }
  if(side===muralBand.side){
   const z=(muralBand.minZ+muralBand.maxZ)/2,d=muralBand.maxZ-muralBand.minZ;
   const painting=new T.Mesh(own(new T.PlaneGeometry(d,2.27)),own(new T.MeshBasicMaterial({map:texture(2048,416,paintKhhHarbourMural),side:T.DoubleSide})));
   painting.name='2F · continuous original Kaohsiung harbour panorama';painting.position.set(-4.206,1.41,z);painting.rotation.y=Math.PI/2;wall.add(painting);
   add(wall,'recessed continuous cyan wall wash',0x8fccd6,-4.216,2.572,z,.024,.029,d,true);
   add(wall,'panorama bottom reveal',0x306c87,-4.217,.238,z,.033,.091,d);
   for(const edge of [muralBand.minZ,muralBand.maxZ])add(wall,'panorama end reveal',0x467d91,-4.214,1.40,edge,.034,2.34,.056);
   add(base,'soft cyan near-wall floor reflection',0xd4e5e1,-3.8,.006,z,.61,.003,d);
  }
  for(let i=0;i<11;i++){
   const z=-26.4+i*3.15;
   if(side>0&&z+1.49>khh2fShop.minZ&&z-1.60<khh2fShop.maxZ)continue;
   if(side===muralBand.side&&i>=muralBand.firstBay&&i<=muralBand.lastBay)continue;
   add(wall,'white bay divisions',0xf0f0e9,side*4.24,1.43,z-1.51,.18,2.84,.16);
   if(!structural(side,i)){
    const n=(Math.floor(i/2)+(side>0?1:0))%3;
    add(wall,'colour lightbox edge',rim[n],side*4.24,1.55,z,.075,1.48,2.88,true);
    add(wall,'lightbox white mount',0xf5f1e5,side*4.19,1.55,z,.064,1.39,2.76);
    const art=new T.Mesh(own(new T.PlaneGeometry(2.60,1.23)),artMats[n]);
    art.position.set(side*4.152,1.55,z);art.rotation.y=-side*Math.PI/2;art.name='2F · original landscape lightbox';wall.add(art);
   }
  }
 }
 for(const [wall,z] of [[endPos,7.11]]){
  add(wall,'neutral corridor end',0xe3e7e3,0,1.42,z,8.79,2.85,.18);
  for(const x of [-2.55,2.55])add(wall,'end-wall vertical recess',0xced7d5,x,1.42,z,.12,2.82,.21);
 }
 const shopArt=dressKhh2fShop({T,g,box,sign});
 const stair=group('2F · arrivals stairs to 1F');
 const {top,bottom,landing,exit,width,drop,steps}=khh2fStairs,run=top-bottom,tread=run/steps,trim=width/2+.05;
 const stone=0xa6a9a6,metal=0x68787c;
 // A game-scale stair landing. Its dimensions do not reproduce the actual facility.
 add(base,'red stair approach mat',0xa24952,0,.012,top+.66,width+.28,.021,1.15);
 add(stair,'1F limestone stair foot',0xd9d9d2,0,-drop-.09,(bottom+landing)/2,width,.18,bottom-landing+.015);
 // This playable landing opens visually into an invented 1F volume. The
 // room beyond the threshold is preview geometry only, not extra walk bounds.
 const entry=group('arrival landing · 1F approach');
 const end=exit-10.0, approachMid=(landing+end)/2, approachDepth=landing-end;
 const head=group('arrival landing · removable lower ceiling',entry);
 const farHead=group('arrival landing · distant ceiling beyond the opening',entry);
 const ceilingSplit=exit-3.0;
 const lowerFloor=add(entry,'1F continuous warm limestone',0xe8e4d8,0,-drop-.078,approachMid,23.2,.156,approachDepth+.025);
 lowerFloor.material=own(lowerFloor.material.clone());lowerFloor.material.roughness=.43;
 for(let x=-10.5;x<=10.5;x+=1.5)add(entry,'1F perspective tile joint',0xcfcfc4,x,-drop+.004,approachMid,.012,.007,approachDepth);
 for(let z=landing-.5;z>end;z-=1.49)add(entry,'1F perspective tile joint',0xcfcfc4,0,-drop+.004,z,23.05,.007,.012);
 for(const side of [-1,1]){
  add(entry,'warm threshold inlay',0x9a5861,side*2.32,-drop+.008,exit-2.2,.085,.011,6.5);
  for(const z of [exit+.08,exit-3.4,exit-6.75]){
   const x=side*(z>exit?3.32:7.55);
   add(entry,'pale lower-hall column',0xd2dad5,x,1.85-drop,z,.43,3.7,.43);
   add(entry,'lower-hall column plinth',0x829091,x,.10-drop,z,.55,.20,.55);
  }
  add(entry,'sunlit lower wall',0xdbe6de,side*11.47,1.86-drop,approachMid,.17,3.70,approachDepth);
 }
 add(entry,'rear painted lower-hall surface',0xdbe5df,0,1.83-drop,end,23.2,3.67,.18);
 add(head,'ceiling panel at the landing',0xf0f0e8,0,3.94-drop,(landing+ceilingSplit)/2,23.20,.18,landing-ceilingSplit);
 add(farHead,'distant ceiling panel',0xf0f0e8,0,3.94-drop,(ceilingSplit+end)/2,23.20,.18,ceilingSplit-end);
 for(let x=-9.6;x<10;x+=2.75)for(let z=landing-.6;z>end+.5;z-=1.75){
  const panel=z<ceilingSplit?farHead:head;
  add(panel,'square lower-hall ceiling grid',0xdaddd7,x,3.835-drop,z,2.70,.046,1.70);
  add(panel,'square lower-hall light',0xffffed,x,3.79-drop,z,.64,.037,.62,true);
  if(Math.abs(x)<6)add(entry,'lower floor reflected glow',0xede9de,x,-drop+.008,z,.55,.008,.45);
 }
 sign?.(entry,'1F  行李提領',0,2.50-drop,exit-2.2,2.57,'#255665');
 const header=add(endNeg,'arrival stair header',0xdfe5e4,0,2.67,top-.06,8.75,.35,.38);
 header.name='2F · down to arrivals lintel';
 sign?.(stair,'↓ 1F  行李提領',0,2.24,top+.24,2.92,'#18354d');
 sign?.(loose,'入境 Arrivals',0,2.39,-5.1,2.19,'#18354d');
 sign?.(loose,'↓ 1F  行李提領',0,2.39,-19.1,2.52,'#18354d');
 for(let i=0;i<steps;i++){
  const z=top-(i+.5)*tread,h=khh2fWalkingHeight(z);
  add(stair,'down stair tread',i%2?stone:0xb6b9b4,0,h-.12,z,width,.24,tread+.015);
  add(stair,'visible stair nosing',0xe1ceaa,0,h+.009,z-tread*.42,width-.12,.019,.037);
 }
 for(const side of [-1,1]){
  add(endNeg,'outside stair opening flank',0xe4e8e3,side*2.96,1.40,top-.10,2.92,2.84,.22);
  add(stair,'arrival stair side wall',0xd5dbd8,side*(trim+.23),-1.51,(top+landing)/2,.35,2.78,top-landing+.035);
  add(stair,'arrival landing rail',metal,side*trim,-drop+.86,(bottom+landing)/2,.081,.08,bottom-landing+.15);
  for(const q of [0,.25,.5,.75,1]){
   const z=top-q*run;
   add(stair,'stair handrail post',metal,side*trim,khh2fWalkingHeight(z)+.42,z,.069,.84,.069);
  }
  const rail=add(stair,'continuous sloped handrail',metal,side*trim,.86-drop/2,(top+bottom)/2,.091,.082,Math.hypot(run,drop)+.11);
  rail.rotation.x=-Math.atan2(drop,run);
 }
 for(const {kind,x,z,w,d} of props){
  const q=group('2F · '+kind,loose);q.position.set(x,0,z);q.rotation.y=x>0?-Math.PI/2:Math.PI/2;
  const o=(name,c,x,y,z,w,h,d)=>add(q,name,c,x,y,z,w,h,d);
  if(kind==='planter'){
   o('warm stone planter',0xa89f91,0,.20,0,d,.39,w);
   o('plant bed',0x4f5c48,0,.404,0,d*.86,.024,w*.83);
   for(let i=0;i<7;i++){
    const leaf=o('original foliage',i%2?0x68875d:0x456b51,Math.sin(i*1.9)*.135,.53+i%3*.066,Math.cos(i*2)*.12,.116,.29,.16);
    leaf.rotation.z=Math.sin(i)*.56;
   }
  }else if(kind==='bench'){
   for(let i=-1;i<=1;i++){
    const u=i*.65;markSeat(o('individual waiting seat',0x708593,u,.45,.03,.60,.10,.52));
    o('waiting seat back',0x6f8899,u,.68,-.21,.59,.40,.08);
    o('slim foot',0x969e9f,u,.18,0,.09,.35,.41);
   }
  }else{
   o('trolley base',0xa2aaa8,0,.16,.02,d,.06,w*.70);
   o('trolley upright',0x8599a2,-.30,.50,-.18,.05,.67,.052);o('trolley upright',0x8599a2,.30,.50,-.18,.05,.67,.052);
   o('trolley handle',0x526b77,0,.83,-.18,.68,.06,.08);
   for(const u of [-.33,.33])for(const v of [-.17,.17])o('trolley castor',0x53606a,u,.068,v,.10,.13,.10);
  }
 }
 return {view(_player,camera,_dt,_reduced,viewCamera){
  shopArt.view(camera);
  const cutaway=viewCamera?.isOrthographicCamera===true;
  head.visible=!cutaway&&camera.y<3.75-drop;
  farHead.visible=!cutaway&&(camera.z>ceilingSplit||camera.y<3.75-drop);
  roof.visible=!cutaway&&camera.y<2.72&&Math.abs(camera.x)<4.25&&camera.z>-28&&camera.z<7;
  sideNeg.visible=camera.x>-4.29;sidePos.visible=camera.x<4.29;
  endNeg.visible=camera.z>-27.99&&camera.y<4.1;endPos.visible=camera.z<7.08;
 }};
}
