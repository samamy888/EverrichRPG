import { buildRetailFrontage } from './t2-retail.js';
// A: daylight terminal and warm retail. C: violet twilight confined to the
// fictional mirror world. Game coordinates and interaction points stay put.
export function installArt({T,g,scene,box,sphere,disc,sign,mode,photoRoute=false,mirrorRefined=false,retailRebuild=false,photoT2=false}){
 g.name=mode==='terminal'?'A · Terminal daylight':'C · Grove blue hour';
 const resources=new Set();
 const own=o=>(resources.add(o),o);
 const material=(color,extras={})=>own(new T.MeshStandardMaterial({color,...extras}));
 const basic=(color,extras={})=>own(new T.MeshBasicMaterial({color,...extras}));
 function add(geo,mat,x,y,z){
  const m=new T.Mesh(own(geo),mat);m.position.set(x,y,z);g.add(m);return m;
 }
 function texture(w,h,paint){
  const c=document.createElement('canvas');c.width=w;c.height=h;
  paint(c.getContext('2d'),w,h);
  const t=own(new T.CanvasTexture(c));t.colorSpace=T.SRGBColorSpace;return t;
 }
 let seed=92142;
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 const painting=(a,b,values)=>{const d=a.createLinearGradient(0,0,0,b);for(const [n,c] of values)d.addColorStop(n,c);return d;};
 const patch=(a,color,...p)=>{a.fillStyle=color;a.beginPath();a.moveTo(...p[0]);for(const v of p.slice(1))a.lineTo(...v);a.closePath();a.fill();};
 const plane=(w,h,mat,x,y,z)=>add(new T.PlaneGeometry(w,h),mat,x,y,z);
 const floor=(w,h,mat,x,y,z)=>{const n=plane(w,h,mat,x,y,z);n.rotation.x=-Math.PI/2;return n;};
 const ellipse=(a,x,y,rx,ry,c)=>{a.fillStyle=c;a.beginPath();a.ellipse(x,y,rx,ry,0,0,2*Math.PI);a.fill();};
 const ybeam=(x,y,z,xx,yy,zz,r=0.13,color=0xa6bac9)=>{
  const a=new T.Vector3(x,y,z),b=new T.Vector3(xx,yy,zz),d=b.clone().sub(a),m=own(new T.CylinderGeometry(r*.8,r,d.length(),10));
  const n=new T.Mesh(m,material(color,{metalness:.38,roughness:.47}));
  n.position.copy(a.addScaledVector(d,.5));n.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());g.add(n);
 };
 let animate=()=>{}, reveal=()=>{};
 if(mode==='terminal'){
  scene.background=new T.Color(0xb5c9d6);
  const stone=texture(1280,800,(c,w,h)=>{
   c.fillStyle=photoT2?'#aeb3b4':retailRebuild?'#bec9cb':'#a9b4b9';c.fillRect(0,0,w,h);
   for(let i=0;i<17000;i++){
    c.fillStyle=['#58697345','#e7e9e997','#dfd2ba69','#788b9960','#f5f4ed9c'][i%5];
    c.fillRect(random()*w,random()*h,1+random()*3.3,1+random()*1.9);
   }
   if(!photoT2){
   c.beginPath();c.moveTo(-90,554);c.bezierCurveTo(360,490,309,265,600,286);c.bezierCurveTo(911,310,990,421,1350,169);
   c.strokeStyle='#c9d3d6';c.lineWidth=110;c.stroke();c.strokeStyle='#768996';c.lineWidth=70;c.stroke();c.strokeStyle='#bcc6cb';c.lineWidth=3;c.stroke();
   }
   for(let x=0;x<w;x+=128){c.fillStyle='#51657431';c.fillRect(x,0,1.5,h);}
   for(let y=0;y<h;y+=100){c.fillStyle='#51657431';c.fillRect(0,y,w,1.5);}
   if(retailRebuild&&!photoT2){
    for(const y of [359,391]){
     c.fillStyle='#536c7e64';c.fillRect(22,y,w-44,3);
     c.fillStyle='#e7f3f5a0';c.fillRect(22,y+3,w-44,2);
    }
    for(let i=0;i<8;i++){
     const x=75+i*160;patch(c,'#4865777a',[x,366],[x+12,375],[x,384],[x+4,375]);
    }
    for(const [left,width] of [[240,339],[759,313]]){
     c.strokeStyle='#8b745d84';c.lineWidth=3;c.strokeRect(left,119,width,155);
     c.strokeStyle='#f1d5a69c';c.lineWidth=1;c.strokeRect(left+5,124,width-10,145);
    }
   }
   for(let i=0;i<12;i++){
    const x=i*124-310;patch(c,'#eef7ff36',[x,45],[x+91,45],[x+330,420],[x+238,420]);
    patch(c,'#4b65763b',[x+91,45],[x+107,45],[x+346,420],[x+330,420]);
   }
   for(const x of [420,910]){const a=c.createRadialGradient(x,221,12,x,221,177);a.addColorStop(0,'#edc2996b');a.addColorStop(1,'#edc29900');c.fillStyle=a;c.fillRect(x-177,44,354,354);}
  });
  floor(21.6,14.0,material(0xffffff,{map:stone,roughness:.55,metalness:.06}),0,.008,0).name='A · daylight terrazzo';
  if(photoT2){
   const carpet=texture(512,256,(c,w,h)=>{
    c.fillStyle='#657480';c.fillRect(0,0,w,h);
    for(let k=0;k<1850;k++){
     c.fillStyle=['#a8a59e52','#26394164','#c2c4bd22','#6f808878'][k%4];
     const x=random()*w,y=random()*h,dx=3+random()*19,dy=1+random()*7;
     ellipse(c,x,y,dx*.59,dy*.77,c.fillStyle);
    }
    c.fillStyle='#bfc1b9';c.fillRect(0,0,w,2);c.fillRect(0,h-2,w,2);
   });
   floor(4.31,2.60,material(0xffffff,{map:carpet,roughness:.95}),-3.62,.016,2.83).name='T2 · blue-grey display carpet';
  }
  const horizon=texture(960,256,(c,w,h)=>{
   c.fillStyle=painting(c,h,[[0,'#719fbf'],[.55,'#bdd7e3'],[.7,'#d7e4e6'],[1,'#9daab3']]);c.fillRect(0,0,w,h);
   for(let i=0;i<20;i++)ellipse(c,random()*w,12+random()*110,28+random()*133,3+random()*8,'#f9f8ef57');
   for(let i=0;i<31;i++){const j=8+random()*20;c.fillStyle=i%2?'#91aab5':'#a7bac3';c.fillRect(i*34,173-j,22+random()*23,j+2);}
   c.fillStyle='#697d8b';c.fillRect(0,182,w,3);
  });
  plane(37,8,basic(0xffffff,{map:horizon}),0,3.7,-14).name='A · airport horizon';
  // Extend the same glass line above the old storefront height; keep the
  // near side cut away so the walking area stays readable.
  const clear=basic(0xaad6ee,{transparent:true,opacity:.12,depthWrite:false});
  for(let i=0;i<10;i++){
   const x=-10+i*2;
   box(g,0x677989,x,4.48,-6.51,.105,2.12,.15);
   plane(1.94,2.06,clear,x+1,4.49,-6.54);
   box(g,0x9aabb4,x+1,5.48,-5.57,.06,.13,1.96);
  }
  box(g,0x879eae,0,5.48,-6.51,20,.14,.18);
  box(g,0xc3d2d9,0,4.23,-6.50,20,.044,.10);
  for(const x of [-8.7,-.8,8.6]){
   ybeam(x,3.4,-5.98,x-.76,5.51,-6.61);ybeam(x,3.63,-5.98,x+.97,5.51,-6.47);
  }
  for(let j=0;j<11;j++)box(g,j%2?0xe2c6a5:0xb59a81,-4.1,2.39,-4.13+j*.083,5.76,.032,.041);
  for(let i=0;i<3;i++){
   const x=-5.6+i*1.57;
   box(g,0xa28663,x,2.10,-4.01,.028,.54,.028);
   sphere(g,0xffde9a,x,1.84,-4.01,.21,.18,.21,true);
  }
  // Amber lighting is expressed locally by emissive geometry and an
  // authored floor pool, rather than by costly per-fixture shadow maps.
  for(const x of [2.43,6.96]){
   disc(g,0x725f55,x,.82,-4.09,.39,.065,.34);
   for(let j=0;j<5;j++){
    const x1=x+(j-2)*.13,y=1.06+(j%3)*.13;
    ybeam(x,.84,-4.09,x1,y,-4.08,.018,0x607e57);
    sphere(g,[0xeae4d2,0xd0a0b8,0xf2d8cd][j%3],x1,y,-4.06,.16,.11,.126);
   }
  }
  if(photoRoute){
   // Distinct storefront thresholds and warm soffits without a full ceiling
   // in the camera's path. Keep the player-side edge open.
   if(retailRebuild)buildRetailFrontage({T,g,box,disc,sign,own,add,photoT2});
   else for(const [x,w] of [[-4.1,5.42],[4.7,4.86]]){
    box(g,0x8d7561,x,2.98,-4.81,w,.16,1.58);
    box(g,0xf3e2c7,x,2.86,-4.33,w-.12,.042,.10,true);
    for(const edge of [-1,1])box(g,0xaa8b64,x+edge*w*.5,1.41,-4.14,.082,2.83,.11);
   }
   const polish=texture(512,128,(c,w,h)=>{
    const r=c.createRadialGradient(w*.5,h*.48,0,w*.5,h*.48,h*.49);
    r.addColorStop(0,'#ffe4b571');r.addColorStop(1,'#ffe4b500');
    c.scale(3.8,1);c.translate(-188,0);c.fillStyle=r;c.fillRect(0,0,w,h);
   });
   const smear=basic(0xffffff,{map:polish,transparent:true,depthWrite:false});
   for(const x of [-4.0,4.7])floor(3.55,1.92,smear,x,.014,-2.50);
  }
  const outline=(w,h,r)=>{
   const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h-r);s.quadraticCurveTo(w/2,h,w/2-r,h);s.lineTo(-w/2+r,h);s.quadraticCurveTo(-w/2,h,-w/2,h-r);s.lineTo(-w/2,0);return s;
  };
  const gold=material(0xb78855,{metalness:.36,roughness:.29});
  add(new T.ShapeGeometry(outline(1.54,2.00,.66)),gold,4.7,.84,-4.31);
  const surface=texture(400,520,(c,w,h)=>{
   c.fillStyle=painting(c,h,[[0,'#d7e9eb'],[.38,'#b5c5c0'],[.7,'#ded3ba'],[1,'#9ca7a5']]);c.fillRect(0,0,w,h);
   patch(c,'#f5ffff54',[20,0],[91,0],[276,h],[228,h]);
   patch(c,'#e2f5ff34',[121,0],[146,0],[329,h],[310,h]);
   for(let i=0;i<8;i++){const x=180+i*28;ellipse(c,x,210+Math.sin(i*.62)*93,30,14,'#616f5b20');}
  });
  const dream=texture(400,520,(c,w,h)=>{
   c.fillStyle=painting(c,h,[[0,'#1e2246'],[.43,'#564b88'],[.61,'#bb9ad1'],[1,'#292540']]);c.fillRect(0,0,w,h);
   const glow=c.createRadialGradient(205,220,2,205,220,170);glow.addColorStop(0,'#f2c7ed');glow.addColorStop(1,'#ba94f000');c.fillStyle=glow;c.fillRect(0,0,w,h);
   patch(c,'#cbafd29e',[84,h],[204,290],[222,278],[263,318],[155,411],[350,h]);
   for(let i=0;i<11;i++){
    const x=i*41,hh=150+random()*290,edge=i<3||i>6;
    patch(c,edge?'#24223c':'#554570',[x-11,h],[x-3,h-hh],[x+9,h-hh-11],[x+15,h]);
    for(let j=0;j<4;j++)ellipse(c,x+random()*36-18,h-hh+(j-1)*26,17+random()*35,10+random()*14,edge?'#26233e':'#574978');
   }
  });
  function face(tex,z,options={}){
   const geo=new T.ShapeGeometry(outline(1.43,1.91,.63));
   const pos=geo.attributes.position,uv=geo.attributes.uv;
   for(let i=0;i<uv.count;i++)uv.setXY(i,pos.getX(i)/1.43+.5,pos.getY(i)/1.91);
   return add(geo,basic(0xffffff,{map:tex,...options}),4.7,.88,z);
  }
  const mirror=face(surface,-4.294), magic=face(dream,-4.285,mirrorRefined?{transparent:true,opacity:0,depthWrite:false}:{});
  mirror.name='A · normal mirror';magic.name='C · mirror glimpse';magic.visible=false;
  if(!mirrorRefined){reveal=active=>{magic.visible=active;};}
  else{
   magic.renderOrder=1;
   const traceTex=texture(400,520,(c,w,h)=>{
    for(let j=0;j<17;j++){const u=(j%7)*36,v=(j%5)*18;
     ellipse(c,102+u,165+v+Math.sin(j)*29,13+j%4*4,4+j%3*3,'#34304860');}
   });
   const fogTex=texture(400,520,(c,w,h)=>{
    for(let i=0;i<5;i++){const x=37+i*76,y=300+(i%2)*40;
     const mist=c.createRadialGradient(x,y,2,x,y,91);
     mist.addColorStop(0,'#dcc3f29f');mist.addColorStop(.60,'#c0ace84c');mist.addColorStop(1,'#c0ace800');
     c.fillStyle=mist;c.fillRect(x-91,y-91,182,182);}
   });
   const options={transparent:true,opacity:0,depthWrite:false};
   const trace=face(traceTex,-4.282,options),fog=face(fogTex,-4.278,options);
   trace.renderOrder=2;fog.renderOrder=3;trace.visible=fog.visible=false;
   trace.name='C · mirror moving leaves';fog.name='C · mirror drift';
   let age=0,active=false;
   const ramp=(x,from,to)=>{const q=Math.max(0,Math.min(1,(x-from)/(to-from)));return q*q*(3-2*q);};
   reveal=(next,replay=false)=>{
    if(next&&(!active||replay)){age=0;magic.material.opacity=0;trace.material.opacity=0;fog.material.opacity=0;}
    active=next;magic.visible=trace.visible=fog.visible=next;
   };
   animate=(t,dt)=>{
    if(!active)return;
    age+=dt??0;
    trace.material.opacity=ramp(age,0,.39)*(1-ramp(age,.65,2.11)*.68);
    traceTex.offset.x=Math.sin(t*1.45)*.021;
    traceTex.offset.y=Math.cos(t*1.15)*.018;
    magic.material.opacity=ramp(age,.43,2.18)*.99;
    fog.material.opacity=ramp(age,.73,2.5)*(.56+Math.sin(t*.85)*.09);
    fogTex.offset.y=Math.sin(t*.52)*.068;
   };
  }
 }else{
  scene.background=new T.Color(0x271d44);scene.fog=new T.Fog(0x55446e,14,34);
  const ground=texture(850,500,(c,w,h)=>{
   c.fillStyle='#342b44';c.fillRect(0,0,w,h);
   for(let i=0;i<5200;i++){c.fillStyle=['#6a568336','#b593a02b','#221d3988','#a9aca828'][i%4];c.fillRect(random()*w,random()*h,2+random()*8,1+random()*3);}
   c.beginPath();c.moveTo(108,439);c.bezierCurveTo(292,329,302,331,418,278);c.bezierCurveTo(608,210,533,111,714,48);c.lineWidth=62;c.strokeStyle='#a599ab45';c.stroke();c.lineWidth=27;c.strokeStyle='#d0b7bf21';c.stroke();
  });
  floor(20,13,basic(0xffffff,{map:ground}),0,.025,0).name='C · wet grove path';
  const fog=texture(256,128,(c,w,h)=>{const d=c.createRadialGradient(w/2,h/2,0,w/2,h/2,63);d.addColorStop(0,'#bf9ee3bb');d.addColorStop(.48,'#b4a1db52');d.addColorStop(1,'#ba97de00');c.fillStyle=d;c.fillRect(0,0,w,h);});
  const fogs=[];
  const moteGeo=own(new T.BufferGeometry()),motes=new Float32Array(45*3);
  for(let i=0;i<45;i++){motes[i*3]=(random()-.5)*18;motes[i*3+1]=.4+random()*3.7;motes[i*3+2]=(random()-.5)*11;}
  moteGeo.setAttribute('position',new T.BufferAttribute(motes,3));
  const stars=new T.Points(moteGeo,own(new T.PointsMaterial({color:0xeacafa,size:.075,transparent:true,opacity:.7,depthWrite:false})));g.add(stars);
  for(let i=0;i<8;i++){
   const n=new T.Sprite(own(new T.SpriteMaterial({map:fog,transparent:true,opacity:.38,depthWrite:false})));
   n.position.set(-9+(i%4)*5.7,.47+(i%3)*.18,i<4?-3.0:2.68);
   n.scale.set(9.8,2.15,1);g.add(n);fogs.push({n,x:n.position.x,i});
  }
  const arc=new T.TorusGeometry(.95,.095,8,30,Math.PI);
  add(arc,material(0xbfa4dd,{emissive:0x76549d,emissiveIntensity:1.0}),-5.48,1.16,3.18);
  for(const x of [-6.41,-4.55])box(g,0x55456e,x,.58,3.18,.17,1.19,.20);
  animate=t=>{stars.position.y=Math.sin(t*.45)*.19;for(const {n,x,i} of fogs){n.position.x=x+Math.sin(t*.26+i)*1.2;n.material.opacity=.31+Math.sin(t*.40+i)*.09;}};
 }
 return {dispose(){for(const o of resources)o.dispose();},animate,reveal};
}
