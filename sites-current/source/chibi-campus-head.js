import {campusBob,campusLock} from './chibi-campus-bob.js';

// JRPG-style facial lines live on the curved face surface, not on protruding eye meshes.
export function dressCampusHead({T,top,ell,mesh,skin}){
 const center=1.111,halfH=.250,halfW=.243,halfZ=.231,originZ=.014;
 const pinch=y=>1-.20*Math.max(0,-y)**1.30;
 const head=new T.SphereGeometry(1,48,32);
 const pa=head.attributes.position;
 for(let i=0;i<pa.count;i++){
  const y=pa.getY(i);
  pa.setXYZ(i,pa.getX(i)*halfW*pinch(y),center+y*halfH,originZ+Math.sign(pa.getZ(i))*Math.abs(pa.getZ(i))**.83*halfZ);
 }
 head.computeVertexNormals();
 mesh(top,head,skin,0,0,0).name='Campus B · soft face';
 const faceZ=(x,y)=>{
  const f=(y-center)/halfH;
  return originZ+halfZ*Math.max(0,1-f*f-(x/(halfW*pinch(f)))**2)**.415;
 };
 function strip(name,color,start,end,limits,layer=.0025){
  const a=[],ind=[],width=26,rows=5;
  for(let i=0;i<=width;i++){
   const x=start+(end-start)*i/width,[lo,hi]=limits(x,i/width);
   for(let j=0;j<=rows;j++){
    const y=lo+(hi-lo)*j/rows;a.push(x,y,faceZ(x,y)+layer);
    if(i&&j){
     const n=i*(rows+1)+j,p=n-rows-1;ind.push(p-1,n-1,n,p-1,n,p);
    }
   }
  }
  const me=new T.BufferGeometry();me.setAttribute('position',new T.Float32BufferAttribute(a,3));me.setIndex(ind);me.computeVertexNormals();
  const surface=mesh(top,me,color,0,0,0);surface.name=name;surface.material.side=T.DoubleSide;return surface;
 }
 const hair=0x724839;
 // The swept side is tucked behind a modeled ear, not drawn over the cheek.
 for(const side of [-1,1]){
  const earX=side*.226,earY=1.060,earZ=.097;
  ell(top,0xffc6a3,earX,earY,earZ,.094,.133,.094);
  const rim=[];
  for(let n=0;n<=8;n++){
   const a=-.9+n/8*2.78,u=.027*Math.cos(a),v=.040*Math.sin(a);
   rim.push(new T.Vector3(earX+side*u,earY+v,earZ+.047*Math.sqrt(1-(u/.047)**2-(v/.0665)**2)+.0018));
  }
  mesh(top,new T.TubeGeometry(new T.CatmullRomCurve3(rim),12,.0028,5,false),0xe2a17e,0,0,0);
 }
 const hairMesh=(geometry,color,name)=>{
  const m=mesh(top,geometry,color,0,0,0);m.name='Campus hair · '+name;
  m.material.side=T.DoubleSide;m.material.roughness=.59;m.material.vertexColors=true;return m;
 };
 hairMesh(campusBob(T),hair,'swept short bob');
 const locks=[
  // B: layered broad crescent, starting back from the forehead.
  [0x745043,'main sweep',[[.072,1.352,.075,.003,.002],[.037,1.326,.158,.050,.018],[-.054,1.275,.231,.068,.025],[-.138,1.215,.233,.053,.021],[-.225,1.188,.173,.027,.012],[-.265,1.195,.115,.001,.001]]],
  [0x784f3f,'upper sweep',[[.092,1.358,.039,.003,.002],[.016,1.344,.115,.055,.016],[-.087,1.322,.175,.056,.025],[-.166,1.264,.189,.046,.022],[-.228,1.220,.164,.023,.015],[-.265,1.209,.113,.001,.001]]],
  [0x6b4538,'temple sweep',[[.050,1.339,.140,.001,.001],[-.035,1.290,.204,.043,.018],[-.126,1.217,.225,.051,.019],[-.205,1.168,.174,.034,.016],[-.263,1.152,.092,.001,.001]]],
  [0x6e4638,'right sweep',[[.104,1.348,.067,.003,.002],[.163,1.297,.155,.041,.017],[.217,1.215,.174,.041,.020],[.254,1.117,.124,.037,.017],[.252,1.017,.098,.033,.016],[.219,.951,.087,.001,.002]]],
 ];
 for(const [color,name,pts] of locks)hairMesh(campusLock(T,pts),color,name);
 // Rear sections exit around the jaw and turn slightly outward, not into a
 // straight helmet rim. Slightly asymmetric lengths trail behind the ear.
 for(const sign of [-1,1]){
  for(let i=0;i<3;i++){
   const z=.034-i*.093,p=.046+i*.042;
   hairMesh(campusLock(T,[
    [sign*(.185-i*.015),1.207-i*.010,z-.044,.003,.002],
    [sign*(.258-i*.009),1.090-i*.020,z-.017,.049,.021],
    [sign*(.262-i*.003),1.000-i*.030,z+.010,.040,.022],
    [sign*(.227-i*.022),.928-i*.022,z-.005,.024,.016],
    [sign*(.247-i*.016),.924-p*.20,z-.048,.001,.001],
   ]),i%2?0x654034:0x6c4739,sign<0?'left nape curl':'right nape curl');
  }
 }
 const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
 const eyeY=1.095;
 for(const side of [-1,1]){
  const cx=side*.100;
  const envelope=(x)=>{
   const u=(x-cx)*side/.058;
   const a=Math.max(0,1-u*u)**.68;
   const slant=u*.007;
   return [eyeY+slant-.039*a,eyeY+slant+.058*a];
  };
  strip('Campus eye · warm sclera',0xfff3e9,cx-.058,cx+.058,envelope);
  const pupil=cx-side*.006;
  for(const [name,c,rx,ry,cy,z] of [
   ['iris edge',0x462c28,.042,.056,eyeY+.006,.0039],
   ['amber iris',0xa66b46,.034,.050,eyeY+.003,.0051],
   ['pupil',0x3b2422,.022,.042,eyeY+.014,.0062],
   ['upper reflection',0xfff5df,.012,.017,eyeY+.038,.0072],
   ['lower reflection',0xffddd1,.008,.010,eyeY-.015,.0072],
  ]){
   const x0=pupil+(name==='upper reflection'?-.010:name==='lower reflection'?.012:0);
   strip('Campus eye · '+name,c,x0-rx,x0+rx,(x)=>{
    const [lo,hi]=envelope(x),h=ry*Math.sqrt(Math.max(0,1-((x-x0)/rx)**2));
    return [clamp(cy-h,lo+.001,hi-.001),clamp(cy+h,lo+.001,hi-.001)];
   },z);
  }
  strip('Campus eye · tapered upper lash',0x49302d,cx-.062,cx+.062,(x,t)=>{
   const [,hi]=envelope(x),w=Math.sin(Math.PI*t)**.60;
   const tail=Math.max(0,(x-cx)*side/.062)**6*.019;
   return [hi-.004*w+tail,hi+.012*w+tail];
  },.0084);
  strip('Campus eyelid · lower edge',0xb47165,cx-.052,cx+.052,(x,t)=>{
   const [lo]=envelope(x),w=.003*Math.sin(Math.PI*t);
   return [lo-w,lo+w/2];
  },.0036);
  strip('Campus brow · soft arch',0x744a3d,cx-.055,cx+.052,(x,t)=>{
   const arch=1.192+.019*Math.sin(Math.PI*t)+(x-cx)*side*.10,w=.014*Math.sin(Math.PI*t)**.68;
   return [arch-w*.50,arch+w*.50];
  },.0035);
  for(let i=0;i<3;i++){
   const x0=side*(.145+i*.014),yy=1.037+(i===1?.002:0);
   strip('Campus cheek · fine blush hatch',0xf2ac96,x0-.0025,x0+.0025,(_x,t)=>{
    const y=yy+t*.009,w=.0018*Math.sin(t*Math.PI);
    return [y-w,y+w];
   },.0035);
  }
 }
 strip('Campus nose · tiny painted mark',0xde9a80,-.009,.011,(_x,t)=>[1.051+.002*t,1.051+.006*Math.sin(Math.PI*t)+.002*t],.0036);
 strip('Campus smile · gentle curve',0xa75957,-.035,.035,(_x,t)=>{
  const y=1.009+.013*(2*t-1)**2;
  return [y-.0038*Math.sin(Math.PI*t),y+.002*Math.sin(Math.PI*t)];
 },.0036);
}
