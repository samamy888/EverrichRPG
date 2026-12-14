import { bBounds, belt, bArrival, bBlocks, bPoints, bRailBlocks, onBelt, buildB } from './b-concourse.js';
import { atriumLower, atriumUpper, atriumFurnishings, buildAtrium, isAtrium } from './atrium.js';
import { dressTerminal } from './terminal-dress.js';
import { installArt } from './art-direction.js';
import { createMinimap } from './minimap.js';
import { airportWorld, extraBounds, extraArrival, poiFor, linksFor, buildAirportZone } from './airport-world.js';
import { airportAtlas } from './atlas.js';
import { bounds, arrival, endOfWalk, blockedAreas, isBlocked } from './route.js';
import * as T from 'three/webgpu';
const $=q=>document.querySelector(q);
const ui=Object.fromEntries('view renderer zone zoneTitle objective scaleInfo links atlasButton mapButton coins hp loot prompt toast reset act hit stick knob dialog dialogTag dialogTitle dialogBody actions loading'.split(' ').map(k=>[k,$('#'+k)]));
const mini=createMinimap(document);
const scene=new T.Scene(), stage=new T.Group(), actors=new T.Group();
scene.add(stage,actors);
const camera=new T.OrthographicCamera(-10,10,7,-7,.1,100);
const light=new T.HemisphereLight(0xfff1d8,0x526b9b,2.25);
const sun=new T.DirectionalLight(0xffe1bc,2.35);sun.position.set(-4,9,5);scene.add(light,sun);
const mat=new Map(), geo=new Map();
const artFlag=new URLSearchParams(location.search).get('art');
const legacyArt=artFlag==='legacy',previousArt=legacyArt||artFlag==='previous',refined=!previousArt&&artFlag!=='v9';
const isB=id=>refined&&id==='t1gates';
const region=id=>isB(id)?bBounds:bounds[id]??extraBounds[id];
const furnishingBlocks=(x,z)=>atriumFurnishings.some(b=>x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ);
const moveBlocked=(id,x,z)=>isB(id)?bRailBlocks(x,z):isBlocked(id,x,z)||(refined&&id==='atrium'&&furnishingBlocks(x,z));
let art=null, mirrorOpen=false, ride=null;
const showMirror=(show,replay=false)=>{mirrorOpen=show;art?.reveal(show,replay);};
function mesh(parent,kind,color,x,y,z,sx,sy,sz,glow=false){
  const key=color+':'+glow;
  if(!mat.has(key))mat.set(key,new T.MeshStandardMaterial({color,roughness:.83,emissive:glow?color:0,emissiveIntensity:glow?.6:0}));
  if(!geo.has(kind))geo.set(kind,kind==='sphere'?new T.SphereGeometry(.5,16,10):kind==='cone'?new T.ConeGeometry(.5,1,8):kind==='disc'?new T.CylinderGeometry(.5,.5,1,24):new T.BoxGeometry(1,1,1));
  const m=new T.Mesh(geo.get(kind),mat.get(key));m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;
}
const box=(g,c,x,y,z,a,b,d,e)=>mesh(g,'box',c,x,y,z,a,b,d,e);
const sphere=(g,c,x,y,z,a,b,d,e)=>mesh(g,'sphere',c,x,y,z,a,b,d,e);
const disc=(g,c,x,y,z,a,b,d,e)=>mesh(g,'disc',c,x,y,z,a,b,d,e);
const cone=(g,c,x,y,z,a,b,d,e)=>mesh(g,'cone',c,x,y,z,a,b,d,e);
function sign(g,title,x,y,z,w=3,color='#062531'){
  const cv=document.createElement('canvas');cv.width=512;cv.height=128;const c=cv.getContext('2d');
  c.fillStyle=color;c.fillRect(0,0,512,128);c.fillStyle='#94edd9';c.fillRect(12,22,6,84);c.fillStyle='#fff3cb';c.font='bold 47px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(title,265,65,454);
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(new T.PlaneGeometry(w,w/4),new T.MeshBasicMaterial({map}));
  m.position.set(x,y,z);g.add(m);return m;
}
function person(g,shirt){
  disc(g,0x203745,0,.025,0,.93,.025,.68);
  box(g,0x273749,-.18,.21,0,.25,.38,.29);box(g,0x273749,.18,.21,0,.25,.38,.29);
  box(g,shirt,0,.58,0,.69,.53,.42);
  sphere(g,0xffc08c,0,1.06,0,.56,.58,.52);
  sphere(g,0x603c36,0,1.27,-.045,.57,.23,.48);
  box(g,0x2e3039,-.12,1.08,.247,.055,.071,.025);box(g,0x2e3039,.12,1.08,.247,.055,.071,.025);
  box(g,0xf4dbb2,-.32,.65,.17,.13,.62,.08);
  box(g,0xf1c080,-.36,.46,.25,.3,.33,.16);
}
const player=new T.Group();person(player,0x3f8d98);actors.add(player);
const hat=new T.Group();disc(hat,0xef693c,0,1.34,0,.76,.06,.67);sphere(hat,0xffac55,0,1.41,-.035,.57,.27,.54);player.add(hat);
const enemy=new T.Group();disc(enemy,0x203949,0,.026,0,1.62,.025,1.08);const slime=new T.Group();enemy.add(slime);
sphere(slime,0xb16ffb,0,.57,0,1.48,1.03,1.27);
sphere(slime,0xdb9aff,-.43,1.03,0,.24,.49,.19);
sphere(slime,0xdb9aff,.43,1.03,0,.24,.49,.19);
sphere(slime,0xffe9bd,-.22,.63,.547,.16,.22,.14,true);
sphere(slime,0xffe9bd,.22,.63,.547,.16,.22,.14,true);
actors.add(enemy);
const drop=new T.Group();const crystal=box(drop,0x8ffce4,0,.55,0,.47,.47,.47,true);crystal.rotation.z=Math.PI/4;actors.add(drop);
let prize=null, mode='terminal', state, playerPos, mob, shopTrial, t=0, safe=0, cd=0, swing=0, nearby=null, timer, backend='loading';
const initial=()=>({coins:60,hat:false,crystals:0,earned:false,visited:false,stamp:false,hp:5});
const report=(v)=>{ui.toast.textContent=v;clearTimeout(timer);timer=setTimeout(()=>ui.toast.textContent='',2250);};
const points={
terminal:[{x:-4,z:-2.5,h:'試戴帽子',id:'shop'},{x:4.7,z:-2.65,h:'試聞雨後森林',id:'portal'},{x:4.5,z:3.65,h:'坐下休息',id:'lounge'},{x:8.25,z:.25,h:'往候機走廊',id:'walk'},{x:-8.0,z:.2,h:'回二航報到大廳',id:'travel',target:'t2hall'},{x:-.75,z:-2.4,h:'上 4F 空中花園',id:'travel',target:'garden'}],
gateWalk:[{x:-13.6,z:.25,h:'回免稅商場',id:'shops'},{x:7.95,z:-2.18,h:'在觀景窗旁休息',id:'lounge'},{x:-4.7,z:-2.33,h:'看看台灣影像角',id:'cinema'},{x:13.2,z:.25,h:'往二航 D 區候機廊',id:'travel',target:'dPier'},{x:1.4,z:-1.85,h:'上 4F 空中花園',id:'travel',target:'garden'}],
forest:[{x:-5.1,z:3.25,h:'回免稅航廈',id:'return'}]};
function activePoints(id){
 if(isB(id))return bPoints;
 if(id==='terminal'&&!previousArt)return points.terminal.map(p=>p.target==='t2hall'?{...p,h:'回二航中庭',target:'atrium'}:p);
 return points[id]??poiFor(id,previousArt);
}
function buildTerminal(){
  const g=stage;scene.background=new T.Color(0x355369);scene.fog=null;
  box(g,0x566b77,0,-.46,0,22,.75,15);
  for(let ix=0;ix<10;ix++)for(let iz=0;iz<7;iz++){
    const tones=[0xb6c2c4,0xbcc8c8,0xb1bfc2,0xc1cacc,0xb8c4c7];const x=-9+ix*2,z=-6+iz*2;
    box(g,tones[(ix*7+iz*11)%tones.length],x,-.052,z,1.984,.104,1.984);
  }
  // The edge of the ceiling is cut away to keep the player readable.
  if(legacyArt)for(let i=0;i<32;i++){
    const x=-10+i*.63,z=-6.55+.23*Math.sin(i*.29),y=3.9+.18*Math.cos(i*.23);
    const strip=box(g,[0x72b9e0,0x9bd6e7,0xc1aceb,0x73cecb][Math.floor(i/4)%4],x,y,z,.72,.12,1.1,true);
    strip.rotation.y=.13*Math.cos(i*.29);
    box(g,0x405666,x,y+.13,z,.63,.15,1.03);
  }
  box(g,0x465763,0,.02,-8.95,24,.08,5.2);
  box(g,0xecd47c,-.1,.07,-8.4,23,.025,.10);
  for(let i=0;i<6;i++)box(g,0xdcebe9,-9.4+i*3.75,.07,-10.6,1.8,.025,.15);
  const plane=new T.Group();plane.position.set(-1,.12,-9.7);plane.rotation.y=1.25;g.add(plane);
  sphere(plane,0xe1edf0,0,.44,0,.77,.67,5.4);
  sphere(plane,0x4d697e,0,.59,1.96,.59,.25,.65);
  const wing=box(plane,0xc9d8de,0,.3,-.14,4.7,.13,.84);wing.rotation.y=.09;
  for(const x of [-1.2,1.2])sphere(plane,0x9eb6c6,x,.24,.11,.49,.46,.81);
  box(plane,0xc9d8de,0,.53,-2.05,1.9,.085,.52);
  const tail=box(plane,0x528d8b,0,.93,-2.05,.14,1.1,.70);tail.rotation.x=-.24;
  if(!mat.has('glass'))mat.set('glass',new T.MeshPhysicalMaterial({color:0x7ab6c7,transparent:true,opacity:.20,roughness:.42,depthWrite:false}));
  for(let x=-10;x<=10;x+=2){
    box(g,0x677e89,x,1.71,-6.48,.11,3.45,.18);
    if(x===10)continue;
    const glass=new T.Mesh(new T.PlaneGeometry(1.89,3.33),mat.get('glass'));
    glass.position.set(x+1,1.71,-6.46);g.add(glass);
  }
  box(g,0x8eaeb3,0,3.46,-6.46,20.1,.13,.20);
  box(g,0x718f99,0,.16,-6.46,20.1,.13,.17);
  for(const x of [-8.7,-.8,8.6])box(g,0xa5b5b8,x,1.85,-5.98,.33,3.71,.33);
  // Boutique: open frontage, backlit shelving and a display island.
  box(g,0x393c46,-4,1.22,-5.22,5.7,2.5,.19);
  box(g,0xc49d77,-4,2.45,-4.87,6,.19,1.65);
  box(g,0xffdbad,-4,2.36,-4.72,5.65,.055,1.24,true);
  sign(g,'精品選物',-4,2.44,-4.00,3.95,'#302933');
  for(let i=0;i<3;i++){
    const y=.65+i*.53;box(g,0xd0af93,-4,y,-4.98,5.0,.06,.35);
    for(let k=0;k<7;k++){
      const x=-6.22+k*.74;box(g,[0x99afbd,0xd8aa9c,0x967983,0x6f9c95][(i+k)%4],x,y+.13,-4.96,.29,.22,.2);
    }
  }
  const vendor=new T.Group();person(vendor,0x875e78);vendor.position.set(-4,0,-4.37);g.add(vendor);
  box(g,0x68594f,-4,.43,-3.7,3.7,.82,.58);box(g,0xf2dcc2,-4,.87,-3.7,3.93,.14,.77);
  for(let k=0;k<4;k++){
    const x=-5.44+k*.96;disc(g,0xb19379,x,1.07,-3.67,.62,.09,.55);
    sphere(g,[0xe18e69,0xeff0db,0x68778b,0xab84a1][k],x,1.19,-3.72,.49,.28,.47);
  }
  // C5's botanical and apothecary themes inspire this original shop fixture.
  box(g,0x513a31,4.7,1.10,-5.64,4.8,2.13,.22);
  for(let j=0;j<3;j++)for(let i=0;i<7;i++){
   const x=2.77+i*.64,y=.37+j*.39;
   box(g,[0x956846,0x9c6b4e,0x855a43][(i+j)%3],x,y,-5.49,.60,.34,.13);
   box(g,0xe5c784,x,y,-5.404,.155,.035,.054,true);
  }
  for(const x of [2.51,6.79]){
   disc(g,0x9da793,x,1.63,-5.31,.4,.48,.46);
   for(let j=0;j<3;j++)cone(g,[0x4b8a66,0x8eaa6b,0x6e9970][j],x+(j-1)*.20,2.03+j*.11,-5.32,.48,.67,.46);
  }
  // Perfume island: glass bottles around the fictional mirror.

  box(g,0xebdeda,4.7,.39,-4.67,4.76,.76,2.03);
  box(g,0xc6aea8,4.7,.82,-4.67,4.87,.11,2.15);
  box(g,0xfcf2d5,4.7,.14,-3.58,4.8,.058,.055,true);
  for(let i=0;i<8;i++){
    if(i===3||i===4)continue;
    const x=2.82+i*.53,z=-3.90+(i%2)*.18;
    box(g,[0xbbe3d8,0xf0bfaa,0x8cb6bc,0xba98c8][i%4],x,1.08,z,.21,.39,.19,true);
    box(g,0xb7a58a,x,1.32,z,.11,.1,.1);
  }
  if(legacyArt){
  box(g,0xa48e7c,4.7,1.59,-4.4,1.59,1.76,.14);
  box(g,0x7cc7c5,4.7,1.61,-4.31,1.35,1.52,.09,true);
  for(let i=0;i<7;i++){
    const x=4.15+i*.183;
    const stripe=box(g,[0x7fbec2,0x459ba9,0x53789a][i%3],x,1.34+Math.cos(i)*.1,-4.25,.075,.66,.022,true);
    stripe.rotation.z=-.21;
  }
  }
  sign(g,'香氛・雨後森林',4.7,legacyArt?2.75:3.10,-4.13,3.78,'#18344a');
  // Lounge: wood base, deep green seat backs, window-facing rest area.
  box(g,0x9d8068,4.55,.058,4.65,5.15,.092,2.7);
  for(let k=0;k<4;k++){
    const x=2.96+k*.99;box(g,0x3e695c,x,.44,4.70,.91,.35,.85);box(g,0x4f7b6e,x,.80,5.02,.91,.58,.19);
    box(g,0x8e7562,x,.18,4.70,.76,.27,.73);
  }
  sign(g,'觀景休息區',4.5,1.42,5.06,2.9,'#2c4e47');
  for(const x of [-7.7,8.0]){
    box(g,0x727f82,x,.28,3.68,1.15,.54,1.1);sphere(g,0x5c9e7b,x,.9,3.68,1.1,1.25,.99);sphere(g,0x91ba79,x+.31,.99,3.85,.69,.76,.65);
  }
  const guide=sign(g,'免稅商場  ✦  候機區',-7.0,2.6,-5.91,3.8,'#203b52');guide.rotation.y=.08;
  // Above the retail frontage: a visual cue for the separate upper floor.
  box(g,0x9caeac,-7.3,3.34,-5.38,5.9,.20,1.54);
  box(g,0x608779,-7.3,3.63,-4.73,5.92,.38,.12);
  for(let i=0;i<6;i++){
    const x=-9.68+i*.91;
    box(g,0x768581,x,3.60,-5.19,.51,.28,.57);
    sphere(g,[0x4b8a65,0x73a875,0x99b67f][i%3],x,3.98,-5.24,.64,.62,.64);
  }
  sign(g,'4F 空中花園',-7.15,3.50,-4.55,3.22,'#295149');
  sign(g,'4F 空中花園入口',-.75,1.86,-2.87,2.7,'#26493f');sign(g,previousArt?'往報到大廳':'往二航中庭',-8,1.86,-.48,2.45);
  const entry=sign(g,'往候機走廊',8.57,2.39,-1.25,3.12,'#203b52');entry.rotation.y=.11;
  for(let i=0;i<5;i++)box(g,0xc6a56c,7.35+i*.42,.006,.25,.22,.022,.09,true);
}

function buildGateWalk(){
  const g=stage;scene.background=new T.Color(0x3b6075);scene.fog=null;
  box(g,0x58707a,0,-.42,0,30,.74,11);
  for(let ix=0;ix<15;ix++)for(let iz=0;iz<5;iz++){
    const tones=[0xbfc9cc,0xc6cfd0,0xb7c3c7];
    box(g,tones[(ix*4+iz*5)%3],-14+ix*2,-.052,-4+iz*2,1.985,.104,1.985);
  }
  const gmat=mat.get('glass')||new T.MeshPhysicalMaterial({color:0x8cbbc8,transparent:true,opacity:.19,roughness:.42,depthWrite:false});
  mat.set('glass',gmat);
  for(let x=-14;x<=14;x+=2){
    box(g,0x657e89,x,1.71,-4.82,.12,3.42,.19);
    if(x<14){
      const glass=new T.Mesh(new T.PlaneGeometry(1.90,3.29),gmat);
      glass.position.set(x+1,1.71,-4.8);
      g.add(glass);
    }
    box(g,0x839da4,x,3.53,-4.79,1.94,.14,.32);
    box(g,0xaad7e5,x,3.66,-4.64,1.92,.06,.14,true);
  }
  const apron=box(g,0x4f6068,0,-.1,-7.9,34,.1,6);
  box(g,0xe3cd87,0,-.038,-7.3,32,.02,.08);
  for(let i=0;i<7;i++)box(g,0xe4ebdc,i*4.8-14,-.036,-9.1,1.5,.02,.08);
  for(let k=0;k<7;k++){
    const x=3.2+k*1.24;
    box(g,0x6c8983,x,.42,-3.4,1.09,.3,.8);
    box(g,0x487065,x,.75,-3.7,1.09,.56,.17);
    box(g,0x404c51,x,.18,-3.41,.86,.28,.61);
  }
  const room=new T.Group();g.add(room);
  box(room,0x826246,7.95,.027,-3.0,11.2,.045,3.1);
  box(room,0x966f50,7.95,1.45,-4.68,11.2,2.9,.13);
  for(let k=0;k<43;k++)box(room,k%2?0xab8060:0x987454,k*.25+2.7,1.44,-4.59,.05,2.86,.09);
  box(room,0x474e49,3.02,.37,-2.84,1.1,.68,1.11);
  sphere(room,0x79a688,3.02,1.08,-2.84,.94,1.24,.8);
  sign(room,'候機室・觀景窗',8.0,2.40,-4.45,4.52,'#264b46');
  sign(g,'免稅商場',-12.9,2.21,-1.45,3.15,'#203b52');
  sign(g,'候機室 →',-.1,2.23,-2.27,3.15,'#203b52');sign(g,'4F 空中花園',1.4,1.84,-2.14,2.43,'#294d41');sign(g,'往 D 區候機廊',13.15,1.94,-.34,3.08);
  // An original movie alcove, inspired by theme only, without copying film assets.
  box(g,0x353d51,-4.7,1.42,-4.48,4.45,2.83,.21);
  box(g,0x4a3042,-4.7,1.45,-4.31,3.35,1.57,.16);
  box(g,0xeeb995,-4.7,1.47,-4.19,2.84,1.18,.11,true);
  for(let i=0;i<10;i++)box(g,0xd58e79,-5.95+i*.28,1.16,-4.117,.14,.09,.016);
  sign(g,'台灣影像角',-4.7,2.58,-4.11,3.05,'#452946');
  for(let i=0;i<3;i++){
    const x=-5.50+i*.8;box(g,0x663545,x,.44,-3.02,.68,.28,.64);
    box(g,0xa76473,x,.69,-3.27,.68,.49,.18);
  }
}


function buildForest(){
  const g=stage;scene.background=new T.Color(0x305b68);scene.fog=new T.Fog(0x366575,14,32);
  box(g,0x334f51,0,-.45,0,22,.8,15);
  box(g,0x58806d,0,-.012,0,20,.06,13);
  for(let k=0;k<18;k++){
    const x=Math.cos(k*2.43)*(6.2+k%4),z=Math.sin(k*2.43)*(5.1+k%2),h=2.3+(k%4)*.28;
    box(g,legacyArt?0x604e53:0x3e3049,x,.82,z,.36,1.65,.37);
    cone(g,legacyArt?(k%2?0x357d70:0x386b64):(k%2?0x3e365b:0x312b51),x,1.69,z,1.88,h,1.9);
    cone(g,legacyArt?0x60a891:0x545078,x,2.32,z,1.42,h*.82,1.44);
  }
  for(let k=0;k<22;k++){
    const x=Math.sin(k*6.17)*9,z=Math.cos(k*4.9)*6;
    const s=.15+(k%4)*.08;sphere(g,legacyArt?(k%2?0x90d7a9:0xbdf6c1):(k%2?0xc7a7e8:0xffdeb5),x,s*.6,z,s,s,s*.8,true);
  }
  for(let k=0;k<6;k++){const x=-5.9+k*1.25,z=3.9-k*.62;disc(g,legacyArt?0x829b98:0x8f82a2,x,.04,z,1.2,.11,.92)}
  sign(g,'← 回免稅航廈',-6.3,1.1,3.1,3.2);
}
const dist=(x,z)=>Math.hypot(playerPos.x-x,playerPos.z-z);
function close(){if(ui.dialog.open)ui.dialog.close();clearInput();}
function open(tag,title,body,buttons){
 ui.dialogTag.textContent=tag;ui.dialogTitle.textContent=title;ui.dialogBody.textContent=body;ui.actions.replaceChildren();ui.dialog.querySelector('.atlas')?.remove();ui.dialog.querySelector('.airport-map')?.remove();clearInput();
 for(const [label,fn] of buttons){const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=!fn;if(fn)b.onclick=fn;ui.actions.append(b)}
 if(!ui.dialog.open)ui.dialog.showModal();
}
function save(){try{localStorage.setItem('everrich-webgpu-demo-v1',JSON.stringify({...state,hp:5}))}catch{}}
function start(zone,portal=false){
  const keepAtrium=isAtrium(zone)&&isAtrium(mode)&&!!art;
  if(!keepAtrium){
   art?.dispose();art=null;
   stage.traverse(o=>{if(/^(A ·|C ·|DAY ·|PHOTO ·)/.test(o.parent?.name??''))return;if(o.material?.map){o.material.map.dispose();o.material.dispose();o.geometry.dispose()}else if(o.material&&o.material===mat.get('glass'))o.geometry.dispose()});
   stage.clear();
  }
  mirrorOpen=false;ride=null;mode=zone;
  if(zone==='terminal'){buildTerminal();playerPos={...(portal==='walk'?arrival.fromWalk:portal==='atrium'?{x:-7.20,z:.95}:portal?arrival.fromForest:arrival.firstVisit)};}
  else if(zone==='gateWalk'){buildGateWalk();playerPos={...arrival.gateWalk};}
  else if(isB(zone)){const group=new T.Group();stage.add(group);art=buildB({T,g:group,scene,box,disc,sphere,sign});playerPos={...bArrival};player.rotation.y=Math.PI/2;}
  else if(isAtrium(zone)){
   if(!keepAtrium){const group=new T.Group();stage.add(group);art=buildAtrium({T,g:group,scene,box,disc,sphere,sign,study:artFlag==='study',refined});}
   playerPos=zone==='atriumDeck'?{x:-1.38,z:-3.01}:portal==='ride'?{x:-9.39,z:-1.90}:portal==='terminal'?{x:7.1,z:.83}:{...extraArrival};
   player.rotation.y=zone==='atriumDeck'?Math.PI*.5:Math.PI;
  }
  else if(airportWorld[zone]){buildAirportZone(zone,{g:stage,scene,T,box,sphere,disc,cone,sign,person,legacyArt,previousArt,refined});playerPos={...extraArrival};}
  else{buildForest();playerPos={...arrival.forest};mob={x:2.2,z:-1.5,hp:3,flash:0};prize=null;safe=1.2;state.visited=true;save()}
  const isDay=!legacyArt&&zone!=='forest',isGrove=!legacyArt&&zone==='forest';
  light.color.setHex(isGrove?0xd9bdfd:isDay?0xe7f3ff:0xfff1d8);
  light.groundColor.setHex(isGrove?0x2c2445:isDay?0x82979f:0x526b9b);
  light.intensity=isGrove?1.85:isDay?1.9:2.25;
  sun.color.setHex(isGrove?0xc19ee7:isDay?0xf7f4e9:0xffe1bc);
  sun.intensity=isGrove?1.45:isDay?2.15:2.35;
  sun.position.set(isDay?4:-4,9,isDay?-9:5);
  if(!isB(zone)&&!isAtrium(zone)&&(isDay||isGrove)){
   const group=new T.Group();stage.add(group);
   art=zone==='terminal'||isGrove?installArt({T,g:group,scene,box,sphere,disc,sign,mode:zone,photoRoute:!previousArt,mirrorRefined:refined}):dressTerminal({T,g:group,scene,box,disc,sphere,sign,id:zone});
  }
  nearby=null;cd=0;swing=0;shopTrial=false;hud();
  mini.setZone(region(zone),activePoints(zone),isB(zone)?bBlocks:refined&&zone==='atrium'?[...blockedAreas(zone),...atriumFurnishings]:blockedAreas(zone),placeTitle(zone),isB(zone)?belt:null);
  mini.move(playerPos,player.rotation.y);
}
function hud(){
 if(airportWorld[mode]){const a=airportWorld[mode];ui.zone.textContent=isB(mode)?'T1 / GATES B':a.tag;ui.zoneTitle.textContent=placeTitle(mode);ui.scaleInfo.hidden=false;ui.links.textContent=isB(mode)?'低天花、窗框與雙路線・遊戲示意':a.subtitle;ui.objective.textContent=isB(mode)?'搭電動步道往 B 區，或走旁邊的通道':a.objective;}else{
 ui.zone.textContent=mode==='terminal'?'T2 / DUTY FREE':mode==='gateWalk'?'T2 / DEPARTURE':'MIST GROVE';
 ui.zoneTitle.textContent=mode==='terminal'?'二航免稅街':mode==='gateWalk'?'候機走廊':'霧林異次元';
 ui.scaleInfo.hidden=mode==='forest';ui.links.textContent=mode==='gateWalk'?'候機走廊・觀景候機室':'免稅街・香氛島櫃';
 ui.objective.textContent=mode==='terminal'?(state.earned?'霧光已入收藏，逛店或再戰一場':state.hat?'試聞雨後森林，或往候機走廊':'逛精品櫃，或往右走向候機區'):mode==='gateWalk'?'沿著玻璃窗走，可以在候機室休息':(mob.hp>0?'靠近霧靈，空白鍵攻擊':prize?'走上前撿起霧光結晶':'帶著結晶回免稅航廈');}

 ui.coins.textContent='🟡 '+state.coins;ui.hp.textContent='♥ '+state.hp+' / 5';ui.loot.textContent=(state.stamp?'▣ 1 · ':'')+'◇ '+state.crystals;
 document.body.dataset.zone=mode;document.body.dataset.hat=String(state.hat);
}
function interact(){
 if(ui.dialog.open){close();return}
 if(!nearby||ride)return;
 if(nearby.id==='escalator'){
  const up=mode==='atrium',baseY=up?0:atriumUpper.y;
  ride={elapsed:0,up,to:nearby.target,from:{...playerPos,y:baseY},y:baseY};
  clearInput();ui.act.disabled=true;ui.prompt.hidden=true;return;
 }
 if(nearby.id==='travel'){go(nearby.target);return;}
 if(nearby.id==='stamp'){
  if(!state.stamp){state.stamp=true;save();report('取得「桃園出發」紀念章');}
  else report('這張「桃園出發」紀念章你已經有了');return;
 }
 if(nearby.id==='service'){open('航站前廣場','歡迎來到桃園機場','遊戲把旅客路線縮短：先進二航報到大廳，也可以到轉乘站搭車去一航。',[['看機場地圖',openMap],['繼續逛',close]]);return;}
 if(nearby.id==='train'){open('航廈轉乘站','要搭哪一班電車？','這是遊戲的短距離轉乘，不是實際機場的班距或通行指引。',[['往第一航廈',()=>go('t1hall')],['往第二航廈',()=>go('t2hall')],['等一下',close]]);return;}
 if(nearby.id==='board'){open('第一航廈','出境資訊牌','請看 A／B 方向的指標。遊戲沒有趕飛機倒數，可以慢慢逛。',[['回到大廳',close]]);return;}
 if(nearby.id==='look'){open('5F 觀景台','停下來看飛機','從窗邊看出去，機翼在天光下掃過窗框。這裡是獨立的 5F 觀景意象，不是 4F 空中花園。',[['回去走走',close]]);return;}
 if(nearby.id==='future'){open('第三航廈','北廊廳以外，還沒開門','北廊廳已啟用。主體航廈仍在施工，本版只展示概念，不把它當作已營運區域。',[['留在北廊廳',close]]);return;}
 if(nearby.id==='portal'){
  const glimpse=()=>{
   showMirror(true);
   open('香氛島櫃 · 鏡前','鏡裡的霧動了','抬頭時，鏡子裡不是你背後的航廈，而是一條濕漉漉的林間小路。',[['走進鏡子',()=>go('forest')],...(!legacyArt?[['在櫃前看看',()=>{close();if(refined)showMirror(true,true);}]]:[]),['不進去',()=>{showMirror(false);close();}]]);
  };
  if(mirrorOpen){glimpse();return;}
  open('香氛島櫃 · 試香','雨後森林','拉開木抽屜，草本和潮濕木香混在一起。櫃檯留了一張試香紙。',[['拿起試香紙',glimpse],['繼續逛',close]]);return;
 }
 if(nearby.id==='return'){start('terminal',true);report('回到免稅航廈');return;}
 if(nearby.id==='walk'){start('gateWalk');report('走進候機走廊');return;}
 if(nearby.id==='shops'){start('terminal','walk');report('回到免稅商場');return;}
 if(nearby.id==='cinema'){open('候機走廊 · 主題角落','台灣影像角','候機時間剛好夠看一幕戲。這裡取材自二航 C8 的台灣電影主題，位置和布置是遊戲設計。',[['回去逛',close]]);return;}
 if(nearby.id==='lounge'){state.hp=5;save();hud();report('坐了一會兒，體力已回滿');return}
 open('DUTY FREE / 精品櫃',state.hat?'夕陽旅行帽':'要試戴這頂帽子嗎？',state.hat?'已穿戴：夕陽旅行帽。逛免稅店不需要先去打怪。':'試戴免費。喜歡的話，花 30 旅費就能帶走。',state.hat?[['離開',close]]:[
 ['試戴看看',()=>{shopTrial=true;close();report('正在試戴：再與精品櫃互動即可購買')}],
 ['購買 · 30 旅費',state.coins>=30?()=>{state.coins-=30;state.hat=true;shopTrial=false;save();hud();close();report('戴上了夕陽旅行帽')}:null],
 ['先逛逛',close]]);
}
const placeTitle=id=>isB(id)?'一航 B 區候機廊':airportWorld[id]?.title||({terminal:'二航免稅街',gateWalk:'二航 C 區候機走廊',forest:'霧林秘境'}[id]||id);
function go(id){const from=mode;close();start(id,from==='atrium'&&id==='terminal'?'atrium':from==='terminal'&&id==='atrium'?'terminal':false);report('抵達：'+placeTitle(id));}
function openMap(){
 const links=mode==='forest'?['terminal']:linksFor(mode,previousArt);
 open('機場地圖 · 遊戲路線','整座機場，慢慢逛','這是縮尺遊戲地圖。你可以跟著場景路標走，也可在下方選擇相鄰的場景。',[...links.map(id=>[placeTitle(id),()=>go(id)]),['繼續逛',close]]);
 const el=document.createElement('div');el.className='airport-map';
 for(const [heading,ids] of [
  ['航站入口與轉乘',['plaza','transfer']],
  ['第一航廈',['t1hall','t1gates']],
  ['第二航廈',['t2hall',...(!previousArt?['atrium','atriumDeck']:[]),'terminal','gateWalk','garden','observation','dPier']],
  ['第三航廈區',['north']],
  ['故事區',['forest']]
 ]){
  const group=document.createElement('section'),h=document.createElement('strong');h.textContent=heading;group.append(h);
  for(const id of ids){const tag=document.createElement('span');tag.textContent=placeTitle(id);if(id===mode)tag.setAttribute('aria-current','location');group.append(tag);}
  el.append(group);
 }
 ui.actions.before(el);
}
ui.mapButton.addEventListener('click',openMap);
mini.button.addEventListener('click',openMap);
function openAtlas(){
 const zone=airportAtlas.zones.find(z=>z.id===mode)??{fact:airportWorld[mode]?.subtitle,estimate:'場景位置、出入口和尺度為試玩版設計，不代表現場路線。'};
 open('場景圖資 · '+airportAtlas.floor,'我們怎麼重建桃機',airportAtlas.policy,[['返回遊戲',close]]);
 const el=document.createElement('div');el.className='atlas';
 const strip=document.createElement('nav');strip.setAttribute('aria-label','試玩區域');
 for(const z of airportAtlas.zones){
  const item=document.createElement('span');item.textContent=z.label;
  if(z.id===mode)item.setAttribute('aria-current','location');
  strip.append(item);
 }
 el.append(strip);
 for(const [label,text] of [['查得到',zone.fact],['暫估／虛構',zone.estimate]]){
  if(!text)continue;
  const p=document.createElement('p');const strong=document.createElement('strong');
  strong.textContent=label+'：';p.append(strong,document.createTextNode(text));el.append(p);
 }
 const details=document.createElement('details'),sum=document.createElement('summary');sum.textContent='公開來源（'+airportAtlas.categories.length+'）';details.append(sum);
 const list=document.createElement('ul');
 for(const entry of airportAtlas.categories){
  const li=document.createElement('li'),link=document.createElement('a'),detail=document.createElement('small');
  link.href=entry.url;link.target='_blank';link.rel='noreferrer noopener';link.textContent=entry.name;
  detail.textContent=entry.kind+'｜'+entry.detail;li.append(link,detail);list.append(li);
 }
 details.append(list);el.append(details);ui.actions.before(el);return el;
}
ui.atlasButton.addEventListener('click',openAtlas);
const keys=new Set(), touchControl=matchMedia('(pointer:coarse), (max-width:700px)');
const joystick={id:null,x:0,y:0};
function clearInput(){keys.clear();resetStick();}
const moveKeys={w:'up',arrowup:'up',s:'down',arrowdown:'down',a:'left',arrowleft:'left',d:'right',arrowright:'right'};
addEventListener('keydown',e=>{
 const k=e.key.toLowerCase(),m=moveKeys[k];
 if(ui.dialog.open){if(k==='escape'){e.preventDefault();close()}return}
 if(e.target.tagName==='BUTTON'&&[' ','enter'].includes(k))return;
 if(m){e.preventDefault();keys.add(m)}
 else if(k===' '){e.preventDefault();if(!e.repeat)attack()}
 else if(k==='m'&&!e.repeat){e.preventDefault();openMap()}
 else if(k==='e'&&!e.repeat){e.preventDefault();interact()}
});
addEventListener('keyup',e=>keys.delete(moveKeys[e.key.toLowerCase()]));
addEventListener('blur',clearInput);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInput()});
ui.dialog.addEventListener('close',clearInput);
function resetStick(e){
 if(e&&joystick.id!==e.pointerId)return;
 const id=joystick.id;joystick.id=null;joystick.x=joystick.y=0;
 ui.knob.style.transform='translate(0px,0px)';
 if(id!==null&&ui.stick.hasPointerCapture(id))ui.stick.releasePointerCapture(id);
}
function steer(e){
 const r=ui.stick.getBoundingClientRect(),radius=r.width*.32;
 const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
 const d=Math.hypot(x,y),k=d>radius?radius/d:1, dead=radius*.15;
 ui.knob.style.transform='translate('+x*k+'px,'+y*k+'px)';
 if(d<=dead){joystick.x=joystick.y=0;return}
 const strength=Math.min(1,(d-dead)/(radius-dead));
 joystick.x=x/d*strength;joystick.y=y/d*strength;
}
ui.stick.addEventListener('pointerdown',e=>{
 if(joystick.id!==null||ui.dialog.open||(e.pointerType==='mouse'&&e.button!==0))return;
 e.preventDefault();joystick.id=e.pointerId;ui.stick.setPointerCapture(e.pointerId);steer(e);
});
ui.stick.addEventListener('pointermove',e=>{if(e.pointerId===joystick.id)steer(e)});
for(const k of ['pointerup','pointercancel','lostpointercapture'])ui.stick.addEventListener(k,resetStick);
ui.act.onclick=interact;ui.hit.onclick=attack;
function reset(){state=initial();save();start('plaza');report('已重新開始')}
ui.reset.onclick=()=>open('GAME / 重置','重新開始？','這會清除這台瀏覽器的帽子、旅費與霧光收藏。',[['確認重置',()=>{close();reset()}],['取消',close]]);
function attack(){
 if(ui.dialog.open||mode!=='forest'||cd>0)return;
 cd=.43;swing=.24;
 if(mob.hp<=0||dist(mob.x,mob.z)>1.64){report('再靠近霧靈一點');return}
 mob.hp--;mob.flash=.25;
 const d=dist(mob.x,mob.z)||1;
 mob.x+=(mob.x-playerPos.x)/d*.46;mob.z+=(mob.z-playerPos.z)/d*.46;
 if(mob.hp===0){prize={x:mob.x,z:mob.z};hud();report('霧靈散去，掉下霧光結晶')}
 else report('命中霧靈 · 剩 '+mob.hp+' 點體力');
}
const ring=new T.Mesh(new T.RingGeometry(1.02,1.35,32),new T.MeshBasicMaterial({color:0xf7c66e,side:T.DoubleSide,transparent:true}));
ring.rotation.x=-Math.PI/2;actors.add(ring);
const xs=new T.Vector2();
const debug=new URLSearchParams(location.search).has('debug');
function tick(dt){
 t+=dt;cd=Math.max(0,cd-dt);swing=Math.max(0,swing-dt);safe=Math.max(0,safe-dt);
 if(ride){
  ride.elapsed+=dt;
  const {elapsed,up,from,to}=ride,entry=up?atriumLower:atriumUpper,exit=up?atriumUpper:atriumLower;
  const mix=(a,b,q)=>a+(b-a)*q;
  const first=elapsed<.27,q=Math.min(1,first?elapsed/.27:(elapsed-.27)/2.04);
  const a=first?from:entry,b=first?entry:exit;
  playerPos.x=mix(a.x,b.x,q);playerPos.z=mix(a.z,b.z,q);ride.y=mix(a.y,b.y,q);
  player.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);
  if(!first&&q===1){start(to,'ride');report(up?'抵達中庭上層':'回到中庭');}
 }else if(!ui.dialog.open){
 const sx=Number(keys.has('right'))-Number(keys.has('left'))+joystick.x,sy=Number(keys.has('down'))-Number(keys.has('up'))+joystick.y;
 if(sx||sy){
  // Map the controls to the camera's screen plane.
  const speed=Math.min(1,Math.hypot(sx,sy));
  xs.set(.866*sx+.5*sy,-.5*sx+.866*sy).normalize().multiplyScalar(speed);
  const ox=playerPos.x,oz=playerPos.z;
  const b=region(mode);
  const nx=T.MathUtils.clamp(ox+xs.x*4.35*dt,b.minX,b.maxX),nz=T.MathUtils.clamp(oz+xs.y*4.35*dt,b.minZ,b.maxZ);
  if(!moveBlocked(mode,nx,oz))playerPos.x=nx;if(!moveBlocked(mode,playerPos.x,nz))playerPos.z=nz;
  player.rotation.y=Math.atan2(xs.x,xs.y);
  const next=endOfWalk(mode,playerPos.x,playerPos.z);
  if(next){start(next,next==='terminal'?'walk':false);report(next==='gateWalk'?'走進候機走廊':'回到免稅商場');}
 }
 if(isB(mode)&&onBelt(playerPos))playerPos.x=Math.min(belt.maxX,playerPos.x+belt.speed*dt);
 if(shopTrial&&dist(-4,-2.5)>3){shopTrial=false;report('已歸還試戴帽')}
 const p=activePoints(mode);nearby=p.find(q=>dist(q.x,q.z)<1.62);
 ui.act.disabled=!nearby;ui.hit.disabled=mode!=='forest'||mob.hp<=0;ui.hit.classList.toggle('cooling',cd>0);
  const ridingB=isB(mode)&&onBelt(playerPos);
 ui.prompt.hidden=!nearby&&!ridingB;
 if(nearby)ui.prompt.textContent=(touchControl.matches?'互動':'E')+' · '+nearby.h;
 else if(ridingB)ui.prompt.textContent='電動步道 · 往 B 區';

 if(mode==='forest'&&mob.hp>0){
  const d=dist(mob.x,mob.z);mob.flash=Math.max(0,mob.flash-dt);
  if(d<5.4&&d>.85&&!mob.flash){mob.x+=(playerPos.x-mob.x)/d*1.46*dt;mob.z+=(playerPos.z-mob.z)/d*1.46*dt}
  if(d<.92&&!safe){state.hp--;safe=1.15;hud();
   if(state.hp<=0){state.hp=5;start('terminal',true);report('退回航廈休息，旅費和收藏沒丟')}
   else report('小心霧靈！後退再出手')}
 }
 if(mode==='forest'&&prize&&dist(prize.x,prize.z)<.99){prize=null;state.earned=true;state.crystals++;state.coins+=20;save();hud();report('獲得霧光結晶與 20 旅費')}
 }
 if(mirrorOpen&&dist(4.7,-2.65)>3.05)showMirror(false);
 art?.animate(t,dt);
 mini.move(playerPos,player.rotation.y);
 const playerY=ride?.y??(mode==='atriumDeck'?atriumUpper.y:isB(mode)&&onBelt(playerPos)?.092:0);
 player.position.set(playerPos.x,playerY,playerPos.z);hat.visible=state.hat||shopTrial;
 enemy.visible=mode==='forest'&&mob.hp>0;
 if(enemy.visible){enemy.position.set(mob.x,0,mob.z);slime.position.y=Math.abs(Math.sin(t*6))*.18;slime.scale.setScalar(mob.flash?1.13:1)}
 drop.visible=mode==='forest'&&!!prize;if(drop.visible){drop.position.set(prize.x,0,prize.z);crystal.rotation.y=t;crystal.position.y=.55+Math.sin(t*4)*.14}
 ring.visible=swing>0;if(ring.visible){ring.position.set(playerPos.x,.08,playerPos.z);ring.scale.setScalar(1+(1-swing/.24)*.18);ring.material.opacity=swing/.24}
 const follow=mode==='gateWalk'||isB(mode)?.90:camera.right/camera.top<.92?.84:!legacyArt&&mode==='terminal'?.57:.43;
 const atriumMode=isAtrium(mode);
 const target=new T.Vector3(playerPos.x*follow,atriumMode?1.55+playerY*.46:0,playerPos.z*follow-(mode==='terminal'?.89:atriumMode?1.1:0));
 if(debug){document.body.dataset.pos=JSON.stringify(playerPos); document.body.dataset.enemy=mode==='forest'?JSON.stringify(mob):''; document.body.dataset.drop=JSON.stringify(prize);}
 camera.position.set(target.x+9,13+(atriumMode?playerY*.62:0),target.z+15.59);camera.lookAt(target.x,target.y+.15,target.z);
}
async function boot(){
 try{state={...initial(),...JSON.parse(localStorage.getItem('everrich-webgpu-demo-v1')||'{}'),hp:5};}catch{state=initial()}
 const flags=new URLSearchParams(location.search);
 const r=new T.WebGPURenderer({antialias:!touchControl.matches,alpha:false,forceWebGL:flags.get('renderer')==='webgl'});
 r.onDeviceLost=(info)=>{
  console.warn('Graphics device unavailable',info.message);
  r.setAnimationLoop(null);
  if(r.backend.isWebGPUBackend&&!flags.has('renderer')){
   const next=new URL(location.href);next.searchParams.set('renderer','webgl');location.replace(next);
  }else{ui.loading.hidden=false;ui.loading.textContent='繪圖裝置已中斷，請重新整理頁面';}
 };
 await r.init();
 const fit=()=>{const w=ui.view.clientWidth,h=ui.view.clientHeight,aspect=w/h,half=aspect<.92?Math.min(13,6.1/aspect):Math.max(6.85,Math.min(11,8.7/aspect));camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();r.setPixelRatio(Math.min(devicePixelRatio||1,touchControl.matches?1.35:1.5));r.setSize(w,h);};
 ui.view.append(r.domElement);fit();addEventListener('resize',fit);const requested=flags.get('zone');start(requested==='terminal'?'terminal':requested==='atrium'&&!previousArt?'atrium':requested==='t1gates'?'t1gates':'plaza');
 backend=r.backend.isWebGPUBackend?'WebGPU':'WebGL 2';ui.renderer.textContent=backend;document.body.dataset.renderer=backend;
 let prev=performance.now();r.setAnimationLoop(now=>{tick(Math.min(.05,Math.max(0,(now-prev)/1000)));prev=now;r.render(scene,camera);});
 tick(0);r.render(scene,camera);ui.loading.hidden=true;
}
boot().catch(e=>{console.warn('3D renderer unavailable',e);ui.loading.textContent='這個瀏覽器沒有可用的 3D 繪圖支援。請在 Chrome、Edge 或 Safari 開啟試玩網址，並確認瀏覽器已開啟硬體加速。';document.body.dataset.renderer='unavailable'});
