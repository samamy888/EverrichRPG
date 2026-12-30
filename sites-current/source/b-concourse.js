import {longWing} from './airports/taoyuan-long-wings.js';
import {markSeat} from './engine/seat-interaction.js';
// Condensed fictional Terminal 1 B concourse. Public photo cues only.
export const bBounds=Object.freeze({minX:longWing.t1gates.range[0],maxX:longWing.t1gates.range[1],minZ:-4.05,maxZ:4.95});
export const belt=Object.freeze({minX:-9.9,maxX:9.9,minZ:-.88,maxZ:.56,speed:2.1});
export const bArrival={x:-18.5,z:3.71};
export const bBlocks=Object.freeze([
 {minX:-9.40,maxX:9.40,minZ:belt.minZ-.31,maxZ:belt.minZ},
 {minX:-9.40,maxX:9.40,minZ:belt.maxZ,maxZ:belt.maxZ+.31},
 {minX:-12.9,maxX:-10.8,minZ:-4.06,maxZ:-2.38},
 {minX:9.9,maxX:13.49,minZ:-4.06,maxZ:-2.29}
]);
export const bPoints=[
 {x:-12.12,z:2.55,id:'travel',target:'tpe-t1-departure-control',h:'回一航出境安檢大廳'},
 {x:11.75,z:-1.62,id:'lounge',h:'在候機椅休息'}
];
export const onBelt=({x,z})=>x>=belt.minX&&x<belt.maxX&&z>=belt.minZ&&z<=belt.maxZ;
export const bRailBlocks=(x,z)=>bBlocks.some(o=>x>o.minX&&x<o.maxX&&z>o.minZ&&z<o.maxZ);
export function buildB({T,g,scene,box,disc,sphere,sign,backdropEnabled=false}){
 g.name='PHOTO · t1 b concourse';
 const used=new Set(),use=x=>(used.add(x),x);
 const c=(color,x,y,z,w,h,d,e=false)=>box(g,color,x,y,z,w,h,d,e);
 const basic=(color,x={})=>use(new T.MeshBasicMaterial({color,...x}));
 const std=(color,x={})=>use(new T.MeshStandardMaterial({color,...x}));
 const mesh=(geometry,material,x,y,z)=>{
  const n=new T.Mesh(use(geometry),material);n.position.set(x,y,z);g.add(n);return n;
 };
 function paint(w,h,fn){
  const canv=document.createElement('canvas');canv.width=w;canv.height=h;fn(canv.getContext('2d'),w,h);
  const tex=use(new T.CanvasTexture(canv));tex.colorSpace=T.SRGBColorSpace;return tex;
 }
 function rect(a,x,y,w,h,color){a.fillStyle=color;a.fillRect(x,y,w,h);}
 let seed=4508;
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const floorMap=paint(1024,352,(a,w,h)=>{
  rect(a,0,0,w,h,'#9f9a90');
  // B5 commercial segment: dark centre and warm pale display edges.
  for(const y of [0,288])rect(a,w*.24,y,w*.24,64,'#d7c9b3');
  for(let i=0;i<9400;i++)rect(a,rand()*w,rand()*h,.65+rand()*2.2,.65+rand()*1.4,['#54626c56','#ebe9e06e','#b7bbb985'][i%3]);
  for(let i=0;i<14;i++){
   const x=i*77-13;rect(a,x,0,1,h,'#424d5940');
   if(i<13){const q=a.createRadialGradient(x+26,114,4,x+26,114,53);q.addColorStop(0,'#819fda72');q.addColorStop(1,'#819fda00');a.fillStyle=q;a.fillRect(x-28,61,107,108);}
  }
  rect(a,0,213,w,16,'#c0c5c6');rect(a,0,217,w,2,'#62728278');
  for(let j=0;j<7;j++)rect(a,76+j*153,222,48,2,'#e1dcaf');
 });
 const windowMap=backdropEnabled?null:paint(640,176,(a,w,h)=>{
  const q=a.createLinearGradient(0,0,0,h);q.addColorStop(0,'#8db1cc');q.addColorStop(.59,'#e9e6d8');q.addColorStop(1,'#93a2ad');a.fillStyle=q;a.fillRect(0,0,w,h);
  for(let i=0;i<18;i++){const k=5+rand()*16;rect(a,i*42,116-k,13+rand()*28,k,'#adb8be');}
  rect(a,0,118,w,26,'#aab7bf');rect(a,0,135,w,2,'#e1ddd2');
 });
 function flatFloor(w,h,mat,x,y,z){
  const o=mesh(new T.PlaneGeometry(w,h),mat,x,y,z);o.rotation.x=-Math.PI/2;return o;
 }
 const aluminum=std(0xc6cdd0,{metalness:.28,roughness:.48});
 function beam(x,y,z,x1,y1,z1,w=.11){
  const a=new T.Vector3(x,y,z),b=new T.Vector3(x1,y1,z1),d=b.clone().sub(a);
  const o=mesh(new T.BoxGeometry(w,d.length(),w),aluminum,x+d.x*.5,y+d.y*.5,z+d.z*.5);
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;
 }
 scene.background=new T.Color(0xaab9c4);scene.fog=null;
 c(0x60717b,0,-.35,.36,28.24,.65,10.2);
 flatFloor(28.2,10.15,std(0xf7f7f6,{map:floorMap,roughness:.49}),0,.006,.36).name='PHOTO · B terrazzo';
 const apertures=basic(0xeaf6ff,{map:windowMap});
 const glass=basic(0xa4c4dc,{opacity:.16,transparent:true,depthWrite:false,side:T.DoubleSide});
 for(let i=0;i<10;i++){
  const x=-12.58+2.80*i;
  if(!backdropEnabled)mesh(new T.PlaneGeometry(2.75,2.45),apertures,x,1.64,-4.55);
  mesh(new T.PlaneGeometry(2.75,2.25),glass,x,1.75,-4.40);
  c(0xbac6c8,x-1.40,1.72,-4.41,.096,2.86,.11);
  beam(x-1.13,.51,-4.22,x+.88,2.98,-4.22,.18);
  if(i%2!==0)beam(x+.88,.51,-4.22,x-1.10,2.98,-4.22,.17);
  c(0xd1d4cf,x,2.98,-3.56,2.77,.105,1.75);
  c(0x95bbed,x,2.91,-2.65,2.65,.041,.075,true);
  c(0xf7e8c6,x,2.91,-4.06,2.06,.030,.060,true);
 }
 // T1 3F B5-side public connecting corridor, 2019-09: low flat
 // soffit, warm vertical light strips and planted insets. Not B5 seating.
 // Keep these cues localized to the entry-side recessed strip; the window
 // wall, playable walking strip and existing belt are separate geometry.
 c(0xdcd3bb,-10.06,1.47,-4.36,5.56,2.93,.105);
 c(0xddd9cc,-10.07,2.96,-2.63,5.60,.13,3.35).name='T1 B5 · local flat soffit';
 for(const z of [-3.77,-2.52,-1.24]){
  c(0x939b95,-10.07,2.884,z,5.52,.037,.073);
  for(const x of [-12.03,-10.07,-8.11])
   c(0xf4e9ce,x,2.858,z,1.47,.025,.11,true).name='T1 B5 · linear lighting';
 }
 for(const z of [-2.28,-2.18])c(0xa5b3b7,-10.07,.011,z,5.59,.013,.026);
 for(const x of [-12.12,-10.05,-7.99]){
  c(0x666451,x,1.44,-4.275,.54,2.57,.12);
  for(let j=0;j<10;j++){
   const y=.32+j*.24;
   c([0x607858,0x587459,0x75916a][j%3],x+(j%2?.06:-.03),y,-4.185,.36,.245,.10);
  }
  c(0xffd996,x-.35,1.47,-4.23,.040,2.53,.044,true);
  c(0xffe6ab,x,2.97,-3.35,1.35,.034,.085,true);
 }
 c(0x9aabb2,0,3.01,-4.38,28.21,.145,.18);
 c(0x9aabb2,0,.43,-4.35,28.21,.130,.22);
 c(0x456472,(belt.minX+belt.maxX)*.5,.045,-.16,belt.maxX-belt.minX,.086,1.63);
 flatFloor(19.72,1.41,std(0x3a424d,{roughness:.86}),0,.091,-.16);
 const tread=c(0x67737d,0,.099,-.16,.038,.016,1.35);
 const strips=new T.InstancedMesh(tread.geometry,tread.material,76);
 g.remove(tread);g.add(strips);
 const row=new T.Matrix4(),phaseSpan=19.64,dx=phaseSpan/76;
 for(const edge of [belt.minZ-.05,belt.maxZ+.05]){
  c(0xb0b9bd,0,.079,edge,19.77,.097,.085);
  c(0x4a5960,0,.67,edge,18.78,.095,.085);
  mesh(new T.PlaneGeometry(18.7,.47),glass,0,.425,edge);
  for(let x=-9;x<=9;x+=1.8)c(0xaeb8be,x,.38,edge,.048,.62,.042);
 }
 for(const x of [-9.94,9.94]){
  c(0xb4bfc3,x,.061,-.16,.45,.101,1.57);
  c(0xe0be69,x+(x<0?.19:-.19),.113,-.16,.042,.012,1.45);
 }
 for(let i=0;i<3;i++){
  const x=-7.95+i*6.22;
  const head=c(0xd7e6e8,x,.110,-.16,.17,.009,.15);head.rotation.y=Math.PI/4;
 }
 // One waiting pod in the B6 photo palette, not a claimed gate placement.
 flatFloor(3.45,1.72,std(0x869ba9,{roughness:.83}),11.78,.016,-3.37);
 for(const x of [10.59,11.97,13.05]){
  c(0xf3dfbd,x,2.80,-3.55,.79,.035,.29,true);
  c(0xc4beb0,x,2.28,-4.13,.95,.46,.039);
 }
 for(const [start,count] of [[-12.55,3],[10.13,4]]){
  for(let i=0;i<count;i++){
   const x=start+i*.75;
   markSeat(c(start>0?0x586171:0x5b7482,x,.40,-3.11,.67,.120,.67));c(start>0?0x444c57:0x68848d,x,.64,-3.39,.67,.50,.074);
   c(0x66747a,x,.18,-3.12,.06,.36,.67);
  }
 }
 for(const x of [-10.68,11.9])c(0xb3bfc3,x,1.35,1.85,.075,2.7,.1);
 sign(g,'往一航出境安檢',-11.2,2.61,1.87,2.94,'#182e53');
 sign(g,'B 區候機',11.85,2.63,1.87,2.72,'#182e53');
 sign(g,'電動步道　往 B 區',-9.64,1.78,-1.56,3.0,'#233951');
 sign(g,'旁邊可步行',-9.73,.72,1.21,2.04,'#2d5361');
 return {reveal(){},animate(t){
  for(let i=0;i<76;i++){
   const offset=(i*dx+(t*belt.speed)%phaseSpan)%phaseSpan;
   strips.setMatrixAt(i,row.makeTranslation(offset-phaseSpan*.5,.098,-.16));
  }strips.instanceMatrix.needsUpdate=true;
 },dispose(){
  strips.dispose();
  g.traverse(o=>{if(o.material?.map&&!used.has(o.material)){o.material.map.dispose();o.material.dispose();o.geometry.dispose();}});
  for(const r of used)r.dispose();
 }};
}
