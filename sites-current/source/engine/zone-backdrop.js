// Modular, draw-only scene horizons. No entry points, collisions, maps or
// save data can be registered by a background. Geometry is batched by sector.
const relief={
 tpe:{grass:0x95ad86,grass2:0x789c7d,trees:[0x61967f,0x77a58a,0x91ad83],road:0x626e75,apron:0x929e9f,roof:0xabb9bf,wall:0xc6ceca,glass:0x849fae,tail:[0x338473,0x8c628b],hill:0x9ab3ae,city:0xa4b5b9},
 khh:{grass:0xaebc8e,grass2:0x8eaa81,trees:[0x6a9777,0x88a785,0x9db485],road:0x6b7475,apron:0x979d98,roof:0xb5bdbe,wall:0xced5cf,glass:0x83a6af,tail:[0x397f91,0xbe866f],hill:0x98b5ad,city:0x93b4ba}
};
const r=(n,seed)=>{const a=Math.sin(n*37.34+seed*19.37)*12647.89;return a-Math.floor(a);};
function meshKit(T,root,owned){
 const geos=[
  new T.BoxGeometry(1,1,1),new T.SphereGeometry(.5,10,6),new T.CylinderGeometry(.25,.5,1,8),new T.CylinderGeometry(.5,.5,1,10)
 ];
 const material=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,side:T.DoubleSide});
 owned.push(material);
 const key=new T.Vector3(-.35,.82,.46).normalize(),pos=new T.Vector3(),normal=new T.Vector3(),o=new T.Object3D(),c=new T.Color();
 function makeSector(name){
  const points=[],colors=[];
  function push(p,co){points.push(...p);colors.push(co.r,co.g,co.b);}
  function triangles(a,b,d,e,from,to=from){
   const p=new T.Color(from),q=new T.Color(to);
   push(a,p);push(b,p);push(d,q);push(a,p);push(d,q);push(e,q);
  }
  function shape(kind,x,y,z,w,h,d,color,ry=0,rz=0){
   const g=geos[kind],p=g.attributes.position,n=g.attributes.normal,index=g.index;
   o.position.set(x,y,z);o.rotation.set(0,ry,rz);o.scale.set(w,h,d);o.updateMatrix();
   const hex=new T.Color(color);
   for(let j=0;j<(index?.count??p.count);j++){
    const i=index?index.getX(j):j;
    pos.fromBufferAttribute(p,i).applyMatrix4(o.matrix);
    normal.fromBufferAttribute(n,i).applyQuaternion(o.quaternion);
    const l=.76+.24*Math.max(0,normal.dot(key));
    push([pos.x,pos.y,pos.z],c.copy(hex).multiplyScalar(l));
   }
  }
  function finish(){
   if(!points.length)return;
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(points,3));
   g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeBoundingSphere();
   const m=new T.Mesh(g,material);m.name=name;m.userData.weatherTint=true;root.add(m);owned.push(g);
  }
  return {box:(...v)=>shape(0,...v),oval:(...v)=>shape(1,...v),rock:(...v)=>shape(2,...v),round:(...v)=>shape(3,...v),quad:triangles,finish};
 }
 return {sector:makeSector,close(){for(const g of geos)g.dispose();}};
}
const shapeOf=b=>({left:b.minX,right:b.maxX,near:b.maxZ,far:b.minZ,cx:(b.minX+b.maxX)/2,cz:(b.minZ+b.maxZ)/2});
function groundBand(s,b,inner,outer,y,color,sky){
 const row=v=>[[b.left-v,y,b.far-v],[b.right+v,y,b.far-v],[b.right+v,y,b.near+v],[b.left-v,y,b.near+v]];
 const a=row(inner),q=row(outer);
 for(let i=0;i<4;i++){const j=(i+1)%4;s.quad(a[i],a[j],q[j],q[i],color,sky);}
}
function tree(s,p,x,y,z,h,seed){
 const a=p.trees[seed%p.trees.length];
 s.round(x,y+h*.32,z,h*.115,h*.63,h*.115,0x8b7961);
 s.oval(x,y+h*.69,z,h*.77,h*.75,h*.74,a);
 s.oval(x+h*.17,y+h*.81,z+h*.11,h*.52,h*.54,h*.50,p.trees[(seed+1)%3]);
}
function terminal(s,p,x,y,z,w,h,d,tag=0){
 s.box(x,y+h*.5,z,w,h,d,p.wall);
 s.box(x,y+h+.07,z,w+.50,.18,d+.40,p.roof);
 for(let j=0;j<Math.max(3,Math.floor(w/1.82));j++){
  const n=Math.max(3,Math.floor(w/1.82)),xx=x+((j+.5)/n-.5)*w;
  s.box(xx,y+h*.57,z+d*.505,w/n*.86,h*.52,.046,p.glass);
 }
 if(tag)s.box(x+w*.28,y+h+.27,z+.1,w*.25,.37,d*.70,p.roof);
}
function plane(s,p,x,y,z,k,yaw,tail){
 const put=(method,ox,oy,oz,w,h,d,co,turn=0,tilt=0)=>{
  const a=Math.cos(yaw),b=Math.sin(yaw);
  s[method](x+ox*a+oz*b,y+oy,z-ox*b+oz*a,w*k,h*k,d*k,co,turn+yaw,tilt);
 };
 const kput=(method,ox,oy,oz,...args)=>put(method,ox*k,oy*k,oz*k,...args);
 kput('oval',0,.94,0,6.4,.88,.86,0xf1f2e8);
 kput('oval',2.30,1.10,0,.63,.185,.69,0x48717d);
 for(const side of [-1,1]){
  kput('box',-.06,.82,side*1.06,1.31,.11,2.40,0xd1dfe0,side*.38);
  kput('box',-2.19,1.06,side*.55,.64,.085,1.04,0xd1dfe0,side*.34);
  kput('oval',.06,.65,side*.98,.85,.34,.32,tail);
  for(let i=0;i<9;i++)kput('box',1.68-i*.32,1.05,side*.401,.108,.082,.032,0x5d7b84);
  kput('box',-.45,.814,side*.418,3.72,.031,.02,tail);
 }
 kput('box',-2.24,1.48,0,.62,.94,.11,tail,0,.22);
 kput('round',1.82,.28,0,.22,.43,.22,0x526169);
 for(const side of [-1,1])kput('round',-.58,.26,side*.48,.22,.44,.22,0x526169);
}
function hills(s,p,x,y,z,side,w,seed){
 for(let i=0;i<8;i++){
  const xx=x+(i-3.5)*w/8, h=2.1+r(i,seed)*3.15;
  s.oval(xx,y+.16,z+side*r(i+16,seed)*3.6,w/4.1,h,8.0,p.hill);
 }
 for(let i=0;i<10;i++){
  const h=.75+r(i,seed)*2.4, xx=x+(i-4.5)*w/11;
  s.box(xx,y+h*.5,z-side*(3.2+r(i+10,seed)*2.2),1.72+r(i+6,seed)*2.7,h,2.3,p.city);
 }
}
function road(s,p,b,v,airport){
 const {side,elevation:y}=v, edge=v.edge??(side>0?b.near+.45:b.far-.45),w=b.right-b.left+28,X=b.cx;
 const zh=(n)=>edge+n*side;
 s.box(X,y-.11,zh(3.20),w,.19,6.65,p.road);
 s.box(X,y+.018,zh(.04),w,.14,.30,0xc1c8c1);
 s.box(X,y+.02,zh(6.56),w,.20,.41,0xd7dbce);
 for(let i=0;i<Math.ceil(w/2.7);i++){
  const x=X-w/2+i*2.7;
  s.box(x,y+.002,zh(3.27),1.34,.032,.079,0xede8d5);
 }
 s.box(X,y-.12,zh(10.2),w,.28,6.84,p.grass);
 for(let i=0;i<9;i++){
  const x=X+(i-4)*w/9;
  tree(s,p,x,y,zh(9.0+r(i,3)*4),1.2+r(i,5)*1.2,i);
  if(i%2===0){s.round(x+1.56,y+1.12,zh(6.81),.076,2.28,.076,0x788e94);s.box(x+1.42,y+2.26,zh(6.78),.36,.081,.22,0xb6c4c4);}
 }
 if(v.kind==='khh-front'){
  // Trees in a low verge next to public roads; not a survey of individual spots.
  s.box(X,y-.06,zh(7.50),w,.11,1.26,0xadbbb1);
  s.box(X,y+.007,zh(7.00),w,.038,.068,0xb28077);
  for(let i=0;i<7;i++){
   const x=X+(i-3)*w/8,z=zh(8.47+(i%2)*1.1);
   tree(s,p,x,y,z,2.2+i%3*.37,8+i);
   s.box(x+1.51,y+.20,zh(11.5),1.85,.4,.81,0x91a46c);
  }
 }
 if(v.kind==='tpe-curb'){
  // Repeated truss across the outer parapet, continuing along the drive.
  // Side extensions join the existing curbside asphalt, not a second lane
  // floating in the foreground. Undersides stay outside the walk bounds.
  const braces=zh(1.32);
  s.box(X,y+.39,braces,w,.48,.32,0x9ba9ac);
  s.box(X,y+.65,braces,w,.078,.39,0xc6cfca);
  for(let i=0;i<10;i++){
   const xx=X+(i-4.5)*3.92;
   s.box(xx,y+2.19,braces-.59,.16,3.72,.17,0x708c9c,0,.37);
   s.box(xx+.59,y+1.98,braces+.08,.093,3.10,.089,0x8ba4ae,0,-.43);
   s.box(xx-.26,y+3.14,braces-.30,.93,.073,.094,0x809aa6);
  }
  for(const side of [-1,1]){
   const xx=X+side*18.40;
   s.box(xx,-.263,5.75,11.13,.14,6.18,0x525f6a);
   s.box(xx,-.156,8.76,11.13,.112,.23,0xa3afb2);
   for(let j=-2;j<=2;j++)s.box(xx+j*2.06,-.189,5.21,1.41,.018,.078,0xdddfd9);
  }
  // Street View: open end of a glass truss, perimeter curb and low outer
  // buildings. Keep the high visible lattice out of the traveling camera.
  const x=X+w*.265,z=zh(14.5);
  for(let j=0;j<6;j++){
   const ax=x+(j-2.5)*1.65;
   s.box(ax,y+1.54,z,.143,3.13,.14,0x788d9c);
   if(j<5){s.box(ax+.78,y+1.68,z,.098,3.39,.10,0x7895a2,0,-.46);s.box(ax+.78,y+1.68,z,.098,3.39,.10,0x9aaeb6,0,.46);}
  }
  s.box(x,y+3.23,z,9.1,.14,.22,0xaec0c6);
  s.box(x,y+.14,z,9.1,.28,.40,0xb3c1c4);
 }
 // Small stopped vehicles beyond the edge, no route or interaction hooks.
 for(const [i,dx] of [-13.5,8.7,16.0].entries()){
  const col=[0xb0b9bc,0xe0e2db,airport==='khh'?0xd7b56a:0x7798a8][i],x=X+dx,z=zh(i%2?2.2:5.01);
  s.oval(x,y+.28,z,1.9,.38,.81,col);
  s.oval(x-.16,y+.48,z,1.03,.36,.67,0x71909f);
  for(const a of [-.60,.60])for(const b of [-.31,.31])s.round(x+a,y+.129,z+b,.24,.115,.24,0x4f6268,0,Math.PI/2);
 }
 if(v.kind!=='khh-front'){
  terminal(s,p,X-w*.20,y,zh(18),w*.39,3.25,3.35,1);
  terminal(s,p,X+w*.28,y,zh(23),w*.27,2.36,3.05);
 }else s.box(X,y-.10,zh(16),w,.18,4.95,0x87928d);
 hills(s,p,X,y,zh(30),side,w+10,12);
}
function khhWindowStrip(s,b,y,side){
 const deep=(n)=>side*(7.56+n),span=36.2,cz=-10.6;
 // Bright apron strips and low indistinct forms seen between blue braces.
 // No identifiable gate layout, tower position or aircraft types inferred.
 s.box(deep(9.1),y-.152,cz,18.18,.205,span+8,0xb3bdbf);
 s.box(deep(18.3),y-.19,cz,5.20,.19,span+16,0xb6c3bb);
 s.box(deep(20.5),y+.09,cz,3.6,.40,span+16,0xc3cbd0);
 for(let i=0;i<7;i++){
  const z=5.3-i*5.1;
  s.box(deep(4.3),y+.007,z,4.49,.027,.075,0xe4e6d9);
  if(i%2===0)s.box(deep(13.6),y+.33,z,2.65,.75,3.2,0x9cacb3);
 }
}
function apron(s,p,b,v,airport){
 const y=v.elevation,side=v.side,edge=v.edge??(side<0?b.far-.8:b.near+.8),zh=n=>edge+n*side;
 const w=b.right-b.left+16,X=b.cx,offset=v.offset;
 s.box(X,y-.14,zh(8.85),w,.26,17.9,p.apron);
 s.box(X,y-.17,zh(22.4),w+1,.21,9.2,p.grass);
 s.box(X,y-.15,zh(18.2),w,.23,4.5,p.road);
 for(let i=0;i<Math.ceil(w/3);i++){const x=X-w/2+i*3;
  s.box(x,y+.013,zh(18.8),1.16,.018,.063,0xe5e3cf);
  if(i%3===0)s.box(x,y+.017,zh(3.9),.065,.029,5.0,0xd7bd76);
 }
 const bends=airport==='khh'?[-9,11]:[-10,10];
 if(v.kind==='lookout')bends[0]=-14;
 for(const [i,dx] of bends.entries()){
  const px=X+offset+dx;
  plane(s,p,px,y+.02,zh(9.2+i*3.58),airport==='khh'?1.00:1.20,i===0?-.22:Math.PI+.39,p.tail[i]);
  s.box(px-(i===0?3.6:-3.6),y+.30,zh(5.1+i*.61),.70,.59,1.07,0xd7d9cf);
 }
 for(const [i,dx] of [-11.2,8.9].entries()){
  const x=X+offset+dx,z=zh(3.18);
  s.box(x,y+.95,z,2.37,.89,.82,p.glass,i===0?.17:-.22);
  s.box(x,y+1.43,z,2.43,.12,.88,p.roof,i===0?.17:-.22);
  s.round(x,y+.38,z,.17,.76,.17,0x80959b);
 }
 terminal(s,p,X-w*.22,y,zh(24.5),w*.38,airport==='khh'?2.3:2.85,4.4,1);
 terminal(s,p,X+w*.27,y,zh(27.1),w*.35,2.0,3.8);
 if(v.kind==='lookout'){
  const x=X+14,z=zh(22.4);
  s.rock(x,y+2.46,z,1.18,4.92,1.18,0xb4c5c8);
  s.round(x,y+5.16,z,1.88,.86,1.44,0x638a97);
  s.round(x,y+5.69,z,1.94,.27,1.5,0xbccac5);
 }
 hills(s,p,X,y,zh(35),side,w+6,15);
}
function interior(s,p,b,v){
 const {side,elevation:y}=v, w=b.right-b.left;
 const edge=side<0?b.far:b.near, z=edge+side*3.7;
 // Closed rooms get believable adjacent volumes, not windows into invented
 // service roads. Keep the camera-facing edges deliberately low.
 const lower=v.kind==='shell';
 s.box(b.cx,y-.58,z,w+5,.36,6.4,0x9aa8a9);
 for(let i=0;i<3;i++){
  const x=b.cx+(i-1)*(w+2)/3,d=2.5+i*.38, h=lower?.56+i*.14:1.26+i*.36;
  s.box(x,y+h*.5-.22,z+(i%2?side*.98:0),w/3+.15,h,d,lower?0xa5afb0:p.wall);
  s.box(x,y+h-.14,z+(i%2?side*.98:0),w/3+.28,.16,d+.15,lower?0x839ba2:p.roof);
  if(!lower)for(let j=-1;j<=1;j++)s.box(x+j*.47,y+h-.075,z+(i%2?side*.98:0),.23,.16,d*.65,p.glass);
 }
}
// The standalone A12/A13 rooms already own the track and visible train.
// A neutral indoor shell beyond that model fills the cutaway without
// extending real station geometry, obstructing the doors or covering players.
function mrtStation(s,b,v){
 const w=b.right-b.left+9,x=b.cx,z=b.far-4.18,y=v.elevation;
 const wall=v.offset?0xa4b3b9:0xadb6b8,accent=v.offset?0x625281:0x705a86;
 // Keep the near face behind the existing train (its rear is z=-5.44).
 s.box(x,y+1.62,z-.60,w,3.35,.42,wall);
 s.box(x,y+.34,z-.35,w,.54,.11,0x697782);
 s.box(x,y+2.42,z-.35,w,.24,.10,accent);
 const bays=Math.ceil(w/3.25);
 for(let i=0;i<bays;i++){
  const xx=x-w/2+(i+.5)*w/bays;
  s.box(xx,y+1.59,z-.43,.23,3.26,.29,0xc6cdd0);
  s.box(xx,y+2.93,z-.30,w/bays*.64,.10,.18,0xe1e5db);
 }
 // Continue the wall into a distant upper silhouette, never a ceiling
 // across the walkable platform or an additional track/route.
 s.box(x,y+3.35,z-.91,w,.24,.80,0x566477);
}
function fantasy(s,p,b,v,sky){
 const {cx,cz}=b,kind=v.kind;
 if(kind==='clouds'){
  for(const side of [-1,1])for(let i=0;i<9;i++){
   const x=cx+(i-4)*6.55,z=cz+side*(16+i%3*4.6), y=-3.1+r(i,7)*2.55;
   s.oval(x,y,z,5.7+r(i,2)*4,1.76,3.1,0xd9e9ea);
   s.oval(x+.85,y+.66,z+.34,3.21,2.02,2.62,0xe9f0ee);
  }
  return;
 }
 const ocean=kind==='sea'||kind==='grotto';
 const l=ocean?(kind==='grotto'?0x365e6c:0x369daa):0x45435f;
 const y=ocean?(kind==='sea'?-.211:-.51):-.74;
 if(kind==='sea'){
  s.quad([b.left,y,b.far],[b.right,y,b.far],[b.right,y,b.near],[b.left,y,b.near],l);
  for(let i=0;i<60;i++){
   const angle=i*2.39996,d=24+r(i,14)*17,x=cx+Math.cos(angle)*d,z=cz+Math.sin(angle)*d;
   const w=.50+r(i,9)*2.0,q=y+.007;
   s.quad([x-w,q,z],[x+w,q,z+.20],[x+w-.29,q,z+.29],[x-w+.22,q,z+.06],0x68b5bb,0x78c0c3);
  }
 }
 groundBand(s,b,0,23,y,l,l);
 groundBand(s,b,23,61,y,l,sky);
 groundBand(s,b,61,106,y,sky,sky);
 for(const side of [-1,1]){
  const e=side>0?b.near:b.far;
  if(kind==='forest'){
   for(let i=0;i<14;i++){
    const x=cx+(i-6.5)*2.92,z=e+side*(3.0+(i%3)*2.28);
    s.rock(x,.93,z,1.0,2.5,1.13,0x4b4d63,0,(i%2-.5)*.33);
    s.oval(x,2.6+r(i,8)*1.3,z,2.7+r(i,7)*1.7,3.4,2.9,side>0?0x454765:0x54526e);
    if(i%4===0)s.oval(x-.50,.40,z-side*.45,.26,.62,.26,0x94a8ab);
   }
  }else{
   for(let i=0;i<4;i++){
    const x=cx+(i-1.5)*(kind==='sea'?15:8.7),z=e+side*(kind==='sea'?19.3+i%2*5:12+i%2*3);
    const h=(kind==='sea'?3:1.45)+r(i,7)*1.7, shade=kind==='grotto'?0x4e7b87:0x85b6a6;
    s.oval(x,y+.13,z,10.6,.60,6.9,kind==='grotto'?0x53838c:0xc4d7ba);
    s.rock(x,y+h*.25,z,8.2,h*.77,5.0,shade,i*.37,(i%2-.5)*.26);
    s.oval(x+.47,y+h*.52,z-.66,5.3,h*.79,3.4,shade);
   }
  }
 }
 for(const side of [-1,1])for(let i=0;i<6;i++){
  const x=(side>0?b.right:b.left)+side*(3.75+i%2*1.25),z=b.cz+(i-2.5)*3.64;
  if(kind==='forest')s.oval(x,1.47,z,2.95,3.46,2.63,0x535370);
  else if(kind==='grotto')s.rock(x,.18,z,1.74,1.31,1.45,0x567882,.2);
 }
}
export function mountZoneBackdrop({T,stage,scene,bounds,profile,airportId}){
 if(!profile||!bounds)return null;
 const raw=shapeOf(bounds);
 if(Object.values(raw).some(x=>!Number.isFinite(x)))return null;
 const root=new T.Group();root.name='Backdrop · '+profile.kind;stage.add(root);
 const owned=[],kit=meshKit(T,root,owned),p=relief[airportId]??relief.tpe;
 const sky=scene.background?.isColor?scene.background.getHex():0xb5c9d6;
 const {kind}=profile;
 const legacySea=kind==='sea'?stage.getObjectByName('ocean horizon'):null;
 const legacyVisible=legacySea?.visible;
 if(legacySea)legacySea.visible=false;
 if(kind==='north'){
  // The north pier is 738 game metres. Break the panorama into geographic
  // sectors so an ordinary camera does not draw the entire horizon at once.
  const n=Math.ceil((raw.right-raw.left)/profile.span);
  for(let i=0;i<n;i++){
   const left=raw.left+i*profile.span,right=Math.min(raw.right,left+profile.span),b={...raw,left,right,cx:(left+right)/2};
   const s=kit.sector('Long apron sector '+i);
   apron(s,p,b,{...profile,offset:i%2?3:-4},airportId);
   s.box(b.cx,-1.20,raw.near+13,right-left+.30,.25,25.8,p.grass);
   for(let j=0;j<6;j++)tree(s,p,left+6+j*(right-left-10)/6,-1.18,raw.near+5+j%3*2.3,1.25+j%3*.6,j);
   s.finish();
  }
 }else{
  const s=kit.sector('Perimeter silhouette');
  if(['forest','sea','grotto','clouds'].includes(kind))fantasy(s,p,raw,profile,sky);
  else{
   const color=kind==='shell'||kind==='mrt-station'?0x819499:kind==='building'?0x9aafad:p.grass2;
   // Never put surfaces inside playable bounds (including areas under stairs).
   const outerPlane=Math.min(-.38,profile.elevation-.35);
   groundBand(s,raw,.03,25,outerPlane,color,color);
   groundBand(s,raw,25,61,outerPlane,color,sky);
   groundBand(s,raw,61,106,outerPlane,sky,sky);
   if(kind==='mrt-station')mrtStation(s,raw,profile);
   else if(kind==='khh-2f-windows'){for(const side of [-1,1])khhWindowStrip(s,raw,profile.elevation,side);}
   else if(kind==='road'||kind==='tpe-curb'||kind==='khh-front')road(s,p,raw,profile,airportId);
   else if(kind==='apron'||kind==='lookout')apron(s,p,raw,profile,airportId);
   else if(kind==='roof'||kind==='rail'){
    if(kind==='roof')interior(s,p,raw,profile);
    if(kind==='rail'){
     const z=raw.far-4.2,x=raw.cx,w=raw.right-raw.left+33;
     s.box(x,-.52,z,w,.50,1.81,p.roof);
     for(const dz of [-.51,.51])s.box(x,-.18,z+dz,w,.10,.12,0x586f7d);
     for(let i=-4;i<=4;i++)s.box(x+i*w/9,-1.42,z,.61,1.46,.52,p.wall);
    }
    hills(s,p,raw.cx,-.44,raw.far-17,-1,raw.right-raw.left+28,17);
   }else interior(s,p,raw,profile);
   for(let i=0;i<7;i++){
    const x=raw.left-4.9-i%2*1.05,z=raw.cz+(i-3)*2.68;
    if(kind!=='shell'&&kind!=='mrt-station'&&kind!=='building'&&kind!=='khh-2f-windows'&&kind!=='khh-front')tree(s,p,x,outerPlane+.05,z,1.2+r(i,20)*.91,i);
    if(kind!=='shell'&&kind!=='mrt-station'&&kind!=='building'&&kind!=='khh-2f-windows'&&kind!=='khh-front')tree(s,p,raw.right+(raw.left-x),outerPlane+.05,z+.85,1.18+r(i,11)*.85,i+1);
   }
  }
  s.finish();
 }
 kit.close();
 return {root,dispose(){root.removeFromParent();if(legacySea)legacySea.visible=legacyVisible;for(const item of owned)item.dispose();}};
}
