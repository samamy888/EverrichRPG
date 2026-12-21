// Sea Breeze Island is original fictional scenery; these are game coordinates.
const barriers=[
 [-12.4,-7.5,2.3,2.0], [12.1,-3.8,2.6,1.9],
 [-12.1,2.1,2.1,1.9], [11.1,5.5,2.0,1.8],
 [-9.85,-13.2,2.9,2.25], [9.65,-13.1,2.6,2.15],
 [0,-15.0,8.8,2.7],
];
export const islandBlocks=Object.freeze(barriers.map(([x,z,w,d])=>Object.freeze({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2})));
export function dressSeaBreezeIsland({T,g,box,disc,sphere,own,texture}){
 const group=(name)=>{const a=new T.Group();a.name=name;g.add(a);return a;};
 const land=group('Sea Breeze · beach and ocean'),dock=group('Sea Breeze · driftwood landing'),rocks=group('Sea Breeze · basalt and foliage'),ruin=group('Sea Breeze · shrine ruins');
 const add=(p,name,color,...v)=>{const a=box(p,color,...v);a.name=name;return a;};
 const surf=(name,color,w,d,y,x,z,map)=>{const m=new T.Mesh(own(new T.PlaneGeometry(w,d)),own(new T.MeshBasicMaterial({color,map,side:T.DoubleSide})));
  m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.name=name;land.add(m);return m;};
 const wave=texture(768,768,(a,w,h)=>{
  const sea=a.createLinearGradient(0,0,w,h);sea.addColorStop(0,'#237d9c');sea.addColorStop(.45,'#2c9eaf');sea.addColorStop(1,'#329faf');a.fillStyle=sea;a.fillRect(0,0,w,h);
  for(let j=0;j<20;j++){
   a.beginPath();a.moveTo(0,j*40);a.bezierCurveTo(w*.28,j*40-38,w*.69,j*40+28,w,j*40-12);
   a.strokeStyle=j%3?'#9ce0d52b':'#b1eadb45';a.lineWidth=j%3?1.7:3;a.stroke();
  }
 });
 surf('ocean horizon',0xffffff,114,110,-.21,0,-1,wave);
 // Perimeter colors roll from deeper sea into shallow blue-green. Sand's
 // rectangular walk envelope is fully covered; the curved edges sit outside it.
 const rim=(name,rx,rz,y,color)=>{
  const a=disc(land,color,0,y,-2.6,rx,.05,rz);a.name=name;
 };
 rim('deep turquoise around the island',54,46,-.17,0x42b6c4);
 rim('bright shallow water',50,40,-.128,0x67d2cb);
 rim('shore wash',47,37,-.094,0x97dfce);
 rim('broken foam band',44,34,-.075,0xd2f2df);
 rim('wetted beach edge',43,32,-.059,0xcdc3a4);
 rim('rounded dry beach',42,31,-.039,0xe2d1a2);
 const sand=texture(768,768,(a,w,h)=>{
  a.fillStyle='#e5d5aa';a.fillRect(0,0,w,h);
  for(let i=0;i<1800;i++){let x=(i*113.57)%w,y=(i*71.61)%h;a.fillStyle=i%3?'#baa17024':'#fff7d33c';a.fillRect(x,y,i%8?.9:2,1);}
  const trail=a.createLinearGradient(w*.34,0,w*.66,h);trail.addColorStop(0,'#e5d5aa');trail.addColorStop(.5,'#f2e4bb');trail.addColorStop(1,'#e5d5aa');
  a.fillStyle=trail;a.beginPath();a.moveTo(w*.38,h);a.bezierCurveTo(w*.31,h*.55,w*.52,h*.36,w*.41,0);a.lineTo(w*.62,0);a.bezierCurveTo(w*.58,h*.44,w*.71,h*.68,w*.64,h);a.closePath();a.fill();
 });
 surf('continuous dry walkable sand',0xffffff,34.3,29.2,-.004,0,-2.5,sand);
 for(let i=0;i<17;i++){
  const z=8.72+i*.43;
  add(dock,'landing plank',[0x8c6b46,0xa27a4f,0xbb925f][i%3],0,.044,z,4.43,.087,.411);
 }
 for(const x of [-2.24,2.24]){
  add(dock,'pier beam',0x654b39,x,.003,12.15,.14,.18,7.24);
  for(const z of [9.47,11.8,14.15]){
   add(dock,'pier edge post',0x76543c,x,.41,z,.18,.82,.19);
   add(dock,'rope winding',0xd9bf8d,x,.64,z,.204,.074,.21);
  }
 }
 const blob=(p,name,col,x,y,z,w,h,d)=>{const m=sphere(p,col,x,y,z,w,h,d);m.name=name;return m;};
 for(const [i,[x,z,w,d]] of barriers.slice(0,-1).entries()){
  for(let j=0;j<3;j++){
   const m=blob(rocks,'weathered edge rock',[0x687c77,0x84928a,0x96a69a][j],x+(j-1)*w*.24,.42+j%2*.22,z+(j-1)*d*.14,w*.56,.83+j%2*.44,d*.69);
   m.rotation.z=(j-1)*.35;m.rotation.y=(j+i)*1.23;
  }
  const px=x+(x<0?-.19:.19),pz=z-.16;
  const trunk=add(rocks,'salt-bent palm trunk',0x756d51,px,1.30,pz,.17,2.65,.19);trunk.rotation.z=x>0?.14:-.14;
  for(let j=0;j<6;j++){
   const a=j*Math.PI/3+i*.4, m=blob(rocks,'palm frond',[0x347b59,0x528b58,0x719d64][j%3],px+Math.cos(a)*.48,2.52,pz+Math.sin(a)*.48,1.47,.14,.31);
   m.rotation.y=-a;m.rotation.z=-.15;
  }
 }
 for(let i=0;i<3;i++)add(ruin,'old shrine stair',0x8b9a91,0,.10+i*.12,-14.0-i*.40,6.75-i*.36,.24+i*.13,1.17);
 for(const x of [-3.44,-1.93,1.93,3.44]){
  add(ruin,'shrine column foot',0x7e8f86,x,.37,-15.25,.88,.45,.84);
  const column=add(ruin,'weathered stone column',0xa1aea1,x,1.65,-15.26,.67,2.34,.65);column.rotation.z=x<0?.025:-.022;
  add(ruin,'capital',0xb0baaa,x,2.84,-15.26,.87,.19,.82);
 }
 add(ruin,'surviving shrine lintel',0x919f91,-1.73,3.13,-15.33,4.38,.44,.85);
 const fallen=add(ruin,'collapsed lintel fragment',0x879489,2.16,2.89,-15.42,3.25,.43,.78);fallen.rotation.z=-.13;
 add(ruin,'central ruined stone mask',0x688988,0,1.58,-16.02,1.04,1.92,.40);
 for(const x of [-.22,.22])add(ruin,'turquoise inset',0x6bc9c1,x,1.99,-15.797,.12,.11,.032,true);
 // Sand-worn shrine markings are visibly part of the game world, not barriers.
 const seal=-7.45;
 for(let i=0;i<32;i++){
  const a=i*Math.PI/16, x=Math.cos(a)*4.7,z=seal+Math.sin(a)*4.7;
  const line=add(ruin,'faded tide carving',i%4===0?0x80c9bb:0x98b3a1,x,.009,z,.82,.023,i%4===0?.09:.045);
  line.rotation.y=-a+Math.PI/2;
 }
 for(const x of [-6.32,6.32]){
  add(ruin,'tide beacon foundation',0x7b9289,x,.07,-13.25,.83,.14,.84);
  add(ruin,'tide beacon stone foot',0x8b9f92,x,.33,-13.25,.57,.47,.55);
  const gem=blob(ruin,'shrine tide lamp',0x7ce5cc,x,.78,-13.25,.33,.48,.33);
  gem.rotation.z=.27;
 }
 for(const [i,x] of [-12.6,-8.7,9.1,12.3].entries()){
  for(let j=0;j<3;j++)blob(rocks,'small coastal sea grass',0x75996b,x+j*.27,.085,4.18+(i%2)*1.3,.39,.19,.46);
 }
 return {};
}
