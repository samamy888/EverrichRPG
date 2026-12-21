import {markSeat} from '../engine/seat-interaction.js';
// Original, compressed game geometry. Major corridor topology was checked
// against the traveler-facing International 3F indoor Street View (Oct 2019).
import {mountWingWayfinding} from './kaohsiung-wing-entry-sign.js';
import {wingSpan} from './kaohsiung-wing-layout.js';
export const airsideU='khh-airside-u';
export const uBranchX=41.5;
const uHalf=uBranchX+2.4;
const insideArm=uBranchX-2.35;
export const uBounds=Object.freeze({minX:-uHalf,maxX:uHalf,minZ:-11.8,maxZ:4.5});
// Width is a play-space decision, not a surveyed dimension.
export const uHallBack=-7.1;
export const uVoid=Object.freeze({minX:-insideArm,maxX:insideArm,minZ:-12.2,maxZ:uHallBack});
export const uShops=Object.freeze([
 {key:'central-kitchen',x:-24.5,w:9.2,label:'好饗廚房',accent:0x487368,clerk:-25.85,items:[['牛肉麵','一碗熱湯，在候機前歇一下。'],['咖啡','先喝杯咖啡，再慢慢逛。']],source:'高雄航空站官網列中央長廊西側據點；店面配置為遊戲設計。'},
 {key:'central-gifts',x:24,w:8.6,label:'港都旅途選物',accent:0x845755,clerk:25.25,items:[['港都明信片','帶一張港灣風景回家。'],['旅行禮盒','輕巧的伴手禮。']],source:'原創遊戲店面，不代表現場店名或位置。'},
].map(s=>Object.freeze({...s,title:s.label,story:'中央橫廊的開放式店面，從主走道就看得到櫃檯。'})));
const rect=(x,z,w,d)=>({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
const diningTables=[[-21.45,-3.72],[-27.84,-3.72]];
const benchXs=[-32.4,-24.1,-15.5,-7.2,7.2,15.5,24.1,32.4];
const windowXs=[-34,-25,-16,-7,0,7,16,25,34];
const columnXs=[-37.9,-29.4,-21.3,-12.2,-4.4,4.4,12.2,21.3,29.4,37.9];
export const uShopPoints=Object.freeze(uShops.map(s=>({id:'khh-retail',shop:s,h:'逛'+s.label,radius:.83,x:s.clerk,z:-3.63,npcLabelFoot:{x:s.clerk,z:-5.35}})));
export const uBlocks=Object.freeze([uVoid,...uShops.flatMap(s=>[
 rect(s.clerk,-4.55,2.18,.78),rect(s.x+2.4,-6.53,2.65,.69),
 ...[-1,1].map(side=>rect(s.x+side*s.w/2,-4.58,.21,4.65))
]),...benchXs.map(x=>rect(x,3.75,2.26,.69)),...diningTables.map(([x,z])=>rect(x,z,1.20,.87)),...columnXs.map(x=>rect(x,4.12,.54,.46)),rect(0,-4.8,2.5,.72)]);

export const uWings=Object.freeze(['khh-lounge','khh-east']);
export const uZone=id=>id===airsideU||uWings.includes(id);
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const section=(id)=>id==='khh-lounge'?-1:id==='khh-east'?1:0;
// Camera offset and screen-relative movement share one rigid orientation.
// Local wing +X/-X points toward the tips; in the schematic both point north.
export function wingLocalVector(id,x,z){
 const side=section(id);
 return side?{x:-side*z,z:side*x}:{x,z};
}
export function uMapPosition(id,point,yaw=0){
 const side=section(id);
 if(!side)return {...point,yaw};
 const fromEntry=side*(point.x+side*11.83);
 const step=clamp(fromEntry/(wingSpan[id]),0,1);
 return {x:side*uBranchX+clamp(side*(point.z-.28)*.43,-1.55,1.55),z:-11.8-step*35,yaw:yaw+side*Math.PI/2};
}
export function dressKhhU({T,g,box,sign,own,texture}){
 const b=(...a)=>box(g,...a);
 const stone=0xd1c9b8,trim=0x647c82,wall=0xacb8b8,beam=0xa7b7ba,mint=0xc5e7e3;
 // Only the actual walkable strips get a visible floor, so the courtyard
 // opens between the legs rather than looking like another traversable room.
 const d=uBounds.maxZ-uHallBack,cz=(uBounds.maxZ+uHallBack)/2;
 const armDepth=uHallBack-uBounds.minZ,armZ=(uHallBack+uBounds.minZ)/2;
 const span=uHalf*2;
 b(0x53646b,0,-.29,cz,span+.12,.56,d+.08).name='KHH central arcade · continuous plinth';
 b(stone,0,.006,cz,span+.12,.018,d+.08).name='KHH central arcade · continuous walking floor';
 b(0xe9e5d9,0,.020,.06,span-.4,.018,4.78);
 for(const z of [-2.32,2.44])b(0x8ba4a3,0,.036,z,span-.37,.011,.065);
 for(let i=-10;i<=10;i++){
  b(0x9a9b92,i*4.02,.029,cz,.04,.008,d-.20);
  if(i%2===0)b(0x536367,i*4.02,.037,.06,.105,.012,7.1);
 }
 for(const x of benchXs){
  markSeat(b(0x476771,x,.36,3.73,2.26,.14,.62),Math.PI);
  b(0x6c8a91,x,.64,4.02,2.26,.41,.12);
  for(const o of [-.88,.88])b(0x849496,x+o,.17,3.74,.11,.31,.51);
 }

 for(const s of [-1,1]){
  const x=s*uBranchX;
  b(0x53646b,x,-.30,armZ-.05,4.78,.56,armDepth+.18);
  b(stone,x,.006,armZ-.02,4.78,.018,armDepth);
  b(0x718889,x,.022,-5.73,.082,.014,11.15);
  b(wall,s*(insideArm-.04),.48,(uHallBack-11.8)/2,.20,.97,uHallBack+11.8);
  b(wall,s*(uHalf-.07),.58,-4.65,.16,1.15,13.55);
  b(0xb9c8cc,s*(uHalf-.05),1.9,-6.25,.10,2.67,10.7);
  for(const zz of [-10.4,-7.5,-4.6,-1.7]){
   b(beam,s*(uHalf-.20),1.86,zz,.16,3.72,.14);
   b(mint,s*(uHalf-.13),2.08,zz+.9,.11,1.34,1.30);
  }
  mountWingWayfinding({T,g,box,sign},{x,z:1.03,axis:'z',wing:s<0?'west':'east',outerSide:s});
  // A floor arrow points physically north into each arm.
  b(0x346d76,x,.042,-.02,.13,.029,1.30);
  for(const t of [-1,1])b(0x346d76,x+t*.20,.043,-.65,.095,.030,.65).rotation.y=t*.68;
 }
 b(wall,0,1.78,uHallBack-.05,2*insideArm,3.56,.15);
 for(const [x,z] of diningTables){
  b(0x987657,x,.76,z,1.18,.09,.71);
  b(0x596163,x,.35,z,.15,.70,.22);
  for(const dx of [-.43,.43])b(0x6d8b80,x+dx,.39,z,.31,.12,.35);
 }
 // The glass cheek keeps the shop boundary readable without hiding
 // the warm interior from oblique angles. Purchasable stock stays unchanged.
 const cheek=own(new T.MeshBasicMaterial({color:0xf5dfaf,transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide}));
 for(const s of uShops){
  const food=s.key==='central-kitchen',edgeTone=food?0x536b5c:0x63402a;
  const warm=food?0xffd9a0:0xffc679;
  const display=food?[0x9a573a,0xffe5ad,0xc08855]:[0xd69d4f,0xa1504a,0x7cafa0,0xe6cb8f];
  const wash=(color,x,y,z,w,h,d)=>{
   const m=b(color,x,y,z,w,h,d);m.material=own(m.material.clone());
   m.material.emissive.setHex(warm);m.material.emissiveIntensity=.32;m.material.roughness=.61;
   return m;
  };
  wash(food?0xc6ad8a:0xd5a874,s.x,.035,-4.92,s.w,.032,4.21);
  wash(0xe5be87,s.x,.025,-2.51,s.w-.26,.012,.49).name='KHH arcade · storefront light spill '+s.key;
  b(edgeTone,s.x,2.95,-2.78,s.w+.11,.44,.27);
  b(0xffdfab,s.x,2.695,-2.73,s.w-.29,.045,.19,true);
  for(const side of [-1,1]){
   const edge=s.x+side*s.w/2;
   b(edgeTone,edge,.36,-4.58,.16,.72,4.46).name='KHH arcade · low storefront side '+s.key;
   b(edgeTone,edge,1.73,-6.45,.17,2.15,.83);
   b(edgeTone,edge,1.43,-2.78,.11,2.80,.12);
   b(edgeTone,edge,2.71,-4.58,.15,.11,4.49);
   b(warm,edge,2.61,-4.42,.055,.038,3.92,true);
   b(edgeTone,edge,.75,-4.38,.126,.085,3.11);
   const glass=new T.Mesh(own(new T.PlaneGeometry(3.13,1.88)),cheek);
   glass.rotation.y=Math.PI/2;glass.position.set(edge,1.72,-4.42);g.add(glass);
   glass.name='KHH arcade · transparent storefront cheek '+s.key;
  }
  sign(g,s.label,s.x,2.99,-2.57,4.75,food?'#356457':'#6e4944').scale.y=.69;
  wash(s.accent,s.clerk,.47,-4.55,2.18,.94,.78);
  wash(0xf1d2a1,s.clerk,.97,-4.55,2.21,.10,.81).name='KHH arcade · visible counter '+s.key;
  b(0x4d5758,s.clerk+.72,1.10,-4.62,.31,.20,.20);
  wash(food?0xb98254:0xa87548,s.x+2.4,.96,-6.53,2.65,1.92,.69);
  for(const y of [.69,1.23,1.78]){
   wash(0xf3cc9a,s.x+2.4,y,-6.16,2.65,.075,.14);
   for(let i=0;i<5;i++){
    const x=s.x+1.39+i*.48;
    wash(display[i%display.length],x,y+.16,-6.35,.32,food?.26:.30,.24).name='KHH arcade · lit merchandise '+s.key;
    if(!food)wash(0xf1c597,x,y+.16,-6.217,.043,.25,.020);
    if(food)b(0xe3ad76,x,y+.243,-6.35,.29,.047,.21);
   }
  }
  const wallCard=texture(576,190,(a,w,h)=>{
   const bg=a.createLinearGradient(0,0,w,h);bg.addColorStop(0,food?'#67422d':'#744933');bg.addColorStop(1,food?'#375c4b':'#9e6648');
   a.fillStyle=bg;a.fillRect(0,0,w,h);a.fillStyle='#ffe6b4';a.font='bold 34px sans-serif';
   a.fillText(food?'現煮熱食　·　旅途咖啡':'港都選物　·　在地伴手禮',30,54);
   for(let j=0;j<3;j++){
    a.fillStyle=['#dcb681','#f5dba2','#ac8977'][j];a.fillRect(30+j*176,76,150,81);
    a.fillStyle='#5a4d3a';a.font='21px sans-serif';a.fillText((food?['湯麵','小點','咖啡']:['港景','禮盒','茶點'])[j],62+j*176,128);
   }
  });
  const m=new T.Mesh(own(new T.PlaneGeometry(3.56,1.08)),own(new T.MeshBasicMaterial({map:wallCard})));
  m.position.set(s.x-1.81,1.85,-6.94);m.name='KHH arcade · warm backlit display '+s.key;g.add(m);
  for(const dx of [-2.9,0,2.9]){
   b(warm,s.x+dx,2.62,-4.66,.089,.052,2.26,true);
  }
 }
 const palette=[0x56848a,0xaa825e,0x788f78,0x88777a];
 // Framed displays are original, generic artwork, not photos or a
 // reconstruction of airport controls. Keep furniture out of the lane.
 for(const cx of [-34,-12,0,12,34])for(let i=-1;i<=1;i++){
  const x=cx+i*1.91,tone=palette[(Math.round(cx)+i+41)%4];
  b(0xe1cfaa,x,1.49,uHallBack+.08,1.72,1.30,.07);
  b(tone,x,1.49,uHallBack+.13,1.36,1.00,.047);
  for(let j=0;j<4;j++){
   b([0xdee4ca,0xa4bbad,0xe5c08b,0x38667a][j],x,.99+j*.18,uHallBack+.157,1.33-.15*j,.14,.015);
  }
  b(0xffead3,x,2.22,uHallBack+.17,1.69,.047,.065,true);
 }
 for(let i=-15;i<=15;i++)for(const y of [2.91,3.34]){
  if(uShops.some(q=>Math.abs(q.x-i*2.40)<q.w*.5+.25))continue;
  b(0xc9d1c8,i*2.40,y,uHallBack+.04,.28,.24,.045);
 }
 b(0x6f8a86,0,.33,-4.8,2.50,.66,.72);
 for(let i=-3;i<=3;i++)b(i%2?0x6d9373:0x527b63,i*.33,.73,-4.82,.31,.47,.42);
 const roof=new T.Group(),windows=new T.Group();g.add(roof,windows);
 roof.name='KHH central arcade · repeated arches';
 windows.name='KHH central arcade · glazing and green walls';
 const r=(...a)=>box(roof,...a),v=(...a)=>box(windows,...a);
 // Read as a real barrel vault from eye level, not floating ribs.
 for(let j=0;j<32;j++){
  const a=j*Math.PI/32,beta=(j+1)*Math.PI/32;
  const z0=cz-d*.49*Math.cos(a),z1=cz-d*.49*Math.cos(beta);
  const y0=4.26+2.75*Math.sin(a),y1=4.26+2.75*Math.sin(beta);
  const skin=r(j%4<2?0x9a9d91:0xa8a896,0,(y0+y1)/2,(z0+z1)/2,span-1.9,.073,Math.hypot(z1-z0,y1-y0)+.033);
  skin.rotation.x=-Math.atan2(y1-y0,z1-z0);
 }
 r(0xa2aca3,0,3.90,uHallBack-.02,2*insideArm,.70,.16);
 v(0xb8c6c1,0,4.13,4.44,span-3.25,.32,.16);
 // Longer rhythmic bays instead of stretching existing chairs or stores.
 for(let i=0;i<24;i++){
  const x=(i-11.5)*3.43,tone=Math.abs(x)<11?(i%2?0x86d0ea:0xb4d9fa):x<0?(i%3?0xf1c482:0xe0e2b1):(i%3?0xb5d88c:0xf5db9f);
  for(let j=0;j<16;j++){
   const a=j*Math.PI/16,beta=(j+1)*Math.PI/16;
   const z0=cz-d*.49*Math.cos(a),z1=cz-d*.49*Math.cos(beta);
   const y0=4.18+2.75*Math.sin(a),y1=4.18+2.75*Math.sin(beta);
   const len=Math.hypot(y1-y0,z1-z0);
   const rib=r(0xd8c3a1,x,(y0+y1)/2,(z0+z1)/2,.125,len+.025,.13);
   rib.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(0,y1-y0,z1-z0).normalize());
   if(j>1&&j<14){
    const inset=r(tone,x+.064,(y0+y1)/2-.085,(z0+z1)/2,.052,len+.017,.046,true);
    inset.quaternion.copy(rib.quaternion);
   }
  }
 }
 r(0xb4c3c6,0,6.66,cz,span-5.25,.32,.32);
 for(const x of columnXs){
  b(0xd2d8cf,x,1.92,4.14,.34,3.84,.24);
  b(0x839b95,x,.23,4.13,.54,.46,.44);
 }
 // Three original window families: cool colored center glazing, warm
 // sunlit ends, and deeper green panels. No real photos are embedded.
 const glassMaps=['west','middle','east'].map((zone,k)=>texture(400,260,(a,w,h)=>{
  const sky=a.createLinearGradient(0,0,0,h);
  const c=[['#84aec7','#e8e6c9','#9cae92'],['#587d9d','#e0e9d4','#94adad'],['#7daec4','#fcf3db','#a2b29d']][k];
  sky.addColorStop(0,c[0]);sky.addColorStop(.64,c[1]);sky.addColorStop(1,c[2]);
  a.fillStyle=sky;a.fillRect(0,0,w,h);
  a.fillStyle='#e7eeda';a.fillRect(0,161,w,8);a.fillStyle='#92a69f';a.fillRect(31,172,w-64,3);
  for(let i=0;i<18;i++){
   const x=(i*71)%400, height=5+(i*13)%28;
   a.fillStyle=['#91a3a0','#7b9698','#99adb0'][i%3];a.fillRect(x,167-height,18+i%8,height);
  }
  a.fillStyle='#d2e2d2';a.fillRect(0,224,w,2);
  if(k===1)for(let i=0;i<9;i++){
   const u=2+i*47;
   a.fillStyle=['#afdda088','#72a6d0a3','#e6c78983','#93bbce9a'][i%4];
   a.beginPath();a.moveTo(u,19+(i*29)%90);a.lineTo(u+34,14+i*7);a.lineTo(u+72,219-i*9);a.lineTo(u-19,248-i*3);a.closePath();a.fill();
  }
  a.strokeStyle=k===1?'#7b95969f':'#a2b5b3bb';a.lineWidth=3;
  a.beginPath();a.moveTo(0,h*.51);a.lineTo(w,h*.51);a.moveTo(w*.49,0);a.lineTo(w*.49,h);a.stroke();
 }));
 const glassMats=glassMaps.map(map=>own(new T.MeshBasicMaterial({map,side:T.DoubleSide})));
 for(const [i,x] of windowXs.entries()){
  const zone=i<3?0:i>5?2:1;
  const pane=new T.Mesh(own(new T.PlaneGeometry(5.13,3.58)),glassMats[zone]);
  pane.position.set(x,2.16,4.46);pane.name='KHH arcade · '+['west daylight','central colored window','east daylight'][zone];windows.add(pane);
  v(0xc4d9d9,x,.37,4.43,5.13,.13,.15);
  v(0xe0ddd1,x,2.20,4.41,.054,3.55,.069);
  v(0xacc6c4,x,2.16,4.413,5.06,.061,.068);
  const cross=v(i===4?0x73aab2:0xc1d8d3,x,2.13,4.40,.098,4.65,.12);
  cross.rotation.z=i%2?.61:-.61;
  // Flat colored highlights sell indirect light without a real-time light
  // for each window; they remain visible when viewed from above.
  const streak=b(zone===1?0xb4d7cb:0xe4d5b7,x,.022,2.92,4.60,.011,1.78);
  streak.material=own(streak.material.clone());streak.material.emissive.setHex(zone===1?0x579c91:0x9d8663);
  streak.material.emissiveIntensity=.12;streak.name='KHH arcade · daylight across floor';
  if([1,2,5,7].includes(i)){
   v(0x294d38,x+2.24,2.01,4.22,1.12,3.30,.28);
   for(let j=0;j<24;j++){
    const u=(j*13)%17/17-.5,y=(j*19)%31/31;
    v([0x749b55,0x577a49,0x87a85c,0x406849][j%4],x+2.24+u,0.56+y*2.84,4.040,.21,.27,.105);
   }
  }
 }
 const centerSign=sign(g,'← 西翼 27–32　　東翼 21–26 →',0,3.4,-4.29,6.30,'#19445a');
 centerSign.scale.y=.70;
 return {view(_player,eye){roof.visible=eye.y<7.45;windows.visible=eye.y<7.45||eye.z<3.95;}};
}
