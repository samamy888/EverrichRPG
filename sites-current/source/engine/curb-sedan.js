// Original parked sedan and crossover models, guided by Toyota's public
// Corolla Altis and Corolla Cross imagery. No vehicle badge, plate number or source photo is embedded.
export const curbCarProfiles=Object.freeze({
 altis:Object.freeze({roof:1.395,sill:.87,width:.695,rearBase:-1.31,rearRoof:-.79,frontBase:.98,frontRoof:.43,roofWidth:.50,wheel:.655}),
 cross:Object.freeze({roof:1.700,sill:1.034,width:.766,rearBase:-2.01,rearRoof:-1.63,frontBase:1.03,frontRoof:.46,roofWidth:.600,wheel:.724})
});
export const buildCurbSedan=args=>buildCurbVehicle(args,'altis');
export const buildCurbCross=args=>buildCurbVehicle(args,'cross');
function buildCurbVehicle({T,g,box,disc,own,x,y,z,paint=0xbdc8ce,taxi=false,refreshed=false,yaw=0,scale=.83},kind){
 const cross=kind==='cross',profile=curbCarProfiles[kind];
 const car=new T.Group();car.name=cross?'CURB · Corolla Cross crossover':'CURB · four-door sedan';car.userData.curbModel=kind;car.userData.curbStyle=refreshed?'taiwan-2026':'original';car.position.set(x,y,z);car.rotation.y=yaw;car.scale.setScalar(scale);g.add(car);
 const material=(color,roughness=.49,metalness=.19)=>own(new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide}));
 const shell=material(paint),wind=material(0x394f61,.22,.33),trim=material(0x26343e,.67,0);
 const c=(...a)=>box(car,...a),d=(...a)=>disc(car,...a);
 const mesh=(points,triangles,m,name)=>{
  const b=own(new T.BufferGeometry()),p=[];
  for(const i of triangles)p.push(...points[i]);
  b.setAttribute('position',new T.Float32BufferAttribute(p,3));b.computeVertexNormals();
  const o=new T.Mesh(b,m);o.name=name;car.add(o);return o;
 };
 const quad=(v,m,name)=>mesh(v,[0,1,2,0,2,3],m,name);
 // Front is +X. Starting with an actual three-box side profile keeps the
 // hood, cabin and trunk distinct, plus clearance arcs around all four wheels.
 const sections=cross?[
  [-2.19,.78,.94,.69,.34],[-2.12,.92,1.01,.81,.35],[-1.86,.98,1.035,.86,.35],
  [-1.63,.99,1.046,.88,.53],[-1.37,.993,1.051,.88,.745],[-1.15,.997,1.045,.89,.59],[-.92,1.00,1.040,.89,.38],
  [-.72,1.00,1.040,.89,.35],[.85,1.00,1.039,.89,.35],[1.05,.991,1.028,.88,.56],
  [1.35,.995,.996,.86,.745],[1.56,.992,.977,.83,.61],[1.82,.96,.95,.79,.36],
  [2.05,.91,.90,.74,.34],[2.17,.85,.83,.69,.36]
 ]:[
  [-2.24,.68,.64,.50,.31],[-2.15,.83,.75,.59,.30],[-1.86,.90,.83,.64,.30],
  [-1.72,.91,.87,.73,.42],[-1.52,.92,.89,.74,.60],[-1.36,.92,.91,.75,.67],
  [-1.17,.92,.91,.75,.58],[-.95,.92,.87,.74,.39],[-.73,.92,.86,.72,.31],
  [.87,.92,.87,.72,.31],[1.00,.91,.86,.70,.46],[1.21,.90,.84,.70,.63],
  [1.37,.90,.82,.69,.66],[1.55,.90,.82,.67,.57],[1.73,.88,.79,.63,.35],
  [2.04,.83,.73,.62,.30],[2.18,.71,.67,.53,.33]
 ];
 const body=[],indices=[];
 for(const [i,[xx,w,top,shoulder,low]] of sections.entries()){
  body.push([xx,low,-w*.88],[xx,shoulder,-w],[xx,top,-w*.80],[xx,top,w*.80],[xx,shoulder,w],[xx,low,w*.88]);
  if(i)for(let j=0;j<6;j++){
   const a=(i-1)*6+j,b=(i-1)*6+(j+1)%6,p=a+6,q=b+6;indices.push(a,b,q,a,q,p);
  }
 }
 for(let j=1;j<5;j++){indices.push(0,j,j+1);const f=body.length-6;indices.push(f,f+j+1,f+j);}
 mesh(body,indices,shell,'SEDAN · body, hood and trunk');
 const {sill,roof,width:w,rearBase:back,frontBase:front,rearRoof:rearTop,frontRoof:frontTop,roofWidth:rw,wheel:wheelSize}=profile;
 const cab=[ [back,sill,-w],[front,sill,-w],[frontTop,roof,-rw],[rearTop,roof,-rw],
             [back,sill,w],[front,sill,w],[frontTop,roof,rw],[rearTop,roof,rw] ];
 quad([cab[3],cab[2],cab[6],cab[7]],shell,'SEDAN · roof');
 quad([cab[1],cab[5],cab[6],cab[2]],wind,'SEDAN · windshield');
 quad([cab[0],cab[3],cab[7],cab[4]],wind,'SEDAN · rear window');
 for(const s of [-1,1]){
  const side=[[back,sill,w*s],[front,sill,w*s],[frontTop,roof,rw*s],[rearTop,roof,rw*s]];
  quad(side,wind,'SEDAN · door glass');
  for(const xx of cross?[-1.12,-.24]:[-.24]){
   quad([[xx-.065,sill,(w+.009)*s],[xx+.065,sill,(w+.009)*s],[xx+.015,roof,(rw+.005)*s],[xx-.077,roof,(rw+.005)*s]],trim,'CURB · window pillar');
  }
  for(const [xx,breadth] of [[-.54,.145],[.45,.155]])c(0xdce2e2,xx,cross?.864:.702,s*(cross?.996:.916),breadth,.032,.034);
  c(0x536c7d,-.192,cross?.692:.511,s*(cross?1.009:.921),.024,.326,.016);
  c(0x3e5365,.80,sill,s*(w+.024),.132,.038,.26);
  c(paint,.86,sill+.054,s*(w+.154),.27,.146,.21);
  for(const xx of [-1.36,1.37]){
   const hy=cross?.375:.339,z0=s*(cross?.88:.801);
   const wheel=d(0x252d35,xx,hy,z0,wheelSize,.203,wheelSize);
   wheel.rotation.x=Math.PI/2;wheel.name=cross?'CROSS · road wheel':'SEDAN · road wheel';
   for(const [r,col,y0] of [[wheelSize*.65,0xadbfc7,Math.abs(z0)+.105],[wheelSize*.335,0x4d5e69,Math.abs(z0)+.126],[wheelSize*.16,0xc8d4d8,Math.abs(z0)+.132]]){
    const rim=d(col,xx,hy,s*y0,r,.023,r);rim.rotation.x=Math.PI/2;
   }
   if(cross){
    // Dark arch cladding on the outer skin, not a larger duplicate tire.
    for(let j=0;j<9;j++){
     const a=.17+j*.35;
     const ar=c(0x303941,xx+Math.cos(a)*.394,hy+Math.sin(a)*.394,s*.996,.133,.057,.047);
     ar.rotation.z=a+Math.PI*.5;
    }
   }
  }
  if(cross){
   c(0x303a42,0,.377,s*.995,1.86,.125,.068).name='CROSS · rocker cladding';
   for(const x of [-1.39,.29])c(0x34414c,x,roof+.033,s*.405,.18,.077,.081);
   c(0x44545d,-.55,roof+.079,s*.405,1.87,.056,.078).name='CROSS · roof rail';
   quad([[2.171,.756,s*.47],[2.152,.753,s*.789],[1.925,.871,s*.878],[1.970,.893,s*.590]],material(0xe5f5fa,.25,.08),'CROSS · narrow LED headlamp');
   quad([[-2.166,.833,s*.414],[-2.142,.801,s*.902],[-1.929,.885,s*.971],[-1.99,.928,s*.711]],material(0xc74d49,.32,.08),'CROSS · wraparound tail lamp');
  }else{
   quad([[2.174,.61,s*.40],[2.163,.62,s*.697],[1.947,.725,s*.787],[1.991,.748,s*.552]],material(0xe4eef0,.29,.08),'SEDAN · swept headlamp');
   c(0xd45854,-2.152,.696,s*.568,.121,.106,.36);
   if(refreshed){
    quad([[2.182,.672,s*.46],[2.178,.653,s*.70],[1.999,.754,s*.794],[2.077,.735,s*.607]],material(0xc4ecfa,.26,.12),'ALTIS · slim lamp signature');
    quad([[2.191,.46,s*.62],[2.177,.33,s*.68],[2.048,.478,s*.782],[2.119,.609,s*.735]],trim,'ALTIS · dark corner intake');
   }
  }
 }
 const hexPanel=(x,y,z,r,w,h,count,shade,name)=>{
  const verts=[],idx=[];
  for(let row=0;row<count;row++)for(let col=0;col<w;col++){
   const zz=z+(col-(w-1)/2)*r*1.68+(row%2?.85*r:0),yy=y+(row-(count-1)/2)*h;
   if(Math.abs(zz-z)>r*w*.81)continue;
   const start=verts.length;verts.push([x,yy,zz]);
   for(let j=0;j<6;j++){const a=j*Math.PI/3;verts.push([x,yy+Math.sin(a)*r*.65,zz+Math.cos(a)*r]);}
   for(let j=0;j<6;j++)idx.push(start,start+1+j,start+1+(j+1)%6);
  }
  mesh(verts,idx,material(shade,.69,.11),name);
 };
 if(cross){
  if(refreshed){
   // Taiwan current-model reference: body-colour honeycomb upper intake,
   // narrow headlamps, contrasting black lower cladding.
   c(paint,2.151,.702,0,.091,.237,1.151).name='CROSS · body-colour grille surround';
   hexPanel(2.201,.676,0,.056,12,.047,4,0x2d3941,'CROSS · body-colour honeycomb openings');
   c(0x35434c,2.185,.816,0,.058,.039,1.10).name='CROSS · slim upper fascia';
   quad([[2.214,.374,-.645],[2.214,.374,.645],[2.207,.57,.576],[2.207,.57,-.576]],trim,'CROSS · black lower intake');
   for(let j=0;j<3;j++)c(0x46545d,2.219,.403+j*.042,0,.016,.016,1.01);
   for(const s of [-1,1]){
    quad([[2.183,.47,s*.72],[2.166,.51,s*.84],[2.107,.689,s*.814],[2.162,.688,s*.748]],trim,'CROSS · vertical bumper trim');
    c(0xe7f5fc,2.181,.806,s*.523,.034,.023,.253).name='CROSS · narrow light signature';
   }
   if(taxi)c(0xffedbf,-.33,roof+.066,0,.43,.133,.27,true).name='TAXI · roof sign';
  }else{
  c(0x35434c,2.145,.634,0,.087,.329,1.13).name='CROSS · broad grille';
  c(0x26343e,2.141,.432,0,.144,.111,1.47);
  for(let row=0;row<4;row++)for(let j=0;j<9;j++){
   const cell=c(0x65727a,2.191,.527+row*.066,-.475+j*.116+(row%2)*.030,.018,.041,.064);
   cell.rotation.x=.78;
  }
  }
  c(0xe6e7dc,2.226,.512,0,.036,.094,.285);
  c(0x30404a,-2.18,.54,0,.12,.174,1.53);
  c(0xe2e5dc,-2.229,.671,0,.03,.101,.280);
  return car;
 }
 if(refreshed){
  // Lower, wider trapezoid below the swept lamps; distinguish it from
  // the Cross's taller two-piece face and black wheel-arch cladding.
  quad([[2.237,.32,-.68],[2.237,.32,.68],[2.218,.579,.53],[2.218,.579,-.53]],trim,'ALTIS · wide trapezoid lower grille');
  hexPanel(2.239,.445,0,.047,13,.044,4,0x46535b,'ALTIS · dark lower grille mesh');
  c(0xa8b7c1,2.224,.623,0,.042,.027,.545).name='ALTIS · slim brow trim';
 }else{
  c(0x263139,2.182,.457,0,.070,.286,1.04).name='SEDAN · lower grille';
  for(let j=0;j<4;j++)c(0x637681,2.224,.354+j*.057,0,.023,.012,.98-j*.024);
  c(0xa8b7c1,2.211,.608,0,.042,.036,.483);
 }
 c(0xe5e8db,2.231,.488,0,.045,.109,.27);
 c(0xe8e9dd,-2.217,.571,0,.059,.113,.30);
 if(taxi)c(0xffedbf,-.29,1.462,0,.43,.142,.27,true).name='TAXI · roof sign';
 return car;
}
