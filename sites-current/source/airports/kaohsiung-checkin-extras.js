// Independent public-hall scenery. Fictional visual cues only; no route changes.
const footprint=(x,z,w,d)=>Object.freeze({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
export const checkinExtrasBlocks=Object.freeze([
 footprint(20.75,1.5,.80,3.35),
 footprint(20.72,3.75,.37,.41),
 footprint(21.43,-3.32,1.04,5.30),
]);
export function dressCheckinExtras({T,g,box,sphere,sign,own,texture}){
 const grp=new T.Group();grp.name='KHH 3F · edge furnishings and harbour illustration';g.add(grp);
 const unit=(name,x,z,yaw=0)=>{const m=new T.Group();m.name=name;m.position.set(x,0,z);m.rotation.y=yaw;grp.add(m);return m;};
 const rail=0x8b9ca7, navy=0x18446a, trim=0xd6dddf;
 const seats=unit('3F edge seats',20.75,1.5,-Math.PI/2);
 for(const i of [-1,0,1]){
  const x=i*1.06;
  box(seats,navy,x,.47,.02,.93,.12,.68);
  const back=box(seats,0x386488,x,.89,-.30,.93,.72,.13);back.rotation.x=-.06;
  for(const k of [-1,1])box(seats,rail,x+k*.32,.23,.03,.11,.43,.54);
  box(seats,trim,x+.475,.61,.017,.055,.085,.47);
 }
 const luggage=unit('3F upright luggage sign',20.72,3.75,-Math.PI/2);
 box(luggage,rail,0,.07,0,.39,.14,.35);
 box(luggage,0xabb8bf,0,.80,0,.08,1.6,.08);
 box(luggage,navy,0,1.64,.02,.66,.71,.107);
 const luggageLabel=sign(luggage,'行李運送',0,1.65,.082,.61,'#18446a');luggageLabel.scale.y=.86;
 const info=unit('3F directional signs',21.56,.3,-Math.PI/2);
 box(info,trim,0,2.82,-.12,2.75,.19,.27);
 box(info,navy,0,2.63,0,2.75,.46,.12);
 const directions=sign(info,'報到大廳　｜　旅客服務',0,2.64,.071,2.58,'#18446a');directions.scale.y=.69;
 const scenic=unit('3F original harbour mural',21.76,-3.32,-Math.PI/2);
 box(scenic,navy,0,1.79,0,5.23,2.84,.15);
 box(scenic,0xa566a0,0,3.15,.10,5.21,.22,.061);
 box(scenic,0xd98faf,0,3.31,.10,5.21,.084,.061);
 const tex=texture(768,416,(a,w,h)=>{
  const sky=a.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#b2dce9');sky.addColorStop(.53,'#70aecb');sky.addColorStop(1,'#306184');
  a.fillStyle=sky;a.fillRect(0,0,w,h);
  for(const [n,color] of ['#719cae','#487595','#315e86'].entries()){
   a.beginPath();a.moveTo(0,h*.70);for(let i=0;i<=12;i++)a.lineTo(i*w/12,h*(.47+n*.087+Math.sin(i*1.97+n)*.053));a.lineTo(w,h);a.lineTo(0,h);a.closePath();a.fillStyle=color;a.fill();
  }
  a.strokeStyle='#acd7e8';a.lineWidth=2;
  for(let i=0;i<17;i++){const x=(i*91)%w,y=h*(.74+.21*(i%7)/7);a.beginPath();a.moveTo(x,y);a.lineTo(Math.min(w,x+28+i*2),y);a.stroke();}
  a.fillStyle='#f0d8c6';a.fillRect(w*.16,h*.63,w*.31,4);
 });
 const mural=new T.Mesh(own(new T.PlaneGeometry(5.0,2.55)),own(new T.MeshBasicMaterial({map:tex})));
 mural.name='KHH 3F · original blue scenic wall';mural.position.set(0,1.75,.083);scenic.add(mural);
 const planter=unit('3F separate planter row',21.23,-3.32,-Math.PI/2);
 for(const j of [-1,0,1]){
  const x=j*1.62;box(planter,0xbab7ab,x,.28,.08,1.53,.56,.57);
  box(planter,0x525446,x,.566,.08,1.40,.034,.48);
  for(let k=0;k<7;k++){
   const px=x+(k-3)*.204,pz=.06+Math.sin(k*2+j)*.125;
   const d=.40+(k%3)*.074;
   sphere(planter,[0x5e825f,0x557750,0x7f985e][k%3],px,.65+(k%3)*.077,pz,d*.93,d*1.3,d*.72);
  }
 }
 return grp;
}
