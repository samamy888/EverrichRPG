import {displayIsland,t2Islands,trussCanopy,wayfinding} from './t2-photo-architecture.js';
// Original, stylized retail architecture. Preserve the player routes and keep
// the foreground roof cut away for the top-down camera.
export function buildRetailFrontage({T,g,box,disc,sign,own,add,photoT2}) {
 const cream=0xd9e0de, charcoal=0x33454d, metal=0x829ca5, oak=0xba8a59, brass=0xa78258;
 // Folded acoustic ceiling over the rear of the street, not the walkable view.
 if(photoT2)trussCanopy({T,g,add,own},{xMin:-10.25,xMax:10.25,front:-4.12,back:-6.45,y:5.67});
 else for(let i=0;i<13;i++){
  const x=-9.75+i*1.625;
  box(g,cream,x,5.56,-5.66,1.53,.10,1.70);
  const blade=box(g,0x567582,x-.77,5.39,-5.17,.07,.28,2.52);
  blade.rotation.x=.105;
  if(i%2===0)box(g,0xcce9f0,x,5.29,-5.49,.56,.036,1.28,true);
 }
 box(g,metal,0,5.30,-4.12,21,.17,.20);
 box(g,0xc7d6d9,0,5.16,-4.10,20.9,.063,.11);
 // Repeated silver window fins and a secondary rail read as one terminal.
 for(const x of [-9,-7,-5,-3,-1,1,3,5,7,9]){
  box(g,metal,x,2.77,-6.376,.046,5.32,.092);
  box(g,0xc3d1d4,x,1.13,-6.364,.72,.045,.08);
 }
 box(g,metal,0,1.18,-6.30,20.8,.052,.083);
 // Boutique: dark stone surround, warm oak, brass edges and recessed displays.
 for(const x of [-6.81,-1.19]){
  box(g,charcoal,x,1.35,-4.31,.29,2.70,.47);
  box(g,brass,x+(x < -4 ? .161 : -.161),1.35,-4.05,.021,2.68,.04);
 }
 if(photoT2){
  // Curved storefront band, not a photograph, brand, or advertisement.
  const form=new T.Shape();
  form.moveTo(-3.10,0);form.quadraticCurveTo(0,.92,3.10,0);
  form.lineTo(3.10,-.47);form.quadraticCurveTo(0,.39,-3.10,-.47);form.closePath();
  const sweep=()=>new T.ExtrudeGeometry(form,{depth:.45,bevelEnabled:false,curveSegments:18}).rotateX(Math.PI/2);
  const header=add(sweep(),own(new T.MeshStandardMaterial({color:0x3b505a,metalness:.22,roughness:.40})),-4.0,3.22,-4.37);
  header.name='T2 · curved retail fascia';
  const band=new T.BufferGeometry(),p=[];
  const z=x=>-4.37+.46*(1-(x/3.10)**2)+.012;
  for(let i=0;i<18;i++){
   const a=-3.10+i*6.2/18,b=a+6.2/18;
   p.push(a,2.88,z(a),b,2.88,z(b),b,3.13,z(b), a,2.88,z(a),b,3.13,z(b),a,3.13,z(a));
  }
  band.setAttribute('position',new T.Float32BufferAttribute(p,3));band.computeVertexNormals();
  add(band,own(new T.MeshBasicMaterial({color:0x5699bf,side:T.DoubleSide})), -4,0,0);
 }else box(g,charcoal,-4,2.83,-4.36,5.90,.38,.63);
 box(g,oak,-4,2.58,-4.23,5.50,.12,.51);
 box(g,0xffdfa9,-4,2.51,-4.17,5.42,.03,.103,true);
 box(g,0x6f5949,-4,.39,-3.39,3.72,.61,.11);
 box(g,brass,-4,.69,-3.32,3.67,.025,.027);
 for(let i=0;i<8;i++)box(g,oak,-5.61+i*.46,.38,-3.32,.23,.55,.026);
 // Perfume: stone fins, pale counter and warm back-lit glass, contrasting
 // with the boutique. The playable mirror remains its own separately animated mesh.
 for(const x of [2.2,7.20]){
  box(g,cream,x,1.53,-4.78,.26,3.06,.84);
  for(let j=0;j<5;j++)box(g,brass,x-.102+j*.05,1.62,-4.347,.019,2.81,.036);
 }
 box(g,cream,4.7,3.49,-4.73,5.25,.25,1.18);
 box(g,0xffe3b4,4.7,3.31,-4.27,4.9,.048,.12,true);
 for(const x of [3.05,6.35]){
  disc(g,brass,x,.87,-3.785,.704,.04,.46);
  disc(g,0xc1e6dc,x,1.25,-3.816,.145,.25,.145);
  disc(g,0x594738,x,1.407,-3.816,.076,.074,.076);
 }
 // Low seating silhouettes do not cover the approach or interaction prompt.
 for(const x of [3.01,6.51])disc(g,charcoal,x,.27,4.73,.075,.50,.075);
 for(const x of [3.01,6.51])disc(g,oak,x,.54,4.73,.53,.079,.43);
 box(g,0x9d8e78,4.48,.072,4.23,3.96,.021,.055);
 // Mount readable airport-style signs at the same ends as the playable route.
 if(photoT2){
  displayIsland({g,box,disc},t2Islands.terminal);
  wayfinding({g,box,sign},{x:0,y:3.57,z:-4.30,w:3.43,title:'免稅街  DUTY FREE',sub:'二航中庭   ·   候機區'});
  const header=g.getObjectByName('T2 · suspended blue wayfinding');
  header.name='T2 retail direction board';
  return;
 }
 const p=sign(g,'T2  免稅街  DUTY FREE',0,3.65,-4.46,4.05,'#15364b');
 p.name='T2 retail direction board';
 box(g,metal,0,4.20,-4.49,.083,.26,.08);
 box(g,charcoal,0,3.65,-4.51,4.14,1.11,.09);
}
