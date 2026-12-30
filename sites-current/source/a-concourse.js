import {markSeat} from './engine/seat-interaction.js';
import {aStudy as a,aStairEnd} from './a-layout.js';

export function buildA({T,g,scene,box,disc,sphere,sign}){
 g.name='PHOTO · A concourse';
 scene.background=new T.Color(0xa8b8c7);scene.fog=null;
 const owned=new Set(),own=r=>(owned.add(r),r);
 const c=(...v)=>box(g,...v);
 const glass=own(new T.MeshBasicMaterial({color:0x9fbed2,transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false}));
 const plane=(w,h,material,x,y,z)=>{
  const o=new T.Mesh(own(new T.PlaneGeometry(w,h)),material);o.position.set(x,y,z);g.add(o);return o;
 };
 const beam=(color,a,b,r=.08)=>{
  const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p),m=p.clone().lerp(q,.5);
  const o=c(color,m.x,m.y,m.z,r,d.length(),r);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;
 };
 const z0=-a.width/2;
 // Rear half of the ceiling is modeled; near half is open in the game camera.
 c(0x596575,0,-.30,0,a.length,.58,a.width);
 const cv=document.createElement('canvas');cv.width=1640;cv.height=370;
 const ctx=cv.getContext('2d');ctx.fillStyle='#96918a';ctx.fillRect(0,0,1640,370);
 // A7 sample: shaded centre stone flanked by pale retail strips.
 for(const y of [0,304]){ctx.fillStyle='#d2c7b5';ctx.fillRect(0,y,282,66);}
 let seed=9207;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<6300;i++){ctx.fillStyle=i%3?'#c1cbd626':'#4a526d4a';ctx.fillRect(rand()*1640,rand()*370,1+rand()*3,1+rand()*2);}
 for(let x=15;x<1640;x+=56){ctx.fillStyle='#27374657';ctx.fillRect(x,0,1,370);}
 for(let z=22;z<370;z+=41){ctx.fillStyle='#31435345';ctx.fillRect(0,z,1640,1);}
 for(let i=0;i<12;i++){
  const x=52+i*135,glow=ctx.createRadialGradient(x,124,0,x,124,72);
  glow.addColorStop(0,'#6264d278');glow.addColorStop(1,'#5464b700');ctx.fillStyle=glow;ctx.fillRect(x-74,52,148,143);
 }
 const map=own(new T.CanvasTexture(cv));map.colorSpace=T.SRGBColorSpace;
 const floor=plane(a.length,a.width,own(new T.MeshStandardMaterial({map,roughness:.37,metalness:.12})),0,.012,0);
 floor.rotation.x=-Math.PI/2;
 c(0xb3b9b8,0,1.48,z0+.04,a.length,2.96,.25);
 for(let k=0;k<12;k++){
  const x=-21.08+k*3.83;
  const panel=c(0xe1d5bd,x,a.ceiling,-2.67,3.24,.17,3.47);
  panel.rotation.x=.11;
  c(0xd8e2e3,x,a.ceiling-.045,-1.11,3.24,.078,.13);
  c(0x7799e8,x+1.57,a.ceiling-.07,-2.65,.093,.052,3.49,true);
  c(0xe9ebdf,x,a.ceiling-.096,-4.30,3.05,.036,.15,true);
  c(0x68777d,x,1.44,z0+.18,.125,2.97,.32);
 }
 for(let i=0;i<6;i++){
  const x=-19.5+i*2.86;
  c(i%2?0x997f63:0x655a54,x,1.05,-4.23,2.56,1.75,.18);
  c(0xf8e0b0,x,2.44,-3.95,2.45,.071,.33,true);
  for(let j=0;j<3;j++){
   c(0x9b866f,x,.66+.48*j,-4.05,2.34,.08,.29);
   for(let k=0;k<5;k++)c(j%2?0xd6c8ac:0xb7aa8c,x-.86+k*.44,.82+j*.48,-3.99,.24,.24,.22);
  }
 }
 sign(g,'A 區候機廊',-17.2,2.56,-2.20,2.36,'#18345d');
 sign(g,'A7　候機區方向',-5.8,2.52,-2.88,2.53,'#1b3860');
 const information=new T.Group();information.position.set(-.9,0,2.35);g.add(information);
 disc(information,0x978570,0,.39,0,3.49,.73,1.15);
 disc(information,0xf7dfac,0,.78,0,3.55,.078,1.19,true);
 for(const x of [-1.12,1.12])box(information,0x7e817e,x,1.35,0,.071,1.31,.068);
 sign(information,'旅客服務',0,2.0,.08,2.52,'#3b4a57');
 // Reading the stair photograph: A1–A3 chairs below a raised approach,
 // black mullions, mixed dark and red seat rows, long recessed light strips.
 const L=a.maxLoungeX-a.minLoungeX,C=(a.minLoungeX+a.maxLoungeX)/2, y=-a.floorDrop;
 c(0xd0cec0,C,y-.24,(a.stairZ+a.loungeRear)/2,L,.47,a.loungeRear-a.stairZ);
 c(0x9ea9ae,C,y+.55,a.loungeRear,L,1.10,.20);
 const z1=a.loungeRear-.055;
 for(let i=0;i<12;i++){
  const x=a.minLoungeX+.75+i*L/12;
  c(0x364753,x,y+1.51,z1,.09,3.04,.16);
  if(i<11)plane(L/12-.105,1.94,glass,x+L/24,y+1.93,z1);
 }
 c(0xd4d5cc,C,y+2.99,a.loungeRear-1.17,L,.17,2.35);
 for(const off of [.56,1.39,2.06])c(0xfff5d8,C,y+2.884,a.loungeRear-off,L-.38,.037,.108,true);
 for(const x of [5.30,11.20,18.05])c(0x9ba6a5,x,y+1.36,a.loungeRear-2.1,.29,2.72,.36);
 for(let j=0;j<2;j++)for(const x of [12.75,16.65,19.29]){
  const z=8.92+j*2.13;
  for(let i=0;i<3;i++){
   const cx=x+(i-1)*.64,col=(j===0&&x!==16.65||j===1&&x===16.65)?0x994346:0x3b4248;
   markSeat(c(col,cx,y+.46,z,.56,.108,.63));
   const back=c(col,cx,y+.71,z-.23,.56,.44,.081);back.rotation.x=-.16;
   c(0x7c8a90,cx,y+.20,z,.068,.38,.53);
  }
 }
 for(let x=a.minLoungeX+.9;x<a.maxLoungeX-.55;x+=1.68)c(0x83939d,x,y+2.45,z1-.04,1.43,.44,.038);
 const photoSign=sign(g,'A1・A2・A3',16.9,y+2.25,a.loungeRear-.38,4.04,'#223c60');photoSign.scale.y=.71;
 // Split-level path. Match collision/foot height to tread layout.
 const dz=a.stairRun/a.steps;
 for(let i=0;i<a.steps;i++){
  const h=-a.floorDrop*(i+1)/a.steps;
  c(0x73818a,a.stairX,h-.15,a.stairZ+dz*(i+.50),2*a.stairHalf,.299,dz+.009);
  c(0xb8bbb1,a.stairX,h+.013,a.stairZ+dz*(i+.93),2*a.stairHalf,.031,.029);
 }
 for(const dx of [-a.stairHalf,a.stairHalf]){
  const x=a.stairX+dx;
  beam(0x7b6350,[x,.88,a.stairZ-.10],[x,y+.88,aStairEnd+.12],.083);
  for(let k=0;k<5;k++){
   const f=k*.25,h=y*f,z=a.stairZ+a.stairRun*f;
   beam(0x5a676e,[x,h-.01,z],[x,h+.86,z],.046);
  }
 }
 for(const [from,to] of [[a.minLoungeX,a.stairX-a.stairHalf],[a.stairX+a.stairHalf,a.maxLoungeX]]){
  const w=to-from,x=(from+to)/2;
  plane(w,.79,glass,x,.47,a.stairZ-.067);
  c(0x687e87,x,.91,a.stairZ-.066,w,.054,.058);
  c(0x61737c,x,.075,a.stairZ-.06,w,.061,.073);
  for(let xx=from+.12;xx<to;xx+=1.34)c(0x778a8f,xx,.47,a.stairZ-.052,.054,.87,.057);
 }
 sign(g,'A1–A3 候機室　↓',a.stairX,1.55,a.stairZ-.34,2.7,'#254777');
 return {dispose(){
  g.traverse(o=>{if(o.material?.map&&!owned.has(o.material)){o.material.map.dispose();o.material.dispose();o.geometry.dispose();}});
  for(const v of owned)v.dispose();
 }};
}
