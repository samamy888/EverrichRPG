// Original geometry inspired by traveler-area photos. Dimensions are game
// estimates. Reused visual details keep the two separately rendered rooms coherent.
export const t2Islands=Object.freeze({
 atrium:Object.freeze({x:5.62,z:-1.66,w:1.86,d:.57}),
 terminal:Object.freeze({x:-3.62,z:2.83,w:2.42,d:.90})
});
export function islandBounds({x,z,w,d}){
 const pad=.14;
 return {minX:x-w/2-pad,maxX:x+w/2+pad,minZ:z-d/2-pad,maxZ:z+d/2+pad};
}

export function displayIsland({g,box,disc},{x,z,w,d}){
 const base=box(g,0x8b6b4e,x,.34,z,w,.60,d);
 base.name='T2 · display island';
 box(g,0x5a4b40,x,.10,z,w-.1,.18,d-.06);
 box(g,0xeee4d5,x,.67,z,w,.095,d);
 box(g,0xffdcac,x,.60,z+d*.5-.009,w-.08,.025,.025,true);
 for(let i=0;i<4;i++){
  const xx=x+w*(-.36+i*.24),h=.10+(i%3)*.033;
  box(g,0xb19b81,xx,.73,z,.26,.045,.25);
  box(g,[0xc5aa86,0x8f7162,0xb8cdd0,0xa58360][i],xx,.75+h/2,z,h*.84,h,.10);
  disc(g,0xdccba8,xx,.76+h,z,.079,.031,.079);
 }
}

export function trussCanopy({T,g,add,own,tint=(c)=>c},{xMin,xMax,front,back,y}){
 const dark=own(new T.MeshStandardMaterial({color:tint(0x657e90),metalness:.28,roughness:.52}));
 const rise=.35,bays=10,pieces=[];
 const a=new T.Vector3(),b=new T.Vector3();
 const beam=(x1,y1,z1,x2,y2,z2,w)=>{
  a.set(x1,y1,z1);b.set(x2,y2,z2);
  const d=b.clone().sub(a);
  pieces.push(new T.Matrix4().compose(a.clone().addScaledVector(d,.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.clone().normalize()),new T.Vector3(w,d.length(),w)));
 };
 for(const z of [front,(front+back)/2,back])beam(xMin,y,z,xMax,y,z,.081);
 for(let i=0;i<bays;i++){
  const x=xMin+(xMax-xMin)*i/bays,next=x+(xMax-xMin)/bays;
  beam(x,y,front,x,y+rise,back,.059);
  beam(i%2?next:x,y,front,i%2?x:next,y+rise,back,.043);
  beam(x,y-.28,front,x,y,front,.055);
  beam(x,y-.28,front,next,y,front,.048);
 }
 beam(xMin,y-.28,front,xMax,y-.28,front,.060);
 const grid=new T.InstancedMesh(own(new T.BoxGeometry(1,1,1)),dark,pieces.length);
 pieces.forEach((m,i)=>grid.setMatrixAt(i,m));
 grid.instanceMatrix.needsUpdate=true;grid.name='T2 · glazed roof truss';g.add(grid);
 const pane=own(new T.MeshBasicMaterial({color:tint(0xa3d4e7),transparent:true,opacity:.43,depthWrite:false,side:T.DoubleSide}));
 const middle=(front+back)*.5, width=xMax-xMin;
 const roof=add(new T.PlaneGeometry(width,Math.hypot(front-back,rise)),pane,(xMin+xMax)/2,y+rise/2,middle);
 roof.rotation.x=-Math.PI/2+Math.atan2(rise,front-back);
 roof.name='T2 · blue skylight strip';
}

export function wayfinding({g,box,sign},{x,y,z,w,title,sub}){
 box(g,0x334b62,x,y,z-.035,w+.06,.34*w,.13);
 box(g,0x748693,x-w*.34,y+.17*w+.23,z-.05,.04,.47,.06);
 box(g,0x748693,x+w*.34,y+.17*w+.23,z-.05,.04,.47,.06);
 const s=sign(g,title,x,y+.025*w,z+.045,w,'#215395');s.name='T2 · suspended blue wayfinding';
 const lower=sign(g,sub,x,y-.122*w,z+.047,w*.83,'#193455');
 lower.scale.y=.52;
}

export function mapLandmark({T,g,add,own,texture,box},x,y,z){
 const map=texture(704,252,(c,w,h)=>{
  c.fillStyle='#174282';c.fillRect(0,0,w,h);
  c.fillStyle='#f8f9f4';c.font='bold 27px sans-serif';c.fillText('二航探索圖  /  TERMINAL 2',24,38);
  c.fillStyle='#dce7ee';c.fillRect(24,60,656,169);
  c.fillStyle='#7595c0';c.fillRect(80,122,544,42);
  c.fillStyle='#73a5a2';c.fillRect(149,85,108,32);
  c.fillStyle='#cfb282';c.fillRect(378,90,145,27);
  c.fillStyle='#b8998d';c.fillRect(315,171,103,30);
  c.fillStyle='#19385a';c.font='bold 19px sans-serif';c.fillText('中庭',169,109);c.fillText('免稅街',418,111);
  c.fillStyle='#ffffff';c.fillText('你在這裡',271,150);
 });
 box(g,0x293b49,x,y,z-.061,3.44,1.26,.125);
 const n=add(new T.PlaneGeometry(3.31,1.18),own(new T.MeshBasicMaterial({map})),x,y,z+.008);
 n.name='T2 · illustrative airport directory';
}
