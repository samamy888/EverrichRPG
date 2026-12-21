import {northBelts,northBeltSpeed,northGates,northPiers,northScale,northTreadMarkCount,northTreadMarkX} from './north-layout.js';

// Reference-inspired art, not an as-built architectural model. Shared
// geometries and per-bay instancing avoid submitting the whole 738 m at once.
export function buildNorth({T,g,scene,sign,backdropEnabled=false}){
 g.name='PHOTO · North 738m';
 scene.background=new T.Color(0xaec7d5);scene.fog=new T.Fog(0xaec7d5,40,94);
 const owned=new Set(),own=v=>(owned.add(v),v);
 const std=(color,opts={})=>own(new T.MeshStandardMaterial({color,roughness:.58,...opts}));
 const flat=(color,opts={})=>own(new T.MeshBasicMaterial({color,...opts}));
 const sr=(color,opacity)=>flat(color,{transparent:true,opacity,depthWrite:false});
 const cube=own(new T.BoxGeometry(1,1,1)),oval=own(new T.TorusGeometry(.66,.05,6,16));
 const mats={
  base:std(0x4e616c),floor:std(0x71808a,{roughness:.31,metalness:.10}),
  seam:std(0x526773),border:std(0xa7bbc5),frame:std(0xc3d1d5,{metalness:.39}),
  glass:sr(0xa3d4eb,.27),sky:flat(0xa7c6d8),outside:std(0x6f8793),
  shade:std(0xd8e4e6,{metalness:.26}),canopy:std(0xb6c5cd),cloud:std(0xe2e9e8),
  strip:flat(0xdfece8),halo:flat(0xfcf8dd),belt:std(0x384b59),
  glassRail:sr(0xcde8ed,.39),light:flat(0xbce5e9),
  seat:std(0xdce6e7),legs:std(0x4b6676),wood:std(0xac8c72),display:flat(0x264b66)
 };
 function sector(){
  const bins=new Map();
  return {put(key,x,y,z,sx,sy,sz,ry=0,rx=0,ring=false){
   const id=key+(ring?'@':'');if(!bins.has(id))bins.set(id,[]);bins.get(id).push([x,y,z,sx,sy,sz,ry,rx]);
  },finish(){
   const pivot=new T.Object3D();
   for(const [id,list] of bins){
    const ring=id.endsWith('@'),key=ring?id.slice(0,-1):id;
    const mesh=new T.InstancedMesh(ring?oval:cube,mats[key],list.length);
    for(let i=0;i<list.length;i++){
     const [x,y,z,sx,sy,sz,ry,rx]=list[i];pivot.position.set(x,y,z);pivot.scale.set(sx,sy,sz);pivot.rotation.set(rx,ry,0);pivot.updateMatrix();mesh.setMatrixAt(i,pivot.matrix);
    }
    mesh.computeBoundingSphere();g.add(mesh);
   }
  }};
 }
 const W=northScale.width,H=northScale.clearHeight,S=northScale.length/northPiers.length;
 for(const x of northPiers){
  const a=sector(),p=a.put;
  p('base',x,-.50,0,S,.97,W);
  p('floor',x,-.039,0,S-.009,.08,W-.025);
  for(let j=0;j<17;j++)p('seam',x,.006,-16+j*2,S-.024,.015,.026);
  for(let j=0;j<16;j++)p('seam',x-S/2+S*j/16,.008,0,.022,.016,W-.025);
  p('outside',x,-.65,-23,S,1.2,12);
  if(!backdropEnabled)p('sky',x,5.50,-32,S,15,.095);
  p('border',x,.17,-16.86,S,.36,.40);
  p('border',x,6.12,-16.88,S,.105,.20);
  p('canopy',x,H+.075,-12.4,S,.15,9.2); // underside is exactly y=13
  p('shade',x,H-.075,-7.9,S,.20,.23);
  for(let j=0;j<12;j++){
   const d=S/12,xx=x-S/2+j*d;
   p('frame',xx,H/2,-16.96,.10,H,.20);
   p('glass',xx+d/2,H/2,-16.94,d-.085,H-.42,.028);
   for(const y of [1.16,3.20,7.18,10.55])p('shade',xx+d/2,y,-17.39,d-.12,.085,.83);
   if(j%2===0){
    for(let k=0;k<5;k++){
     const z=-15.7+k*1.71,n=.60*Math.sin(k*.82+j*.46);
     p('cloud',xx+.45,H-.45+n*.22,z,2.3,.108,1.28,j%2?.18:-.16);
     p('halo',xx+.30,H-.55+n*.22,z,1.18,.86,1,.08,-Math.PI/2,true);
    }
   }
  }
  p('border',x,.12,16.89,S,.26,.18);
  a.finish();
 }
 // End frames close the model at x=−369 m and x=+369 m.
 const ends=sector();
 for(const x of [northScale.length/2,-northScale.length/2]){
  for(const z of [-10.0,10.0]){
   ends.put('frame',x,2.2,z,.10,4.4,13.8);
   ends.put('glass',x,H*.62,z,.044,H*.76,13.4);
  }
 }
 ends.finish();
 // Engineered approximate bays: real gate labels, illustrative spacing.
 for(const b of northGates){
  const a=sector(),p=a.put; mats['gate'+b.number]=std(b.tone,{metalness:.10,roughness:.42});
  p('gate'+b.number,b.x,1.3,-12.9,10.6,2.6,.32);
  p('gate'+b.number,b.x-4.5,1.94,-10.55,.28,3.9,4.9);
  p('gate'+b.number,b.x+4.5,1.94,-10.55,.28,3.9,4.9);
  p('gate'+b.number,b.x,3.94,-9.16,9.32,.33,1.90);
  p('display',b.x-2.2,2.71,-12.7,2.9,.75,.19);
  p('strip',b.x-2.2,2.72,-12.58,2.48,.074,.042);
  for(const x of [b.x-3.5,b.x+3.53]){
   p('wood',x,.43,-11.13,1.68,.80,.49);p('seat',x,.86,-11.13,1.76,.12,.59);
  }
  for(const xx of [b.x-13.2,b.x-9.30,b.x+10.4,b.x+14.4])for(const z of [-11.8,-8.9]){
   for(let j=0;j<4;j++){
    const x=xx+j*.63;p('seat',x,.47,z,.56,.13,.61);
    p('seat',x,.72,z-.235,.56,.46,.09,0,-.12);
    p('legs',x,.245,z,.055,.40,.57);
   }
   p('border',xx-1.02,.58,z,.24,1.16,.33);
   p('display',xx-1.02,.85,z+.186,.14,.23,.035);
  }
  a.finish();
  const face=sign(g,b.label+'　登機門',b.x,3.73,-8.13,5.1,'#352c45');face.scale.y=.62;
  sign(g,b.label,b.x,2.30,7.10,3.12,'#314f65');
 }
 const moving=[], marks=[];
 // Keep the movement legible even on renderers where the fine texture
 // scroll is hard to see. Draw the chevrons as actual moving tread marks.
 const markGeo=own(new T.BufferGeometry());
 markGeo.setAttribute('position',new T.Float32BufferAttribute([
  -.36,0,-.61, -.06,0,-.61, .49,0,0, -.36,0,-.61, .49,0,0, .16,0,0,
   .16,0,0, .49,0,0, -.06,0,.61, .16,0,0, -.06,0,.61, -.36,0,.61
 ],3));
 const markColors={1:flat(0xcbf2f0,{side:T.DoubleSide}),'-1':flat(0xf9e7bf,{side:T.DoubleSide})};
 const pivot=new T.Object3D();
 const updateMarks=(mesh,b,t)=>{
  pivot.position.z=(b.minZ+b.maxZ)*.5;pivot.position.y=.116;pivot.rotation.y=b.dir>0?0:Math.PI;
  for(let j=0;j<northTreadMarkCount;j++){
   pivot.position.x=northTreadMarkX(b,j,t);pivot.updateMatrix();mesh.setMatrixAt(j,pivot.matrix);
  }
  mesh.instanceMatrix.needsUpdate=true;
 };
 const treadGeometry=own(new T.PlaneGeometry(76,2.90));
 for(const dir of [-1,1]){
  const canvas=document.createElement('canvas');canvas.width=192;canvas.height=96;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#485969';ctx.fillRect(0,0,192,96);
  for(let i=1;i<16;i++){ctx.fillStyle=i%4?'#6a8190':'#768c99';ctx.fillRect(i*12,0,2,96);}
  const map=own(new T.CanvasTexture(canvas));map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.repeat.x=76/6;
  moving.push({dir,map});
  const tread=std(0xffffff,{map,roughness:.70});
  for(const b of northBelts.filter(b=>b.dir===dir)){
   const x=(b.minX+b.maxX)/2,z=(b.minZ+b.maxZ)/2;
   const a=sector(),p=a.put;p('belt',x,.042,z,76,.076,3.02);
   for(const rz of [b.minZ,b.maxZ]){
    p('glassRail',x,.44,rz,70.4,.69,.052);
    p('light',x,.798,rz,70.4,.046,.067);
    for(let j=0;j<=20;j++)p('legs',b.minX+2.8+3.52*j,.377,rz,.055,.76,.093);
   }
   a.finish();
   const m=new T.Mesh(treadGeometry,tread);m.rotation.x=-Math.PI/2;
   m.position.set(x,.089,z);g.add(m);
   const indicators=new T.InstancedMesh(markGeo,markColors[dir],northTreadMarkCount);
   indicators.name='NORTH · tread marks '+b.dir+' @ '+b.minX;
   indicators.instanceMatrix.setUsage(T.DynamicDrawUsage);
   // Fixed conservative bound covers every phase of the moving marks.
   indicators.boundingSphere=new T.Sphere(new T.Vector3(x,.116,z),39);
   updateMarks(indicators,b,0);g.add(indicators);marks.push({indicators,b,x});
  }
 }
 sign(g,'D11–D18　北登機廊廳',-346,4.14,-6.99,6.94,'#513c54');
 sign(g,'← 二航 D 區',-360,3.27,-1.97,5.3,'#304e68');
 sign(g,'D18　北廊末端',359.8,3.18,-7.71,5.5,'#392c47');
 return {animate(t,_dt,playerX){
  for(const {dir,map} of moving)map.offset.x=-dir*t*northBeltSpeed/6;
  for(const {indicators,b,x} of marks)if(!Number.isFinite(playerX)||Math.abs(playerX-x)<(b.maxX-b.minX)/2+75)updateMarks(indicators,b,t);
 },dispose(){
  g.traverse(o=>{
   if(o.isInstancedMesh)o.dispose();
   if(o.material?.map&&!owned.has(o.material)){o.material.map.dispose();o.material.dispose();o.geometry.dispose();}
  });
  for(const v of owned)v.dispose();
 }};
}
