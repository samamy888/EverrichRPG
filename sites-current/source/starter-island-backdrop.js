// Render-only scenery for the fictional starter island. No collisions, quest
// targets or map links live here. Each layer is a single opaque mesh.
export const starterSky=0xb5dde5;
const TAU=2*Math.PI;
const SEA=-.56;
function batch(T,root,own,name){
 const positions=[],colors=[],palette=new Map();
 function vertex(p,hex){
  if(!palette.has(hex))palette.set(hex,new T.Color(hex));
  const c=palette.get(hex);
  positions.push(...p);colors.push(c.r,c.g,c.b);
 }
 const tri=(a,b,c,[ca,cb,cc])=>{vertex(a,ca);vertex(b,cb);vertex(c,cc);};
 const quad=(a,b,c,d,[ca,cb,cc,cd])=>{tri(a,b,c,[ca,cb,cc]);tri(a,c,d,[ca,cc,cd]);};
 function sweep(rows,color){
  for(let j=0;j<rows.length-1;j++)for(let i=0;i<rows[j].length;i++){
   const k=(i+1)%rows[j].length,[lo,hi]=color(j,i);
   quad(rows[j][i],rows[j][k],rows[j+1][k],rows[j+1][i],[lo,lo,hi,hi]);
  }
 }
 return {tri,quad,sweep,finish(){
  const geo=own(new T.BufferGeometry());
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeBoundingSphere();
  const material=own(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false}));
  const mesh=new T.Mesh(geo,material);
  mesh.name=name;mesh.userData.weatherTint=true;root.add(mesh);return mesh;
 }};
}

const ring=(n,f)=>Array.from({length:n},(_,i)=>f(i/n*TAU,i));
export function starterCoast(a,scale=1,y=-.03){
 const w=1+.047*Math.sin(3*a+.8)+.038*Math.cos(5*a-.7)+.023*Math.sin(7*a);
 return [Math.cos(a)*12.85*scale*w,y,Math.sin(a)*10.05*scale*w-.11];
}
function ellipsoid(layer,[x,y,z],[rx,ry,rz],shades,n=12){
 const rows=Array.from({length:6},(_,i)=>{
  const p=-Math.PI/2+i*Math.PI/5;return ring(n,a=>[
   x+rx*Math.cos(a)*Math.cos(p),y+ry*Math.sin(p),z+rz*Math.sin(a)*Math.cos(p)
  ]);
 });
 layer.sweep(rows,(j,i)=>[shades[Math.min(2,(j+((i%4===0)?0:1))>>1)],shades[Math.min(2,(j+1)>>1)]]);
}
function rockLand(layer,{x,z,rx,rz,height,phase,colors}){
 const n=22;
 const strips=[[1.03,SEA-.03],[.97,-.43],[.84,-.27],[.60,.03],[.42,.41],[.03,1],[0,1]];
 const rows=strips.map(([scale,lift],j)=>ring(n,a=>{
  const k=1+.12*Math.sin(3*a+phase)+.067*Math.cos(5*a-phase);
  const y=j<3?lift:height*lift*(.88+.16*Math.sin(a+phase)*scale);
  return [x+Math.cos(a)*rx*k*scale+(1-scale)*rx*.24,y,z+Math.sin(a)*rz*k*scale];
 }));
 layer.sweep(rows,(j,i)=>{
  const shade=(i>5&&i<16)?1:0;
  return [colors[Math.min(j,4)][shade],colors[Math.min(j+1,4)][shade]];
 });
}
const sandTint=[[0xf0d8a6,0xe1c397],[0xddd2a2,0xc6b88c],[0x93b887,0x81ab86]];
const islands=[
 {x:-19,z:-18,rx:6.8,rz:4.3,height:2.2,phase:.4,colors:[...sandTint,[0x6ea38c,0x66988d],[0x7cb39a,0x74a6a0]]},
 {x:17,z:-19,rx:7.6,rz:4.1,height:2.0,phase:1.7,colors:[...sandTint,[0x78a994,0x709c98],[0x87b9a5,0x7fb4ac]]},
 {x:28,z:7,rx:6.6,rz:3.7,height:1.65,phase:2.6,colors:[[0xc8d9b9,0xc8d9b9],[0xb8cfb0,0xb8cfb0],[0x85b8aa,0x8dbcb1],[0x83b1a7,0x92beb6],[0x9ac8be,0xa4ccc3]]},
 {x:-26,z:13,rx:8,rz:4.8,height:1.7,phase:4.1,colors:[[0xd0dbc2,0xc5d6bc],[0xb8cbb3,0xb8cbb3],[0x8ab4a2,0x91bcb0],[0x84afa5,0x96beb3],[0x9cc4b9,0xa4c9bf]]},
 {x:9,z:29,rx:8.6,rz:3.7,height:1.8,phase:3.4,colors:[[0xc6dccc,0xc6dccc],[0xb4d3c4,0xb4d3c4],[0x96c5b9,0x96c5b9],[0x91b9b2,0x9cc5bd],[0xa3cbc4,0xadd1ca]]}
];
function facetedPost(layer,x,z,levels,n=10){
 const rows=levels.map(([y,r])=>ring(n,a=>[x+Math.cos(a)*r,y,z+Math.sin(a)*r]));
 layer.sweep(rows,(j,i)=>{const color=levels[j][2][+(i>=n*.35&&i<n*.85)];return [color,color];});
}
export function dressStarterIslandBackdrop({T,g,own}){
 const scenery=new T.Group();scenery.name='Starter Island · Scenery only';g.add(scenery);
 const water=batch(T,scenery,own,'灣水 · 360° 漸淡海面');
 const fade=[
  [0,SEA,0x9edac4],[1.04,SEA,0x9edac4],[1.21,SEA,0x83cfc3],[1.55,SEA,0x6fc4c3],
  [2.25,SEA,0x72bfc5],[3.45,SEA,0x8dcbd1],[5.5,SEA,0xa3d4dc],[7.2,SEA,starterSky],[10.2,SEA,starterSky]
 ];
 water.sweep(fade.map(([s,y])=>ring(72,a=>starterCoast(a,s,y))),j=>[fade[j][2],fade[j+1][2]]);
 water.finish();
 const banks=batch(T,scenery,own,'岸線 · 沙灘及草坡');
 const edge=[[1,-.595],[.975,-.42],[.945,-.23],[.910,-.113],[.885,-.035],[.845,-.026],[0,-.026]];
 const bank=[0xdbbb8d,0xe6ca96,0xe7d3a2,0xe4d0a0,0x8ab382,0x88b184,0x88b184];
 banks.sweep(edge.map(([s,y])=>ring(72,a=>starterCoast(a,s,y))),(j,i)=>
  [j<3&&i%10===2?0xe5c692:bank[j],bank[j+1]]);
 islands.forEach(x=>rockLand(banks,x));
 banks.finish();

 const greenery=batch(T,scenery,own,'灌木與海岸岩石');
 const fringe=[
  [-9.54,-4.92,.94],[-8.35,-6.07,.92],[-6.62,-6.80,1.3],[-4.39,-7.49,1],[-2.64,-7.13,.74],
  [1.60,-7.78,.83],[3.28,-7.21,.84],[6.20,-6.22,1.15],[7.91,-5.34,.95],[9.51,-4.52,.76],
  [9.32,2.08,.79],[9.52,3.38,.66],[7.63,5.80,.74],[6.72,6.33,.71],
  [-5.64,6.24,.77],[-7.53,5.72,1.12],[-9.33,4.11,.76],[-9.68,2.45,1.01],[-10.06,-.15,.65]
 ];
 for(const [i,[x,z,s]] of fringe.entries()){
  const rock=i%5===0;
  ellipsoid(greenery,[x,-.05,z],[s*.58,s*(rock?.35:.51),s*.43],rock?[0x84968a,0xa1ada0,0xb7c0ac]:[0x5a927d,0x70a384,0x91b586],9);
  if(!rock)ellipsoid(greenery,[x+s*.41,-.07,z+.17],[s*.32,s*.32,s*.31],[0x679783,0x83ad87,0xa1be96],8);
 }
 for(const [x,y,z,s] of [[-20.8,.08,-17.2,1.35],[-22.8,.03,-18.45,1.52],[15.7,.27,-18.3,1.27],[18.6,.60,-20.4,1.18],[18.3,.12,-17.5,1.12]]){
  facetedPost(greenery,x,z,[[y,s*.10,[0x8b8671,0x797e70]],[y+s*.72,s*.068,[0x8b8671,0x797e70]]],6);
  ellipsoid(greenery,[x,y+s*.88,z],[s*.65,s*.55,s*.53],[0x639385,0x73a596,0x9abca3],9);
 }
 greenery.finish();

 const landmarks=batch(T,scenery,own,'遠岸地標與防波堤');
 const pearl=[0xf3e6cf,0xd0d9cc],red=[0xd67b61,0xb0705f],trim=[0x597e81,0x4c717a],glass=[0xc5dfd8,0xa3c7c3];
 facetedPost(landmarks,-16.6,-18.3,[
  [.47,.68,pearl],[1.88,.50,red],[2.23,.46,pearl],[3.52,.35,trim],[3.60,.57,trim],
  [3.70,.57,glass],[4.19,.39,red],[4.29,.57,red],[4.32,.53,red],[4.78,.035,red],[4.83,0,red]
 ]);
 for(const [i,[x,z,s]] of [[12.1,-3.56,.70],[12.65,-3.84,.76],[13.30,-4.08,.81],[13.93,-4.56,.72],[14.51,-5.10,.67],[14.89,-5.71,.65],[15.25,-6.28,.63],[15.54,-6.80,.54]].entries()){
  ellipsoid(landmarks,[x,SEA+.08,z],[s,s*.49,s*.65],i%2?[0x809597,0x96a8a7,0xb7bcac]:[0x839aa0,0x9eaba6,0xb4bcb2],8);
 }
 for(const [x,z,light] of [[12.63,-.17,0xda906d],[14.88,1.25,0xf2d798],[17.03,.55,0xda906d]]){
  facetedPost(landmarks,x,z,[[SEA-.10,.005,[light,light]],[SEA+.02,.21,[light,light]],[SEA+.13,.20,[light,light]],[SEA+.22,.075,[0xf4e5be,0xf4e5be]],[SEA+.28,.04,[0xf4e5be,0xf4e5be]],[SEA+.28,0,[light,light]]],8);
 }
 landmarks.finish();

 const foam=batch(T,scenery,own,'浪花 · 岸線與海面');
 for(const [i,[start,len,r]] of [[.13,.37,1.016],[.62,.18,1.067],[.91,.48,1.043],[1.57,.53,1.009],[2.35,.5,1.028],[2.98,.55,1.021],[3.65,.46,1.043],[4.33,.47,1.021],[4.99,.29,1.028],[5.55,.36,1.035]].entries()){
  for(let j=0;j<12;j++){
   const a=start+j*len/12,b=start+(j+1)*len/12;
   const m=t=>r+.013*Math.sin(t*11+i);
   const thick=j===0||j===11?.002:.006;
   foam.quad(starterCoast(a,m(a),SEA+.007),starterCoast(b,m(b),SEA+.007),starterCoast(b,m(b)+thick,SEA+.007),starterCoast(a,m(a)+thick,SEA+.007),[0xc1e7dc,0xc1e7dc,0xb8e3d8,0xb8e3d8]);
  }
 }
 for(let i=0;i<74;i++){
  const a=i*2.399963,scale=1.27+((i*59)%107)/107*2.3;
  const [x,y,z]=starterCoast(a,scale,SEA+.006);
  const len=.30+((i*31)%13)/13*1.23,depth=.028+(i%4)*.015;
  foam.quad([x-len,y,z],[x-len*.64,y,z+depth],[x+len*.65,y,z+depth],[x+len,y,z],[0x9bd3d0,0xa7dada,0xa7dada,0x9bd3d0]);
 }
 foam.finish();
 const clouds=batch(T,scenery,own,'外海薄雲');
 for(const [x,y,z,s] of [[-27,7.2,-42,1.1],[10,8.5,-49,1.3],[35,8,-31,1],[44,9.7,13,1.35],[-46,9.2,6,1.17],[-31,8.2,35,1.08],[14,7.5,48,1.10]]){
  const tint=[0xd2e8ea,0xdceff0,0xe5f1ee];
  ellipsoid(clouds,[x,y,z],[s*5.1,s*.65,s*1.3],tint);
  ellipsoid(clouds,[x-s*1.2,y+s*.38,z-.19],[s*2.45,s*.94,s*1.23],tint);
  ellipsoid(clouds,[x+s*2.35,y+s*.24,z+.29],[s*2.14,s*.68,s*1.18],tint);
 }
 clouds.finish();
 return scenery;
}
