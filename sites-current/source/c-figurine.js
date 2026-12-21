import {wardrobeItem} from './paper-doll.js';
// Original miniatures for the opt-in C art study. No meshes from the legacy rig.
import {cHeight,cBeanFace} from './c-proportions.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const designs={
 male:{theme:'denim',coat:0x3c7783,edge:0x2f646e,skin:0xdfab85,hair:0x49382a,pants:0x466483,shoe:0x526e7b},
 'male-city':{theme:'suit',coat:0x3d4c62,edge:0x2e394d,skin:0xe5b38c,hair:0x312b30,pants:0x364252,shoe:0x403938},
 'male-trail':{theme:'trail',coat:0x607453,edge:0x475b43,skin:0xcb946c,hair:0x54402d,pants:0x9c7b52,shoe:0x564c42},
 'male-sport':{theme:'sport',coat:0xa15057,edge:0x793e51,skin:0xdfae85,hair:0x342f39,pants:0x45536a,shoe:0x786777},
 female:{theme:'long',coat:0x777eaa,edge:0x5d678e,skin:0xeab796,hair:0x4d3842,pants:0xa76e7a,shoe:0x66505a},
 'female-campus':{theme:'campus',coat:0xdbc5a0,edge:0xbca27d,skin:0xe8b992,hair:0x75462f,pants:0x394c69,shoe:0xeee3cb},
 'female-city':{theme:'office',coat:0xc5a891,edge:0x9e8075,skin:0xe8b18c,hair:0x433645,pants:0x595168,shoe:0x584754},
 'female-trip':{theme:'trip',coat:0x508e84,edge:0x36776e,skin:0xd5a07f,hair:0x684933,pants:0xb29b70,shoe:0x6f867d},
};
export const cLookIds=Object.freeze(Object.keys(designs));
const pi=Math.PI, clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const smooth=x=>(x=clamp(x),x*x*(3-2*x));
function curveY(keys,t,j){let i=keys.findIndex(x=>x[0]>=t);if(i<1)return keys[i===0?0:keys.length-1][j];const a=keys[i-1],b=keys[i]; const d=(t-a[0])/(b[0]-a[0]);return a[j]+(b[j]-a[j])*d;}
const N=64;
export function makeCFigurine(T,id){
 if(!cLookIds.includes(id))return null;
 const style=designs[id],theme=style.theme,campus=theme==='campus',long=theme==='long',office=theme==='office',trip=theme==='trip',sport=theme==='sport',city=theme==='suit',trail=theme==='trail';
 const female=id.startsWith('female'), skirts=campus||long, shorts=trip||sport;
 const root=new T.Group(),upper=new T.Group(),legs=[],arms=[];
 root.add(upper);root.name='C miniature · '+id;
 const m=(hex,rough=.78,extra={})=>new T.MeshStandardMaterial({color:hex,roughness:rough,...extra});
 const face=m(style.skin,.73,{emissive:campus?0xe2aa7d:0xc9936c,emissiveIntensity:.10}), ear=m(campus?0xe0a17f:0xd19675,.83);
 const blush=new T.MeshStandardMaterial({color:0xda9079,transparent:true,opacity:.29,roughness:.93,depthWrite:false});
 const dark=m(0x251914,.47), hairBrown=style.hair;
 const hair=m(0xffffff,.58,{vertexColors:true}), shade=new T.Color(hairBrown), gleam=new T.Color(campus?0xb68156:0x84624b);
 const cloth=m(style.coat,.87);
 const trim=m(style.edge,.89);
 const lining=m(campus?0x7594ab:0xe3d6b7,.89);
 const trousers=m(style.pants,.88), jeansShade=m(0x344e69,.89),cuff=m(0x7394ac,.88), skirtMat=m(style.pants,.86);
 const leather=m(campus?0xa36437:0x8d5a39,.67), stitched=m(campus?0xcb9160:0xb78354,.79), brass=m(0xd5a766,.42);
 const shoe=m(style.shoe,.72),sole=m(0xeee2c9,.83),rubber=m(0xbbad93,.92);
 function mesh(p,g,mat,x=0,y=0,z=0,name=''){
  const o=new T.Mesh(g,mat);o.position.set(x,y,z);o.name=name;p.add(o);return o;
 }
 function ell(p,mat,x,y,z,rx,ry,rz,name=''){
  const o=mesh(p,new T.SphereGeometry(1,26,18),mat,x,y,z,name);o.scale.set(rx,ry,rz);return o;
 }
 function box(p,mat,x,y,z,a,b,c,r=.012,name=''){return mesh(p,new RoundedBoxGeometry(a,b,c,4,r),mat,x,y,z,name);}
 function pipe(p,mat,pts,r,name=''){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),Math.max(12,pts.length*4),r,8),mat,0,0,0,name);}
 function surface(p,mat,n,h,fn,reverse=false,name=''){
  const xyz=[],vcs=[],f=[];
  for(let j=0;j<=h;j++)for(let i=0;i<=n;i++){
   const v=fn(j/h,i/n*2*pi-pi);xyz.push(...v.slice(0,3));if(v[3])vcs.push(...v[3].toArray());
   if(i&&j){const k=j*(n+1)+i;f.push(...(reverse?[k-n-2,k-1,k-n-1,k-n-1,k-1,k]:[k-n-2,k-n-1,k-1,k-n-1,k,k-1]));}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(f);if(vcs.length)g.setAttribute('color',new T.Float32BufferAttribute(vcs,3));g.computeVertexNormals();
  // Weld shading across the periodic corner without changing the shape.
  const a=g.attributes.normal;
  for(let i=0;i<=h;i++){const l=i*(n+1),r=l+n;const v=new T.Vector3().fromBufferAttribute(a,l).add(new T.Vector3().fromBufferAttribute(a,r)).normalize();a.setXYZ(l,v.x,v.y,v.z);a.setXYZ(r,v.x,v.y,v.z);}
  return mesh(p,g,mat,0,0,0,name);
 }
 function shell(p,mat,keys,opt={}){
  return surface(p,mat,opt.n??N,opt.h??42,(t,a)=>{
   const y=keys[0][0]+(keys.at(-1)[0]-keys[0][0])*t;
   const rx=curveY(keys,y,1),rz=curveY(keys,y,2);
   const s=Math.sin(a),c=Math.cos(a),pw=opt.p??.93, ripple=opt.wave?.(t,a)??0;
   return [(opt.cx?.(y)??0)+Math.sign(s)*Math.abs(s)**pw*(rx+ripple),y+(opt.hem?.(t,a)??0),(opt.cz?.(y)??0)+Math.sign(c)*Math.abs(c)**pw*(rz+ripple*.8)+(c>.7?(opt.ridge?.(Math.sign(s)*Math.abs(s)**pw*rx,y)??0):0)];
  },false,opt.name);
 }
 // Soft painted beans, a small molded nose and a quiet mouth.
 const fw=campus?.95:office?.91:long?.98:trail?1.06:city?.93:1;
 const hp=[[.908,.005,.018],[.925,.074,.096],[.95,.134,.144],[.991,.183,.172],[1.04,.224,.182],[1.101,.242,.190],[1.18,.242,.185],[1.251,.222,.174],[1.315,.166,.157],[1.37,.105,.116],[1.407,.004,.004]].map(([y,x,z])=>[y,x*fw,z]);
 const headDrop=female?.057:.049;
 const headStart=upper.children.length;
 // Shape the bridge and tip into the face instead of attaching a bead.
 const noseRidge=(x,y)=>{
  const tip=.050*Math.exp(-((Math.abs(x)/.018)**2.0)- (Math.abs(y-1.063)/.015)**1.7);
  const bridge=.010*Math.exp(-((Math.abs(x)/.020)**2.0)- (Math.abs(y-1.088)/.027)**2.0);
  return tip+bridge;
 };
 shell(upper,face,hp,{p:.89,n:132,h:86,ridge:noseRidge,name:'Carved solid head'});
 const neck=shell(upper,face,[[.803,.052,.047],[.829,.065,.058],[.873,.065,.060],[.909,.046,.050]],{cz:()=>-.017,name:'Neck'});
 const front=(x,y)=>{
  const rx=curveY(hp,y,1),rz=curveY(hp,y,2),s=clamp(Math.abs(x)/rx,0,.998)**(1/.89);
  return rz*(Math.sqrt(1-s*s)**.89);
 };
 for(const sign of [-1,1]){
  const x=sign*(campus?.216:.232);
  ell(upper,face,x,1.081,-.002,.043,.056,.033,'Rounded ear');
  ell(upper,ear,x+sign*.010,1.081,.025,.021,.032,.009,'Inset ear');
  const ex=sign*(female?.092:.086), ey=1.100;
  const eye=ell(upper,dark,ex,ey,front(ex,ey)+.002,female?.025:.023,female?.048:.044,.009,'Vertical painted eye');
  eye.rotation.y=sign*.24;eye.rotation.z=sign*(female?.055:.055);
  const lighterBrow=m(female?0x6a3c2e:0x594131,.78);
  const curve=(coords,offset)=>coords.map(([dx,y])=>{const x=ex+sign*dx;return [x,y,front(x,y)+offset];});
  const arch=female?[[-.029,1.166],[-.019,1.177],[.002,1.185],[.024,1.179],[.034,1.166]]:
   [[-.031,1.159],[-.018,1.169],[.003,1.177],[.029,1.179],[.037,1.174]];
  const outer=curve(arch,.003);
  pipe(upper,lighterBrow,outer,female?.0063:.008,'Carved brow expression');
  if(female){
   pipe(upper,dark,curve([[-.026,1.128],[-.017,1.141],[-.001,1.147],[.016,1.146],[.029,1.135]],.006),.0048,'Upper lash arc');
   pipe(upper,dark,curve([[.017,1.144],[.026,1.151],[.034,1.154]],.007),.0032,'Outer lash tip');
   pipe(upper,dark,curve([[.024,1.139],[.034,1.144],[.040,1.145]],.007),.0028,'Second lash tip');
  }
  const cheek=ell(upper,blush,sign*.124,1.061,front(sign*.124,1.061)-.001,.028,.011,.004,'Matte cheek wash');cheek.rotation.y=sign*.55;
 }
 const smile=female?[[-.042,1.023],[-.022,1.011],[0,1.008],[.021,1.011],[.041,1.029]]:
 [[-.035,1.024],[-.017,1.014],[0,1.012],[.018,1.015],[.036,1.027]];
 const mouth=smile.map(([x,y])=>[x,y,front(x,y)+.0035]);
 pipe(upper,m(female?0x98493c:0x8b4e3d,.82),mouth,female?.0047:.0038,'Painted expression');
 // Hair is one sculpted shell with coarse, intentionally understated flows.
 const cut=(campus||long)?[[-pi,2.62],[-1.92,2.61],[-1.39,2.50],[-1.02,2.05],[-.70,1.70],[-.26,1.45],[.10,1.26],[.43,1.17],[.71,1.38],[1.01,1.81],[1.41,2.23],[2.1,2.54],[pi,2.62]]:
 [[-pi,2.39],[-1.68,2.15],[-1.24,1.85],[-.90,1.45],[-.61,1.32],[-.22,1.44],[.04,1.52],[.37,1.31],[.63,1.27],[.93,1.48],[1.38,1.91],[2.23,2.24],[pi,2.39]];
 // Forehead-only curve for the long-haired model. Neck, silhouette, and
 // the hair hanging at either shoulder are evaluated as in the prior revision.
 const fringe=[[-1.05,2.02],[-.84,1.82],[-.62,1.67],[-.41,1.57],[-.19,1.51],[.035,1.44],[.23,1.39],[.41,1.43],[.60,1.57],[.80,1.83],[1.03,2.12]];
 function fringeArc(a){
  const i=fringe.findIndex(p=>p[0]>=a);
  if(i<=0)return fringe[i===0?0:fringe.length-1][1];
  const lo=fringe[i-1],hi=fringe[i],aa=fringe[Math.max(0,i-2)],bb=fringe[Math.min(fringe.length-1,i+1)];
  const span=hi[0]-lo[0],u=clamp((a-lo[0])/span),t2=u*u,t3=t2*u;
  const m0=(hi[1]-aa[1])/(hi[0]-aa[0]),m1=(bb[1]-lo[1])/(bb[0]-lo[0]);
  return (2*t3-3*t2+1)*lo[1]+(t3-2*t2+u)*span*m0+(-2*t3+3*t2)*hi[1]+(t3-t2)*span*m1;
 }
 surface(upper,hair,128,54,(t,a)=>{
  const u=Math.min(1,t/.91),fold=smooth((t-.91)/.09),back=smooth((Math.abs(a)-.80)/.65);
  const flow=a+(campus?.29:long?-.33:office?.14:trip?.24:city?-.36:trail?-.11:-.24)*Math.sin(pi*u)*Math.exp(-((a*a)/2.7));
  const phase=(campus?8:10)*(a+.26*Math.sin(pi*u))+.86*Math.sin(a*2+u);
  const rib=(.5+.5*Math.cos(phase))**2;
  const end=curveY(cut,a,1)+.038*Math.sin(phase)*(campus?.24+.76*back:1);
  const originalHem=end+(long?.08*Math.cos(a*3):office?-.10*Math.sin(a)**2:0);
  const frontBlend=long?1-smooth((Math.abs(a)-.64)/.37):0;
  const h=.003+u*(originalHem+(fringeArc(a)-originalHem)*frontBlend);
  const spread=long?smooth((Math.abs(a)-1.11)/1.04):0;
  const fall=spread*smooth((u-.51)/.49);
  const woven=.042*Math.sin(a*13+u*3)+.034*Math.cos(a*5-1.6*u);
  const r=Math.sin(h)**.89*(1-fall)+fall*(.72+.090*Math.cos(a*2+.8)+woven);
  const volume=(campus?.014:.015)*rib*smooth(u*4)*(1-frontBlend*.22*smooth((u-.38)/.55));
  let x=(campus?.061:-.064)*(1-u)**2+Math.sin(flow)*r*(.261+volume-.032*fold)+.044*fall*Math.cos(a*1.18);
  let z=-.006+Math.cos(flow)*r*(.214+volume-.031*fold)-fall*(.045+.155*Math.abs(Math.sin(a))**2);
  let y=(campus?1.174:1.181)+(campus?.300:trail?.332:city?.264:sport?.269:.295)*Math.cos(h)-.011*back*u+.020*fold-.332*fall+fall*(.019*Math.cos(a*6+1.7)+.022*Math.cos(a*17));
  if(long){
   // Stretch the hair surface itself forward at the shoulder, instead of
   // placing a separate lock across the cheek or over the cardigan.
   const droop=smooth((u-.62)/.38);
   const left=.60*Math.exp(-(((a+1.48)/.40)**2))*droop;
   const right=.82*Math.exp(-(((a-1.43)/.43)**2))*droop;
   const tip=left+right,dir=right>left?1:-1;
   x=x*(1-tip)+dir*(.212-.022*smooth((u-.83)/.17)+.016*Math.sin(5*a))*tip;
   y=y*(1-tip)+(.749+.097*(1-u)+.020*(dir<0)+.018*Math.sin(8*a)+fold*.020)*tip;
   z=z*(1-tip)+(.173+.027*smooth((u-.83)/.17)-fold*.021)*tip;
  }
  const c=shade.clone().lerp(gleam,.08+.17*rib+.24*smooth((u-.13)/.35)*(1-smooth((u-.61)/.32))).multiplyScalar(1-.20*fold);
  return [x,y,z,c];
 },true,long?'Long back-length carved hairstyle':'One-piece carved hairstyle');
 if(campus)pipe(upper,brass,[[-.187,1.186,.157],[-.205,1.160,.146],[-.215,1.133,.142]],.008,'Hair barrette');
 if(city){
  // Center each lens opening on the actual eye. The old ring was
  // higher and shorter than the eye introduced by the face update.
  const rim=m(0x524a45,.54),cx=.086,cy=1.100,rx=.055,ry=.060;
  for(const t of [-1,1]){
   const pts=Array.from({length:25},(_,i)=>{
    const a=i*pi/12;const x=t*cx+rx*Math.cos(a),y=cy+ry*Math.sin(a);
    return [x,y,front(x,y)+.019];
   });
   pipe(upper,rim,pts,.0034,'Fine oval frame');
   const x=t*.138,y=1.110;
   pipe(upper,rim,[[x,y,front(x,y)+.020],[t*.180,1.116,.171],[t*.217,1.112,.093],[t*.238,1.101,.024]],.0035,'Glasses arm');
  }
  const bpts=[[-.034,1.117],[-.017,1.127],[0,1.130],[.017,1.127],[.034,1.117]];
  pipe(upper,rim,bpts.map(([x,y])=>[x,y,front(x,y)+.020]),.0035,'Glasses bridge');
 }
 if(sport){
  const cap=m(0xa54b4f,.80),peak=m(0xcb7574,.83);
  ell(upper,cap,0,1.356,-.035,.266,.135,.220,'Fabric cap crown');
  ell(upper,peak,0,1.324,.174,.180,.022,.136,'Swept peak').rotation.x=-.12;
  ell(upper,cap,0,1.487,-.032,.021,.009,.019,'Cap button');
 }
 if(trail){
  const band=m(0x889174);
  shell(upper,band,[[1.235,.243,.172],[1.253,.255,.178],[1.276,.258,.183]],{cz:()=>-.009,name:'Trail jersey head band'});
 }
 if(long){
  for(const [i,dx] of [[0,-.181],[1,-.192]])pipe(upper,m(0x93b7d2,.69,{emissive:0x779bb8,emissiveIntensity:.07}),[[dx,1.198-i*.014,.161],[dx-.025,1.159-i*.016,.133]],.0065,'Pair of hair clips');
 }
 if(office||trip){
  const base=m(hairBrown,.66);
  if(office){
   ell(upper,base,-.107,1.108,-.199,.125,.108,.083,'Low rolled bun').rotation.z=-.33;
   for(const t of [-1,1])ell(upper,brass,t*.220,1.045,.020,.016,.024,.014,'Stud earrings');
  }else{
   ell(upper,base,.163,1.215,-.248,.103,.166,.113,'High side ponytail').rotation.z=.47;
   ell(upper,m(0xcd8b70),.131,1.279,-.185,.062,.021,.070,'Ponytail tie').rotation.z=.4;
  }
 }
 const head=new T.Group();head.name='C · lowered head without resizing'; 
 for(const part of upper.children.slice(headStart)){if(part!==neck)head.add(part);}
 head.position.y=-headDrop;upper.add(head);
 const shirtStart=upper.children.length;
 const clothProfile=campus?
 [[.455,.151,.122],[.470,.181,.134],[.51,.186,.135],[.65,.194,.144],[.736,.209,.146],[.788,.195,.129],[.822,.140,.094],[.844,.057,.049]]:
 [[.423,.154,.123],[.444,.188,.140],[.516,.198,.146],[.651,.217,.158],[.756,.220,.141],[.805,.182,.105],[.845,.063,.051]];
 shell(upper,cloth,clothProfile,{p:.73,cz:()=>-.013,name:campus?'Rounded knit cardigan':'Molded denim jacket'});
 if(!campus)pipe(upper,trim,[[-.157,.476,.067],[-.102,.472,.125],[.0,.473,.134],[.102,.472,.125],[.157,.476,.067]],.007,'Soft jacket hem stitch');
 if(campus){
  box(upper,lining,0,.698,.136,.133,.212,.036,.014,'Blue blouse');
  pipe(upper,lining,[[-.101,.804,.074],[-.064,.757,.147],[0,.781,.155],[.064,.757,.147],[.101,.804,.074]],.011,'Blouse collar');
  for(const y of [.532,.582,.633])ell(upper,brass,.015,y,.153,.009,.009,.004);
  pipe(upper,trim,[[.128,.579,.122],[.142,.557,.130],[.158,.549,.116]],.006);
 }else{
  pipe(upper,trim,[[-.121,.793,.092],[-.074,.751,.139],[0,.768,.150],[.074,.751,.139],[.121,.793,.092]],.015,'Folded jacket collar');
  pipe(upper,lining,[[0,.747,.148],[.004,.643,.155],[.006,.530,.152],[.004,.480,.142]],.008,'Zipper');
  ell(upper,brass,.004,.700,.158,.013,.011,.006);
  box(upper,cuff,.110,.657,.135,.103,.061,.023,.014,'Top-stitched pocket');
  pipe(upper,trim,[[-.150,.580,.124],[-.105,.565,.141],[-.067,.565,.145]],.006);
 }
 if(city||office){
  const lapel=m(city?0x60728a:0xd8c3ad,.85);
  for(const t of [-1,1])pipe(upper,lapel,[[t*.122,.796,.106],[t*.101,.725,.160],[t*.061,.624,.172]],.015,'Tailored wide lapels');
  if(city)box(upper,m(0x9e6865),0,.670,.165,.037,.135,.017,.008,'Neat tie');
 }
 if(trail||trip){
  const web=m(trail?0xb99c6e:0xd3ac86);
  for(const t of [-1,1])pipe(upper,web,[[t*.158,.764,.122],[t*.151,.681,.145],[t*.142,.578,.141],[t*.134,.505,.129]],.013,'Backpack shoulder straps');
 }
 if(sport){
  const chalk=m(0xe8c5ab,.84);
  for(const t of [-1,1])pipe(upper,chalk,[[t*.127,.782,.110],[t*.166,.739,.124],[t*.177,.684,.125]],.008,'Sport shoulder piping');
 }
 const oldShirt=upper.children.slice(shirtStart).filter(o=>o.name!=='Backpack shoulder straps');
 const defaultBagParts=upper.children.slice(shirtStart).filter(o=>o.name==='Backpack shoulder straps');
 const bagStart=upper.children.length;
 // Strap follows front and back; luggage sits beside the hip, not floating in front.
 const sign=campus?-1:1;
 const strand=pts=>pts.map(([x,y,z])=>[x*sign,y,z]);
 const leatherPath=strand([[-.169,.797,.089],[-.130,.754,.157],[-.065,.663,.175],[.046,.568,.170],[.154,.488,.132],[.217,.451,.083],[.230,.465,-.120],[.090,.575,-.169],[-.059,.693,-.166],[-.171,.800,-.094],[-.169,.816,.006],[-.169,.797,.089]]);
 if(!trail&&!trip)pipe(upper,leather,leatherPath,.015,'Stitched shoulder strap');
 const bag=new T.Group();upper.add(bag);bag.position.set(sign*.214,.462,.056);bag.rotation.z=sign*.16;
 box(bag,leather,0,0,0,campus?.203:.238,.183,.108,.035,'Rounded travel satchel');
 box(bag,stitched,0,.031,.047,campus?.192:.225,.109,.027,.016,'Fold-over flap');
 ell(bag,brass,0,-.011,.061,.016,.019,.006,'Bag clasp');
 if(trail||trip){
  bag.visible=false;
  const pack=m(trail?0x675a44:0xa46a4b,.75);
  box(upper,pack,0,.608,-.199,.309,.334,.223,.051,'Rounded travel backpack');
  box(upper,stitched,0,.598,-.321,.239,.126,.040,.019,'Backpack flap');
  pipe(upper,pack,[[-.053,.771,-.234],[0,.804,-.246],[.053,.770,-.234]],.012,'Carry handle');
 }else if(city||office){bag.position.z=-.035;bag.rotation.z=sign*.09;}
 defaultBagParts.push(...upper.children.slice(bagStart).filter(o=>o.visible));
 const skirt=new T.Group();root.add(skirt);skirt.name='C · sculpted pleated skirt';
 if(campus){
  shell(skirt,skirtMat,[[.283,.246,.169],[.297,.246,.169],[.335,.228,.160],[.422,.187,.148],[.478,.156,.133],[.491,.153,.129]],{h:46,n:144,p:.94,name:'Molded knife pleats',
   wave:(t,a)=>.014*(1-t)*Math.sin(12*a)+.003*(1-t)*Math.sin(24*a),hem:(t,a)=>.006*(1-t)**7*Math.cos(12*a)});
  shell(skirt,m(0x33435c),[[.448,.160,.132],[.461,.161,.136],[.480,.157,.135]],{name:'Waistband'});
 }else if(long){
  shell(skirt,skirtMat,[[.122,.253,.176],[.139,.258,.177],[.236,.234,.163],[.356,.189,.149],[.469,.152,.127],[.487,.146,.124]],{h:45,n:128,p:.93,wave:(q,a)=>.012*(1-q)*Math.cos(9*a),name:'Ankle-length dress with soft folds'});
  shell(skirt,m(0x875561),[[.140,.256,.178],[.154,.255,.177],[.170,.249,.176]],{name:'Woven long-skirt hem'});
 }else shell(root,trousers,[[.408,.131,.105],[.430,.177,.126],[.476,.182,.128],[.492,.148,.122]],{p:.79,name:'Denim hips'});
 for(const s of [-1,1]){
  const arm=new T.Group();arm.position.set(s*.208,.758,-.009);arm.rotation.z=s*.14;upper.add(arm);arms.push(arm);
  const lean=(y)=>s*.075*smooth((-y-.015)/.225);
  shell(arm,cloth,[[-.260,.026,.034],[-.243,.053,.049],[-.190,.063,.058],[-.117,.071,.067],[-.047,.079,.072],[.015,.074,.067],[.061,.022,.024]],{cx:lean,p:.84,name:'Rounded sleeve'});
  shell(arm,trim,[[-.253,.048,.044],[-.240,.057,.053],[-.218,.057,.052]],{cx:lean,name:'Cuff'});
  ell(arm,face,s*.076,-.280,.003,.049,.057,.040,'Mitten hand');
  ell(arm,face,s*.049,-.276,.033,.026,.031,.024,'Thumb');
  const leg=new T.Group();leg.position.set(s*(campus?.090:.103),.463,.005);root.add(leg);legs.push(leg);
  if(campus||long||shorts){
   shell(leg,face,[[-.366,.042,.039],[-.313,.052,.043],[-.233,.051,.048],[-.166,.058,.055],[-.061,.065,.067],[.023,.054,.055]],{cx:y=>s*.010*smooth(-y/.38),cz:y=>.008*Math.sin(pi*clamp((-y)/.37)),name:'Round tapered leg'});
   shell(leg,sole,[[-.401,.055,.053],[-.343,.055,.052],[-.326,.055,.051]],{name:'Ankle sock'});
   if(shorts) shell(leg,trousers,[[-.227,.068,.067],[-.214,.081,.075],[-.165,.084,.079],[-.066,.092,.091],[.017,.071,.071]],{name:'Rounded travel shorts'});
   if(sport)pipe(leg,lining,[[s*.073,-.196,.046],[s*.084,-.117,.043],[s*.084,-.035,.040]],.006,'Training shorts edge');

  }else{
   if(office)shell(leg,trousers,[[-.387,.078,.078],[-.370,.098,.089],[-.306,.108,.090],[-.207,.102,.082],[-.101,.097,.077],[.010,.082,.083]],{p:.79,name:'Wide tailored trouser leg'});
   else shell(leg,trousers,[[-.382,.065,.067],[-.341,.084,.075],[-.262,.083,.071],[-.193,.089,.078],[-.111,.087,.080],[-.027,.096,.087],[.025,.074,.071]],{p:.80,cx:y=>s*.012*smooth(-y/.38),name:'Rounded cuff jeans'});
   if(theme==='denim')shell(leg,cuff,[[-.379,.084,.079],[-.352,.089,.082],[-.336,.086,.078]],{p:.82,cx:()=>s*.012,name:'Rolled denim cuff'});
   if(theme==='denim'||city)pipe(leg,jeansShade,[[s*.078,-.06,.034],[s*.090,-.165,.033],[s*.084,-.252,.032],[s*.087,-.333,.041]],.005,'Denim side seam');
   if(trail)box(leg,m(0x8a704e),s*.082,-.147,.014,.068,.110,.115,.023,'Cargo pocket');
  }
  const fw=campus?.153:office?.162:city?.168:.175;
  box(leg,rubber,0,-.435,.055,fw,.038,.244,.017,'Rounded rubber outsole');
  box(leg,sole,0,-.415,.055,fw+.004,.035,.245,.017,'Separate midsole');
  box(leg,shoe,0,-.387,.059,fw-.010,.069,.232,.029,'Rounded shoe upper');
  ell(leg,shoe,0,-.369,.012,fw*.43,.037,.075,'Heel cup');
  for(const z of [.067,.087,.106]){
   pipe(leg,campus?m(0xc0a98f):lining,[[-.037,-.359,z],[0,-.350,z],[.037,-.359,z]],.0035,'Shoe lace');
  }
 }
 // Wearables live on the same joints and go through the same proportion
 // bake as the base model. A trial swaps meshes, never avatar geometry.
 const capPieces=head.children.filter(o=>/Fabric cap|Swept peak|Cap button|head band/.test(o.name));
 const cap=new T.Group();head.add(cap);cap.name='Paper doll cap';
 const capCloth=m(0x496f85),capAccent=m(0xffe3b1);
 ell(cap,capCloth,0,1.356,-.038,.279,.133,.239,'Cap crown');
 ell(cap,capCloth,0,1.323,.176,.214,.022,.146,'Shaped visor').rotation.x=-.12;
 box(cap,capAccent,0,1.402,.177,.091,.047,.020,.008,'Canvas badge');
 const wideHat=new T.Group();head.add(wideHat);wideHat.name='Paper doll wide hat';
 shell(wideHat,m(0xf5a54d),[[1.352,.345,.308],[1.365,.356,.315],[1.379,.339,.299]],{cz:()=>-.019,name:'Sun hat brim'});
 ell(wideHat,m(0xef813a),0,1.397,-.026,.272,.124,.234,'Sun hat crown');
 shell(wideHat,m(0x964437),[[1.382,.272,.239],[1.407,.274,.236],[1.424,.269,.230]],{cz:()=>-.025,name:'Woven hat ribbon'});
 const bomber=new T.Group();upper.add(bomber);bomber.name='Paper doll bomber';
 const topM=m(0x577d66),bandM=m(0x35483f),zip=m(0xe7b07a);
 shell(bomber,topM,[[.466,.159,.129],[.488,.194,.145],[.522,.215,.162],[.643,.226,.168],[.739,.222,.154],[.792,.184,.127],[.816,.103,.076],[.841,.070,.057]],{p:.78,cz:()=>-.010,name:'Bomber body'});
 shell(bomber,bandM,[[.457,.164,.133],[.484,.185,.145],[.507,.200,.149]],{p:.78,name:'Ribbed hem'});
 shell(bomber,bandM,[[.797,.130,.088],[.820,.106,.075],[.841,.077,.062]],{cz:()=>-.006,name:'Ribbed collar'});
 pipe(bomber,bandM,[[0,.506,.152],[0,.594,.168],[0,.697,.169],[0,.771,.138],[0,.813,.096]],.009,'Front opening');
 box(bomber,zip,0,.737,.158,.024,.035,.015,.005,'Zipper pull');
 for(const a of [-1,1])pipe(bomber,bandM,[[a*.112,.540,.145],[a*.143,.573,.141],[a*.165,.601,.126]],.008,'Inset welt pocket');
 const sleeveParts=[],stockSleeves=[];
 for(const [i,arm] of arms.entries()){
  const d=i===0?-1:1;
  stockSleeves.push(...arm.children.filter(o=>o.name==='Rounded sleeve'||o.name==='Cuff'));
  const sleeve=new T.Group();arm.add(sleeve);sleeveParts.push(sleeve);
  shell(sleeve,topM,[[-.253,.043,.039],[-.221,.061,.058],[-.144,.077,.072],[-.075,.080,.080],[-.022,.084,.077],[.026,.073,.069],[.065,.030,.032]],{cx:y=>d*.075*smooth((-y-.015)/.225),p:.80,name:'Roomy bomber sleeve'});
  shell(sleeve,bandM,[[-.252,.050,.043],[-.232,.056,.052],[-.213,.057,.052]],{cx:y=>d*.075*smooth((-y-.015)/.225),name:'Ribbed cuff'});
 }
 const shoulder=new T.Group();upper.add(shoulder);shoulder.name='Paper doll camera bag';
 const bagM=m(0xbe8c58),webM=m(0x694320);
 pipe(shoulder,webM,[[-.162,.808,-.075],[-.166,.820,.025],[-.147,.752,.149],[-.085,.671,.174],[.011,.602,.176],[.119,.514,.165],[.218,.448,.107],[.245,.454,-.082],[.122,.551,-.172],[-.057,.692,-.164],[-.162,.808,-.075]],.014,'Adjustable woven strap');
 const pouch=new T.Group();shoulder.add(pouch);pouch.position.set(.234,.46,.059);pouch.rotation.z=.17;
 box(pouch,bagM,0,0,0,.198,.179,.133,.030,'Camera pouch');
 box(pouch,webM,0,.051,.046,.193,.073,.064,.017,'Camera pouch flap');
 box(pouch,bagM,0,-.025,.068,.154,.064,.025,.012,'Pouch front pocket');
 box(pouch,zip,0,.013,.082,.034,.025,.012,.005,'Brass clasp');
 const baseLegWear=legs.flatMap(leg=>leg.children.filter(o=>/tapered leg|Ankle sock|travel shorts|shorts edge|tailored trouser|cuff jeans|denim cuff|side seam|Cargo pocket/i.test(o.name)));
 const pantsM=m(0x698298),pantsHem=m(0x456075);
 const pantsParts=legs.map(leg=>{
  const layer=new T.Group();leg.add(layer);layer.name='Paper doll travel trousers';
  shell(layer,pantsM,[[-.386,.063,.066],[-.348,.081,.076],[-.250,.089,.080],[-.134,.095,.085],[-.023,.097,.090],[.025,.079,.082]],{p:.82,name:'Travel trouser leg'});
  shell(layer,pantsHem,[[-.387,.064,.068],[-.359,.076,.078],[-.351,.079,.077]],{p:.82,name:'Bound trouser cuff'});
  return layer;
 });
 const wristParts=arms.map((arm,index)=>{
  const layer=new T.Group(),side=index===0?-1:1;
  layer.name=index===1?'Paper doll left wrist':'Paper doll right wrist';arm.add(layer);
  layer.position.set(side*.071,-.259,.009);
  const band=m(index===1?0x6dbfaf:0x455c78),dial=m(index===1?0xb5e9d9:0xffe3b1);
  shell(layer,band,[[-.013,.047,.047],[-.009,.051,.050],[.012,.049,.048],[.016,.044,.044]],{p:.85,name:'Travel wrist band'});
  box(layer,dial,0,0,.048,.047,.032,.018,.009,'Wrist ornament');
  return layer;
 });
 const shoeColors=legs.flatMap(leg=>leg.children.filter(o=>['Rounded shoe upper','Heel cup','Shoe lace','Rounded rubber outsole'].includes(o.name)));
 const baseSocks=baseLegWear.filter(o=>o.name==='Ankle sock');
 const hipsGarment=root.children.filter(o=>o.name==='Denim hips');
 const baseBottom=[...baseLegWear.filter(o=>o.name!=='Ankle sock'),...hipsGarment];
 const baseShoes=[...shoeColors,...legs.flatMap(leg=>leg.children.filter(o=>o.name==='Separate midsole'))];
 const cotton=m(0xf4e5d0,.92),cottonEdge=m(0xe0ccb1,.91),shortCotton=m(0xe1d1bd,.94);
 const tank=new T.Group();tank.name='Starter underwear tank';upper.add(tank);
 shell(tank,face,[[.464,.113,.083],[.497,.154,.105],[.645,.157,.106],[.745,.179,.105],[.791,.154,.091],[.829,.085,.057],[.846,.051,.044]],{p:.86,cz:()=>-.010,name:'Bare shoulders'});
 shell(tank,cotton,[[.459,.142,.108],[.485,.157,.115],[.586,.165,.120],[.696,.176,.128],[.752,.163,.110],[.778,.128,.090]],{p:.76,cz:()=>-.009,name:'Opaque cream undershirt'});
 shell(tank,cottonEdge,[[.461,.145,.111],[.470,.151,.116],[.482,.155,.116]],{p:.76,name:'Undershirt hem'});
 for(const d of [-1,1])pipe(tank,cotton,[[d*.093,.758,.090],[d*.100,.790,.078],[d*.108,.815,.032],[d*.112,.806,-.021],[d*.099,.778,-.072]],.026,'Undershirt shoulder strap');
 const bareArms=arms.map((arm,i)=>shell(arm,face,[[-.281,.034,.031],[-.242,.042,.038],[-.170,.047,.043],[-.082,.054,.051],[-.028,.059,.056],[.024,.056,.051],[.049,.023,.024]],{p:.91,cx:y=>(i===0?-1:1)*.075*smooth((-y-.015)/.225),name:'Bare arm'}));
 const boxerWaist=shell(root,shortCotton,[[.416,.134,.102],[.439,.164,.115],[.477,.167,.118],[.493,.149,.112]],{p:.84,name:'Starter underwear opaque waistband'});
 const boxers=[],bareLegs=[],bareFeet=[];
 for(const [i,leg] of legs.entries()){
  const d=i===0?-1:1;
  boxers.push(shell(leg,shortCotton,[[-.169,.063,.064],[-.154,.071,.069],[-.092,.076,.073],[-.017,.078,.075],[.024,.070,.070]],{p:.89,name:'Starter underwear opaque shorts'}));
  bareLegs.push(shell(leg,face,[[-.404,.037,.039],[-.349,.042,.042],[-.280,.049,.044],[-.202,.050,.046],[-.106,.059,.051],[.020,.055,.050]],{cx:y=>d*.009*smooth(-y/.38),name:'Bare lower leg'}));
  bareFeet.push(ell(leg,face,0,-.406,.037,.059,.048,.102,'Bare foot'));
 }
 const dyed=[];
 const capture=(parts,mat,which)=>parts.forEach(part=>part.traverse(o=>{if(o.isMesh&&o.material===mat)dyed.push([o,which]);}));
 capture([bomber,...sleeveParts],topM,'top');capture([bomber,...sleeveParts],bandM,'top-accent');
 capture([shoulder],bagM,'bag');capture([shoulder],webM,'bag-accent');
 capture(pantsParts,pantsM,'bottom');capture(pantsParts,pantsHem,'bottom-accent');
 for(const o of shoeColors){o.material=o.material.clone();o.userData.baseOutfitColor=o.material.color.getHex();}
 const pad=ell(root,new T.MeshBasicMaterial({color:0x273538,transparent:true,opacity:.22,depthWrite:false}),0,.012,.004,.350,.009,.230,'Soft support shadow');
 // Bake the approved proportions in bind pose. Leave the named nodes,
 // material colors, hair mesh and animation joints intact.
 root.updateMatrixWorld(true);
 const old=new Map();const hp0=new T.Vector3();
 root.traverse(o=>old.set(o,o.matrixWorld.clone()));
 const inv=new T.Matrix4(),v=new T.Vector3();
 for(const [o,was] of old){
  if(o===root)continue;
  hp0.setFromMatrixPosition(was);
  hp0.y=cHeight(hp0.y);
  o.position.copy(o.parent.worldToLocal(hp0));
  o.updateWorldMatrix(false,false);
  if(!o.isMesh)continue;
  inv.copy(o.matrixWorld).invert();
  const pts=o.geometry.attributes.position;
  const onHead=o.parent===head;
  const isShoe=o.parent && legs.includes(o.parent) && /shoe|sole|lace|Heel/i.test(o.name);
  for(let i=0;i<pts.count;i++){
   v.fromBufferAttribute(pts,i).applyMatrix4(was);
   if(onHead){v.x*=1.08;v.z*=1.07;}
   else if(isShoe){const x=o.parent.position.x;v.x=x+(v.x-x)*1.1;}
   v.y=cHeight(v.y);
   v.applyMatrix4(inv);pts.setXYZ(i,v.x,v.y,v.z);
  }
  pts.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingBox();o.geometry.computeBoundingSphere();
 }
 // Keep the rubber sole at its idle floor height during the support
 // phase, then clear the floor as that shoe swings forward.
 const soles=legs.map(leg=>{
  const part=leg.getObjectByName('Rounded rubber outsole');
  const {min,max}=part.geometry.boundingBox;
  return {y:part.position.y+min.y,z0:part.position.z+min.z,z1:part.position.z+max.z};
 });
 function pose(gait){
  const amount=(gait.amount??0)*(gait.motion??1);
  const s=Math.cos((gait.phase??0))*amount;
  upper.position.y=gait.bob*.55;upper.rotation.z=s*.022;
  for(const [i,side] of [-1,1].entries()){
   const cycle=((gait.phase??0)/(2*pi)+.25+i*.5)%1;
   const support=cycle<.5, f=(cycle%.5)*2;
   // Contact foot sweeps backwards as the avatar advances; the other
   // foot lifts visibly instead of both shoes sliding along the floor.
   const stride=support?1-f*2:-Math.cos(pi*f);
   const swing=support?0:Math.sin(pi*f);
   const leg=legs[i],arm=arms[i],sole=soles[i];
   const pitch=-(long?.34:campus?.43:.49)*stride*amount;
   const sn=Math.sin(pitch),cs=Math.cos(pitch);
   leg.rotation.x=pitch;
   leg.position.z=.005+(long?.032:.049)*stride*amount;
   leg.position.y=cHeight(.463)+sole.y*(1-cs)+Math.max(sole.z0*sn,sole.z1*sn)+swing*amount*(long?.058:.092);
   arm.rotation.x=.36*stride*amount;arm.rotation.z=side*(.14+Math.abs(s)*.08);
  }
  skirt.rotation.z=s*.042;skirt.rotation.y=s*.103;skirt.position.y=gait.bob*.36;
  pad.scale.x=.350+Math.abs(s)*.02;
 }
 let outfitKey;
 function dress({head:hat,top,bottom,feet,leftHand,rightHand,bag,starterKit=false}={}){
  const key=[starterKit,hat,top,bottom,feet,leftHand,rightHand,bag].join('|');
  if(key===outfitKey)return;
  outfitKey=key;
  const original=(slot,item)=>item==='starter:'+id+':'+slot;
  const aftermarket=item=>item?.startsWith('starter:')?null:wardrobeItem(item);
  const jacket=aftermarket(top),pants=aftermarket(bottom),shoes=aftermarket(feet),pack=aftermarket(bag);
  const stockTop=starterKit?original('top',top):!jacket;
  const stockBottom=starterKit?original('bottom',bottom):!pants;
  const stockFeet=starterKit?original('feet',feet):!shoes;
  const stockBag=starterKit?original('bag',bag):!pack;
  const base=(parts,show)=>parts.forEach(part=>{part.visible=show;});
  cap.visible=hat==='harbor-cap';wideHat.visible=hat==='hat';
  base(capPieces,starterKit?original('head',hat):!hat);
  bomber.visible=!!jacket;base(sleeveParts,!!jacket);
  base([...oldShirt,...stockSleeves],stockTop);tank.visible=!stockTop&&!jacket;base(bareArms,tank.visible);
  base(pantsParts,!!pants);
  if(starterKit){base(baseBottom,stockBottom);base(baseSocks,stockFeet&&stockBottom);}
  else{base(baseLegWear,!pants);base(hipsGarment,true);}
  skirt.visible=stockBottom;
  const undressedBottom=starterKit&&!stockBottom&&!pants;
  boxerWaist.visible=undressedBottom;base(boxers,undressedBottom);base(bareLegs,undressedBottom);
  base(baseShoes,stockFeet||!!shoes);base(bareFeet,starterKit&&!stockFeet&&!shoes);
  wristParts[1].visible=!!wardrobeItem(leftHand);wristParts[0].visible=!!wardrobeItem(rightHand);
  shoulder.visible=!!pack;base(defaultBagParts,stockBag);
  for(const [o,which] of dyed){
   const product=which.startsWith('top')?jacket:which.startsWith('bottom')?pants:pack;
   if(product)o.material.color.setHex(which.endsWith('-accent')?product.accent:product.color);
  }
  for(const o of shoeColors){
   const color=!shoes?o.userData.baseOutfitColor:o.name==='Shoe lace'?shoes.accent:o.name==='Rounded rubber outsole'?0x9d9a94:shoes.color;
   // The preview factory can run without the final Toon conversion too.
   o.material.color.setHex(color);
  }
 }
 dress();
 return {root,upper,head,headDrop,legs,arms,pose,dress};
}
