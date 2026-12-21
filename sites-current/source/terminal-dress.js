import {dressC5Street} from './airports/taoyuan-c5-street.js';
import {dressBeautyWalk} from './beauty-walk.js';
// Daylight art kit for the public-facing, fictional airport scenes.
// These profiles control art only. Routes and actual scale are not inferred.
const day={
 plaza:{name:'curbside canopy',stone:'#a5adaf',trim:0x8c9eac,accent:0x27465a,span:22,back:-5.65,up:4.48},
 t2hall:{name:'check-in grid',stone:'#bec7c9',trim:0xa0b4c0,accent:0x365c73,span:22,back:-5.62,up:5.35},
 transfer:{name:'skytrain platform',stone:'#b4bfc0',trim:0x7c929b,accent:0x377b7b,span:22,back:-5.76,up:4.19},
 t1hall:{name:'repeating timber ribs',stone:'#c7c1b4',trim:0xc7b69b,accent:0x3b5368,span:22,back:-5.63,up:5.15},
 t1gates:{name:'gate waiting bays',stone:'#b5bfbc',trim:0x98aeb9,accent:0x263e56,span:22,back:-5.65,up:4.45},
 gateWalk:{name:'cinema and window walk',stone:'#b7c4c6',trim:0x99abb4,accent:0x3d5769,span:30,back:-4.84,up:4.77},
 garden:{name:'terraced garden deck',stone:'#b9beb0',trim:0x8ea396,accent:0x365e50,span:22,back:-5.68,up:4.85},
 observation:{name:'wide window gallery',stone:'#b8c7ce',trim:0x9eb5c3,accent:0x496778,span:22,back:-5.67,up:4.22},
 dPier:{name:'stone and timber bays',stone:'#b7bfb9',trim:0xa69883,accent:0x455d57,span:22,back:-5.66,up:4.65},
 north:{name:'folded white canopy',stone:'#82919a',trim:0xbacbd4,accent:0x416b88,span:22,back:-5.68,up:5.36}
};
export function dressTerminal({T,g,scene,box,disc,sphere,sign,id,beautyArt=false,fullArt=false,c5Street=false,c5Gray=false,backdropEnabled=false}){
 const a=day[id];if(!a)return null;
 g.name='DAY · '+a.name;
 const live=new Set(),take=r=>(live.add(r),r);
 const mesh=(geo,mat,x,y,z)=>{
  const n=new T.Mesh(take(geo),mat);n.position.set(x,y,z);g.add(n);return n;
 };
 const p=(w,h,m,x,y,z)=>mesh(new T.PlaneGeometry(w,h),m,x,y,z);
 const m=(c,o={})=>take(new T.MeshStandardMaterial({color:c,...o}));
 const flat=(c,o={})=>take(new T.MeshBasicMaterial({color:c,...o}));
 let seed=17182+id.length*131;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function draw(w,h,fn){
  const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
  const map=take(new T.CanvasTexture(c));map.colorSpace=T.SRGBColorSpace;return map;
 }
 const fill=(c,color,points)=>{
  c.beginPath();c.fillStyle=color;c.moveTo(...points[0]);for(const pt of points.slice(1))c.lineTo(...pt);c.closePath();c.fill();
 };
 const outline=(c,y,color,width,pairs)=>{
  c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.moveTo(...pairs[0]);for(let i=1;i<pairs.length;i++)c.lineTo(...pairs[i]);c.stroke();
 };
 const outdoor=id==='plaza'||id==='observation';
 const rocky=draw(768,448,(c,w,h)=>{
  c.fillStyle=a.stone;c.fillRect(0,0,w,h);
  for(let i=0;i<6300;i++){
   c.fillStyle=['#47596738','#fcfaf79c','#838d8b63','#d9cabb72'][i%4];
   c.fillRect(rand()*w,rand()*h,.4+rand()*2.5,.4+rand()*1.8);
  }
  for(let i=38;i<w;i+=69){c.fillStyle='#50617142';c.fillRect(i,0,1,h);}
  for(let i=27;i<h;i+=65){c.fillStyle='#50617138';c.fillRect(0,i,w,1);}
  if(id==='plaza'){
   c.fillStyle='#67727a';c.fillRect(0,360,w,88);
   for(let k=0;k<12;k++){c.fillStyle='#e3e4de';c.fillRect(23+k*69,402,38,2);}
   c.fillStyle='#dcbe75';c.fillRect(0,362,w,3);
   for(let k=0;k<8;k++){c.fillStyle='#dce2de';c.fillRect(301+k*16,372,10,50);}
  }else if(id==='transfer'){
   c.fillStyle='#d4ba71';c.fillRect(0,121,w,9);
   for(let x=0;x<w;x+=7){c.fillStyle='#6d5c3860';c.fillRect(x,123,2,4);}
  }else{
   for(let i=-3;i<12;i++){
    const x=i*88;
    fill(c,'#ebf7ff49',[[x,18],[x+64,18],[x+249,308],[x+170,308]]);
    fill(c,'#4662743c',[[x+64,18],[x+75,18],[x+261,308],[x+249,308]]);
   }
   if(id!=='observation'&&id!=='garden'){
    const z=id==='gateWalk'?253:268;
    outline(c,z,'#657c8856',13,[[0,z+17],[w*.23,z+17],[w*.34,z],[w*.79,z],[w,z-10]]);
    outline(c,z,'#e1e8e478',2,[[0,z+14],[w*.23,z+14],[w*.34,z-3],[w*.79,z-3],[w,z-13]]);
   }
  }
 });
 const wide=id==='gateWalk';
 const surface=p(a.span-.06,wide?9.84:11.8,m(0xffffff,{map:rocky,roughness:.55,metalness:.04}),0,.008,0);surface.rotation.x=-Math.PI/2;surface.name='DAY · floor';
 const view=backdropEnabled?null:draw(880,220,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,h);
  grad.addColorStop(0,'#7daac6');grad.addColorStop(.60,'#d3e1e8');grad.addColorStop(1,'#adbfc4');c.fillStyle=grad;c.fillRect(0,0,w,h);
  for(let k=0;k<24;k++){c.fillStyle='#fcfdff75';c.beginPath();c.ellipse(rand()*w,14+rand()*96,14+rand()*93,2+rand()*9,0,0,2*Math.PI);c.fill();}
  for(let k=0;k<25;k++){const y=139-rand()*19;c.fillStyle=k%2?'#95a8b4':'#859da9';c.fillRect(k*37,y,24+rand()*21,147-y);}
  c.fillStyle='#7b8d96';c.fillRect(0,149,w,2);
  c.fillStyle='#889ba488';c.fillRect(0,159,w,29);
  for(let k=0;k<8;k++){c.fillStyle='#dadcce';c.fillRect(40+k*115,174,43,2);}
 });
 scene.background=new T.Color(0xb8cbd6);
 if(!backdropEnabled)p(a.span+15,8,flat(0xffffff,{map:view}),0,3.4,id==='observation'?-13:a.back-6.4).name='DAY · distant apron';
 const milky=flat(0xaed1eb,{opacity:.16,transparent:true,depthWrite:false});
 const blades=wide?14:10, width=(a.span-2)/blades;
 const mid=(3.22+a.up)/2;
 for(let k=0;k<blades;k++){
  const x=-(a.span-2)/2+k*width;
  if(!outdoor){
   p(width-.1,a.up-.22,milky,x+width/2,a.up*.5,a.back-.037);
   box(g,a.trim,x,a.up*.5,a.back,.081,a.up,.145);
   if(!wide&&id!=='observation')box(g,a.trim,x,mid,a.back+.19,.060,.031,.56);
  }
 }
 for(const y of [a.up,3.15])if(!outdoor)box(g,a.trim,0,y,a.back,a.span-1,.080,.13);
 function strut(x,y,z,xx,yy,zz,r,color){
  const start=new T.Vector3(x,y,z),d=new T.Vector3(xx-x,yy-y,zz-z);
  const n=mesh(new T.CylinderGeometry(r,r,d.length(),9),m(color,{roughness:.40,metalness:.2}),x+d.x/2,y+d.y/2,z+d.z/2);
  n.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
 }
 function rail(x,y,z,w){
  box(g,0x768c9a,x,y,z,w,.047,.055);
  for(let j=-1;j<=1;j++)box(g,0x8fa3ac,x+j*(w/2-.09),y/2,z,.049,y,.047);
 }
 function woodWall(x,z,w,h){
  const grain=draw(512,128,(c,W,H)=>{
   c.fillStyle='#ad8d6d';c.fillRect(0,0,W,H);
   for(let j=0;j<250;j++){c.fillStyle=j%2?'#d0b18f78':'#624b3d69';c.fillRect(rand()*W,rand()*H,1.5+rand()*2,10+rand()*H);}
   for(let j=0;j<W;j+=17){c.fillStyle='#785b47bb';c.fillRect(j,0,1,H);}
  });
  p(w,h,m(0xffffff,{map:grain,roughness:.78}),x,h*.5+.18,z);
 }
 function seat(x,z,color){
  box(g,color,x,.34,z,.60,.11,.57);box(g,color,x,.62,z-.23,.60,.51,.059);
  box(g,0x465864,x,.17,z,.036,.34,.57);
 }
 switch(id){
 case 'plaza':
  for(const x of [-9,-4.5,4.5,9]){
   strut(x,0,-4.93,x+.35,4.05,-4.6,.18,0xa5b1b9);
   strut(x+.35,3.4,-4.64,x+1.05,4.18,-3.46,.085,0xa4b0b9);
  }
  for(let j=0;j<9;j++)box(g,0xb8c4c9,0,4.18,-5.53+j*.23,21,.11,.16);
  for(let i=0;i<8;i++)disc(g,0x83959f,-8.9+2.54*i,.23,3.70,.12,.46,.12);
  box(g,0x375367,0,3.43,-5.21,19.2,.048,.15);break;
 case 't2hall':
  for(const x of [-8,-4,0,4,8]){
   strut(x,3.06,-4.96,x-.54,5.18,-5.22,.10,0x9cb0bc);
   strut(x,3.06,-4.96,x+.56,5.18,-5.22,.10,0x9cb0bc);
  }
  for(let i=0;i<7;i++)box(g,0xe5ecdf,0,a.up-.1,-5.64+i*.20,21,.085,.081);
  for(let i=0;i<8;i++){
   const x=i*2.66-9.31;
   strut(x,5.0,-5.28,x,6.56,-3.91,.075,0xbecfd5);
   strut(x,6.56,-3.91,x,6.08,-2.16,.065,0xacc3cb);
   strut(x,5.0,-5.28,x,6.08,-2.16,.052,0x829aa7);
   if(i<7){const skylight=p(2.55,1.7,milky,x+1.33,6.42,-3.08);skylight.rotation.x=-Math.PI/2+.27;}
  }
  box(g,0xb5c9d1,0,6.07,-2.16,20.45,.109,.086);
  for(const x of [-7.7,7.7]){
   box(g,0x233a4b,x,2.85,-4.52,2.90,.95,.13);
   for(let j=0;j<4;j++)box(g,0x9dc9d6,x,2.58+j*.18,-4.44,2.35,.021,.016,true);
  }break;
 case 'transfer':
  for(const x of [-6.9,-3.5,0,3.5,6.9]){
   box(g,0xbfcfd2,x,1.05,-3.51,.085,1.52,.04);
   box(g,0x718c9a,x,1.09,-3.47,.024,.80,.018);
  }
  for(let i=0;i<6;i++){
   box(g,0x6d8c95,i*3.65-9.15,3.83,-4.49,2.91,.11,.23);
   box(g,0xf3eed8,i*3.65-9.15,3.76,-4.48,2.59,.036,.14,true);
  }break;
 case 't1hall':
  for(let i=0;i<8;i++){
   const x=i*2.75-9.55;
   strut(x,3.80,-5.59,x,5.00,-4.82,.072,0xb7a087);
   strut(x,5.00,-4.82,x,4.66,-3.25,.072,0xb7a087);
  }
  for(let i=0;i<8;i++)box(g,0xc7ad89,0,4.92-i*.051,-5.29+i*.249,20.7,.095,.076);
  for(const x of [-5.4,5.4])box(g,0xf3d4a3,x,3.94,-3.85,3.5,.042,.08,true);
  break;
 case 't1gates':
  for(const [x,letter] of [[-5.4,'A'],[5.4,'B']]){
   box(g,a.accent,x,2.56,-4.86,2.26,.81,.2);
   sign(g,letter+' 區候機',x,2.56,-4.741,2.03,'#263e56');
   for(let k=0;k<3;k++)seat(x+(k-1)*.68,-4.43,0x6a8491);
  }
  for(let i=0;i<6;i++)box(g,0xe7edf1,i*3.56-8.8,4.21,-4.84,3.15,.049,.12,true);
  break;
 case 'gateWalk':
  if(c5Street)dressC5Street({T,g,box,sign,draw,p,m,gray:c5Gray});
  else if(beautyArt)dressBeautyWalk({T,g,box,disc,sign,draw,p,m,flat});
  for(const x of (c5Street?[-2,2,12]:[-12,-9,-2,2,12]))strut(x,2.95,-4.84,x+.3,4.76,-4.81,.069,0x8fa6b1);
  for(let i=beautyArt?2:0;i<7;i++)box(g,0xd8e8de,i*4-12,4.53,-4.27,2.85,.044,.13,true);
  for(let i=0;i<6;i++){
   const x=-5.79+i*.43;
   box(g,0x6a4c44,x,1.46,-4.12,.39,.62,.018);
   box(g,[0xd1ad80,0xad7271,0xe4bc81][i%3],x,1.46,-4.10,.33,.50,.01);
  }break;
 case 'garden':
  for(const x of [-4.5,4.5]){
   rail(x,1.19,-4.91,7.0);
   for(const z of [-3.5,0,3.4]){
    for(let k=0;k<4;k++){const a=k*1.57; sphere(g,k%2?0x7b925e:0xa4b981,x+Math.cos(a)*.4,.66+(k%2)*.12,z+Math.sin(a)*.31,.47,.40,.38);}
   }
  }
  for(let i=0;i<10;i++)box(g,0xb4a48b,i*2.08-9.36,4.55,-4.72,.080,.095,1.45);
  break;
 case 'observation':
  for(const x of [-7.5,7.5]){disc(g,0x718b9a,x,.39,-3.11,.10,.69,.10);box(g,0x3d5e75,x,.84,-3.11,.51,.21,.26);}
  break;
 case 'dPier':
  for(let i=0;i<10;i++){
   const x=i*2.1-9.45;
   const rib=box(g,0xb8b6ac,x,4.30,-4.15,2.53,.073,.094);
   rib.rotation.y=(i%2?1:-1)*.65;
  }
  if(!fullArt)for(const x of [-6,0,6]){
   woodWall(x,-4.92,3.55,2.66);
   box(g,0xc2b195,x,2.85,-4.79,3.67,.14,.16);
   box(g,0xffdaa2,x,2.75,-4.78,3.43,.025,.14,true);
  }
  break;
 case 'north':
  for(let i=0;i<9;i++){
   const x=i*2.42-9.68;
   const n=box(g,0xe0e9ec,x,4.88,-4.75,2.42,.125,1.28);n.rotation.z=i%2?.20:-.20;
   const light=box(g,0xdaebee,x,4.73,-4.53,1.7,.037,.15,true);light.rotation.z=i%2?.20:-.20;
  }
  for(const x of [-7.5,7.5]){
   strut(x,.01,-4.76,x+.31,4.83,-4.89,.09,0xb4c6cd);
   strut(x+.31,3.35,-4.82,x-.63,4.96,-4.88,.075,0xc2cfd3);
  }
  break;
 }
 return {animate(){},reveal(){},dispose(){g.traverse(o=>{if(o.material?.map&&!live.has(o.material)){o.material.map.dispose();o.material.dispose();o.geometry.dispose();}});for(const r of live)r.dispose();}};
}
