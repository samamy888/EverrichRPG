import {arrivalsMeeting} from './kaohsiung-halls.js';
// Original, compressed traveler-facing arrival hall. Coordinates belong to
// the game; visual cues are reconstructed without using any photo texture.
export const arrivalRefresh=Object.freeze({
 portalX:.93, front:5.33, portalWidth:2.62, left:-12.02,right:12.02,
 ceiling:3.68, wallZ:-5.59,
 lift:Object.freeze({x:3.55,clearWidth:2.62,clearHeight:2.28}),domestic:Object.freeze({z:.28,clearWidth:2.62}),
 frontage:Object.freeze({cx:6.83,width:3.74,bankX:10.30,bankWidth:2.30}),
 viewAngles:Object.freeze([
  {label:'入口望向圓弧玻璃門',eye:[-7.7,1.63,-.51],aim:[.93,1.36,5.33]},
  {label:'從出口回望沿牆櫃位',eye:[.93,1.63,4.3],aim:[6.52,1.3,-5.14]},
  {label:'沿大廳長軸看迎客區',eye:[-10.2,1.63,1.58],aim:[10.4,1.2,1.58]},
 ]),
});
export function arrivalFrontRanges(a=arrivalRefresh){
 return [[a.left,a.portalX-a.portalWidth/2],[a.portalX+a.portalWidth/2,a.right]];
}
function paintFloor(g,W,H){
 g.fillStyle='#c9cbc5';g.fillRect(0,0,W,H);
 const field=g.createLinearGradient(0,0,0,H);field.addColorStop(0,'#dcddd4');field.addColorStop(.47,'#cbd0ca');field.addColorStop(1,'#b7c2bc');
 g.fillStyle=field;g.fillRect(0,0,W,H);
 const oval=(x,y,rw,rh,tone,turn=.19)=>{
  g.fillStyle=tone;g.beginPath();g.ellipse(x*W,y*H,rw*W,rh*H,turn,0,2*Math.PI);g.fill();
 };
 // Negative area is deliberately large. The photograph uses broad vinyl
 // swaths, not confetti-like tile lines and not a small centre emblem.
 oval(.37,.90,.76,.50,'#88a6b0',.13);
 oval(.35,.99,.69,.53,'#8ca8a0',.13);
 oval(.93,.68,.32,.23,'#daca95',.21);
 oval(.92,.72,.323,.195,'#e1d1a0',.21);
 oval(-.16,.89,.51,.16,'#cad0cc',.10);
 // Fine surface variation and a subdued lamp sheen (not mirror tiles).
 let state=9231;const rnd=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<6900;i++){g.fillStyle=i%3===0?'#ffffff17':'#52666312';g.fillRect(rnd()*W,rnd()*H,rnd()*3+.4,.6+rnd()*1.2);}
 for(let row=0;row<4;row++)for(let j=0;j<8;j++){
  const x=(j+.45)*W/8+(row%2?14:0),y=H*(.20+row*.195),w=(26+(j+2*row)%4*8)*W/1536,h=(2+row%2)*H/704;
  const f=g.createLinearGradient(x-w,y,x+w,y);
  f.addColorStop(0,'#ffffff00');f.addColorStop(.42,'#fffefa23');f.addColorStop(.62,'#fffefa23');f.addColorStop(1,'#ffffff00');
  g.fillStyle=f;g.fillRect(x-w,y-h,w*2,h*2);
 }
}
export function arrivalLineCrossesFacade(eye,player,z=arrivalRefresh.front){
 if((eye.z-z)*(player.z-z)>=0||eye.z===player.z)return null;
 return eye.x+(player.x-eye.x)*((z-eye.z)/(player.z-eye.z));
}
export function arrivalSightBlocked(camera,focus,o){
 let enter=0,exit=1;
 for(const axis of ['x','y','z']){
  const a=camera[axis],delta=focus[axis]-a,min=o.min[axis]-.045,max=o.max[axis]+.045;
  if(Math.abs(delta)<1e-6){if(a<min||a>max)return false;continue;}
  let first=(min-a)/delta,last=(max-a)/delta;
  if(first>last)[first,last]=[last,first];
  enter=Math.max(enter,first);exit=Math.min(exit,last);
  if(enter>exit)return false;
 }
 return enter<.98&&exit>.015&&exit<.999;
}
export function dressKhhArrival(ctx){
 const {T,g,box,disc,sign,own,texture}=ctx,a=arrivalRefresh;
 const floorMap=texture(1536,704,paintFloor);
 const floor=new T.Mesh(own(new T.PlaneGeometry(24.26,11.05)),own(new T.MeshStandardMaterial({map:floorMap,roughness:.48,metalness:.025})));
 floor.position.y=.012;floor.rotation.x=-Math.PI/2;floor.name='KHH ARRIVAL R2 · blue green ochre floor';g.add(floor);
 const b=(...args)=>box(g,...args);
 const facade=new T.Group();facade.name='KHH ARRIVAL R2 · glazed frontage';g.add(facade);
 const architecture=[];
 const aluminium=0xacbac0,line=0x6e8289;
 const pierRanges=[];
 const stone=texture(112,432,(ctx,w,h)=>{
  ctx.fillStyle='#69625e';ctx.fillRect(0,0,w,h);
  const gradient=ctx.createLinearGradient(0,0,w,h);
  gradient.addColorStop(0,'#aaa09438');gradient.addColorStop(.58,'#463f4433');gradient.addColorStop(1,'#c6b4a15e');
  ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
  for(let i=0;i<180;i++){
   ctx.fillStyle=i%2?'#bfb2a943':'#332a3055';
   ctx.fillRect((i*499)%w,(i*227)%h,2+i%7,1+i%4);
  }
 });
 const stoneMat=own(new T.MeshStandardMaterial({map:stone,roughness:.67}));
 const glazing=own(new T.MeshBasicMaterial({color:0xb9dee5,opacity:.23,transparent:true,side:T.DoubleSide,depthWrite:false}));
 const pane=(parent,w,h,x,y,z)=>{
  const p=new T.Mesh(own(new T.PlaneGeometry(w,h)),glazing);p.position.set(x,y,z);parent.add(p);return p;
 };
 const frame=(parent,tint,p,q,thick=.058)=>{
  const o=box(parent,tint,(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,thick,Math.hypot(...q.map((k,i)=>k-p[i])),thick);
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...q.map((k,i)=>k-p[i])).normalize());return o;
 };
 const header=(parent,label,w,x,y,z,color='#274d59',side=1)=>{
  const o=sign(parent,label,x,y,z,w,color);o.scale.y=.56;if(side<0)o.rotation.y=Math.PI;return o;
 };
 const meeting=new T.Group();meeting.name='KHH ARRIVAL · edge meeting point';g.add(meeting);
 const mx=arrivalsMeeting.x,mz=arrivalsMeeting.z;
 const board=box(meeting,0x214d57,mx,2.64,mz,3.18,.52,.15);
 board.name='KHH ARRIVAL · hanging meeting board';
 for(const side of [-1,1]){
  const label=header(meeting,arrivalsMeeting.label,3.04,mx,2.65,mz+side*.084,'#214d57',side);
  label.name='KHH ARRIVAL · meeting wayfinding';
  box(meeting,0x80a7a1,mx,2.405,mz+side*.082,3.05,.032,.025,true);
  box(meeting,0x8c9a9a,mx+side*1.14,3.15,mz,.055,.55,.055);
 }
 // Design reference: rounded canopy sections over glass. Each section
 // is discreetly hidden if the orbit camera is looking through it.
 for(const [l,r] of arrivalFrontRanges(a)){
  const bays=Math.round((r-l)/2.1),wide=(r-l)/bays;
  for(let j=0;j<bays;j++){
   const seam=l+j*wide,separates=j>0&&j%3===0,nextBreak=j<bays-1&&(j+1)%3===0;
   if(separates){
    const pier=new T.Group();pier.name='KHH ARRIVAL R2 · stone pier between groups';facade.add(pier);
    box(pier,0x69615e,seam,1.56,a.front-.32,.50,3.10,.72);
    const stoneFace=new T.Mesh(own(new T.PlaneGeometry(.485,3.075)),stoneMat);
    stoneFace.position.set(seam,1.56,a.front-.687);stoneFace.rotation.y=Math.PI;pier.add(stoneFace);
    box(pier,0x938a82,seam,.092,a.front-.32,.52,.15,.74);
    pierRanges.push({pier,x:seam});
   }
   const left=seam+(separates?.25:0),right=seam+wide-(nextBreak?.25:0),x=(left+right)*.5,bayWidth=right-left;
   const bay=new T.Group();bay.name='KHH ARRIVAL R2 · curved glazed bay';facade.add(bay);
   architecture.push({bay,left,right});
   for(const u of [left+.035,right-.035,x]){
    box(bay,aluminium,u,1.10,a.front,.052,2.20,.10);
    const P=[[u,2.2,a.front],[u,2.48,a.front-.06],[u,2.71,a.front-.25],[u,2.84,a.front-.51],[u,2.86,a.front-.72]];
    for(let i=1;i<P.length;i++)frame(bay,aluminium,P[i-1],P[i]);
   }
   pane(bay,bayWidth-.09,2.12,x,1.105,a.front+.015);
   box(bay,0x3e759b,x,.99,a.front+.026,bayWidth-.07,.080,.036);
   box(bay,line,x,2.17,a.front,bayWidth-.04,.084,.11);
   box(bay,aluminium,x,2.84,a.front-.64,bayWidth-.04,.057,.10);
   const canopy=new T.BufferGeometry();
   const f=a.front;
   canopy.setAttribute('position',new T.Float32BufferAttribute([
    left+.03,2.18,f,right-.03,2.18,f,left+.03,2.54,f-.10,right-.03,2.54,f-.10,
    left+.03,2.76,f-.32,right-.03,2.76,f-.32,left+.03,2.83,f-.66,right-.03,2.83,f-.66,
   ],3));
   canopy.setIndex([0,1,2,1,3,2,2,3,4,3,5,4,4,5,6,5,7,6]);canopy.computeVertexNormals();
   bay.add(new T.Mesh(own(canopy),glazing));
  }
 }
 // This bar is overhead only. Existing game passage threshold remains open.
 const pickupPortal=new T.Group();pickupPortal.name='KHH ARRIVAL R2 · pickup portal';g.add(pickupPortal);
 for(const side of [-1,1]){
  box(pickupPortal,0xaebcc0,a.portalX+side*(a.portalWidth/2+.046),1.12,a.front,.095,2.25,.16);
 }
 box(pickupPortal,0x91a8ad,a.portalX,2.61,a.front-.09,a.portalWidth+.18,.11,.16);
 header(pickupPortal,'1F　接送出口',2.62,a.portalX,2.86,a.front-.18,'#315960',-1);
 const wallPanel=0xe3e4dd;
 // Close the visible voids found in the first fixed-angle review. Each
 // end-wall group cuts away independently when the orbit camera is outside.
 const leftReturn=new T.Group(),rightReturn=new T.Group();
 leftReturn.name='KHH ARRIVAL R2 · west return';rightReturn.name='KHH ARRIVAL R2 · domestic passage return';
 g.add(leftReturn,rightReturn);
 const wall=(group,x,start,end)=>{
  box(group,wallPanel,x,a.ceiling*.5,(start+end)*.5,.15,a.ceiling,end-start);
  box(group,0xb5bcc0,x+(x<0?.084:-.084),.14,(start+end)*.5,.03,.25,end-start);
 };
 wall(leftReturn,a.left,a.wallZ,a.front);
 const domesticZ=a.domestic.z,walkHalf=a.domestic.clearWidth/2;
 wall(rightReturn,a.right,a.wallZ,domesticZ-walkHalf);
 wall(rightReturn,a.right,domesticZ+walkHalf,a.front);
 box(rightReturn,wallPanel,a.right,3.02,domesticZ,.15,1.32,walkHalf*2);
 const domesticSign=header(rightReturn,'國內航廈',1.76,a.right-.09,2.68,domesticZ,'#405e60');
 domesticSign.rotation.y=-Math.PI/2;
 // Retain a clear visual opening at eye height and seal the gap above it.
 const frontBand=new T.Group();frontBand.name='KHH ARRIVAL R2 · façade fascia';g.add(frontBand);
 box(frontBand,0xd7ddd9,0,3.31,a.front-.10,a.right-a.left,.74,.14);
 box(frontBand,0xadbaba,0,2.945,a.front-.098,a.right-a.left,.040,.16);
 const rearBand=new T.Group();rearBand.name='KHH ARRIVAL R2 · rear ceiling closure';g.add(rearBand);
 const lift=a.lift;
 const rearSide=(from,to)=>{
  const span=to-from,x=(from+to)/2;
  box(rearBand,wallPanel,x,a.ceiling*.5,a.wallZ,span,a.ceiling+.03,.15);
  box(rearBand,0xb5bcc0,x,.15,a.wallZ+.10,span,.28,.04);
 };
 rearSide(a.left,lift.x-lift.clearWidth/2);
 rearSide(lift.x+lift.clearWidth/2,a.right);
 const liftPortal=new T.Group();liftPortal.name='KHH ARRIVAL R2 · wayfinding to 3F';rearBand.add(liftPortal);
 const J=lift.clearWidth/2;
 const height=a.ceiling-lift.clearHeight;
 box(liftPortal,wallPanel,lift.x,lift.clearHeight+height/2,a.wallZ,lift.clearWidth,height+.02,.15);
 for(const side of [-1,1]){
  const x=lift.x+side*(J+.035);
  box(liftPortal,0x9caeb0,x,lift.clearHeight/2,a.wallZ+.075,.070,lift.clearHeight,.14);
  box(liftPortal,0xd5ded8,x,lift.clearHeight/2,-5.49,.028,lift.clearHeight,.05);
 }
 box(liftPortal,0x97a9aa,lift.x,lift.clearHeight+.043,-5.47,lift.clearWidth+.14,.086,.14);
 header(liftPortal,'↑ 3F　出境報到',2.25,lift.x,2.76,-5.46,'#315960').name='KHH ARRIVAL R2 · lift identification';
 // The game changes maps at the passage edge; a very shallow inside
 // surround makes that threshold read as an opening, not a missing wall.
 for(const side of [-1,1]){
  box(liftPortal,0xb6c3bf,lift.x+side*(J+.038),1.14,-5.77,.074,2.28,.45);
 }
 box(liftPortal,0x6d828a,lift.x,2.328,-5.76,lift.clearWidth,.08,.43);
 // Cabin is beyond the game transition plane; it is a sight-line cue,
 // not a fake door or a new interaction.
 box(liftPortal,0x879da1,lift.x,1.15,-6.58,lift.clearWidth,.1+lift.clearHeight,.12);
 box(liftPortal,0xd9e5dc,lift.x,2.20,-6.50,lift.clearWidth-.27,.055,.12,true);
 box(liftPortal,0xb0bdb7,lift.x,-.05,-6.06,lift.clearWidth,.09,1.08);
 // Public service frontage is shallow and edge-aligned, leaving all
 // gameplay footprints and circulation decisions to the room registry.
 const F=a.frontage;
 const service=new T.Group();service.position.set(F.cx,0,-4.94);service.name='KHH ARRIVAL R2 · service frontage';g.add(service);
 const facePlate=(parent,tag,w,h,y,z,tint,heading,small)=>{
  const label=texture(640,128,(k,W,H)=>{
   k.fillStyle='#f4f0e6';k.fillRect(0,0,W,H);
   const glyphs=Array.from(heading).length,primary=Math.min(glyphs<=5?79:62,Math.floor((W-54)/glyphs));
   k.fillStyle=tint;k.fillRect(0,0,10,H);
   k.font='bold '+primary+'px sans-serif';k.textAlign='center';k.textBaseline='middle';
   k.fillText(heading,W*.51,47);
   k.fillStyle='#394745';k.font='bold 26px sans-serif';k.fillText(small,W*.51,104);
  });
  const mesh=new T.Mesh(own(new T.PlaneGeometry(w,h)),own(new T.MeshBasicMaterial({map:label})));
  mesh.position.set(0,y,z);mesh.name=tag;parent.add(mesh);return mesh;
 };
 const panel=(parent,u,v,y,h,t,mat)=>{
  const x=(u[0]+v[0])/2,z=(u[1]+v[1])/2,len=Math.hypot(v[0]-u[0],v[1]-u[1]);
  const node=mat?new T.Mesh(own(new T.PlaneGeometry(len+.006,h)),mat):box(parent,t,x,y,z,len+.006,h,.044);
  if(mat){node.position.set(x,y,z);parent.add(node);}
  node.rotation.y=-Math.atan2(v[1]-u[1],v[0]-u[0]);return node;
 };
 // The center has a flat header; the segmented shallow return rounds the
 // two exposed ends without adding a box to the path down the hall.
 const round=.27,half=F.width/2;
 const ends=[[-half,-.25],[-half,.02],[-half+.04,.18],[-half+.13,.30],[-half+round,.35]];
 const outline=[...ends,...ends.slice().reverse().map(([x,z])=>[-x,z])];
 const smoked=own(new T.MeshBasicMaterial({color:0xa6c6ca,opacity:.32,transparent:true,side:T.DoubleSide,depthWrite:false}));
 const silver=0xc1c9c6;
 box(service,0x6d807e,0,.58,-.07,F.width-.11,1.11,.49);
 for(let i=1;i<outline.length;i++){
  const u=outline[i-1],v=outline[i];
  panel(service,u,v,.08,.15,silver);
  panel(service,u,v,.626,1.02,0x546762);
  panel(service,u,v,1.504,.73,0,smoked);
  panel(service,u,v,2.074,.415,0xf0ede4);
 }
 box(service,0xf0ede4,0,2.21,-.025,F.width-.20,.194,.58);
 for(const x of [-1.21,0,1.21])box(service,silver,x,1.513,.352,.035,.73,.038);
 facePlate(service,'KHH ARRIVAL R2 · service white header',F.width-.58,.36,2.075,.379,'#455d58','昇恆昌　顧客服務中心','Customer Service');
 const bank=new T.Group();bank.position.set(F.bankX,0,-4.94);bank.name='KHH ARRIVAL R2 · bank storefront';g.add(bank);
 box(bank,0x9ca9a7,0,1.15,.03,F.bankWidth,2.25,.36);
 pane(bank,F.bankWidth-.14,1.47,0,1.03,.26);
 box(bank,0x783840,0,.29,.196,F.bankWidth,.45,.24);
 box(bank,0x7d343b,0,2.07,.206,F.bankWidth+.13,.48,.25);
 box(bank,aluminium,0,1.12,.27,.056,1.48,.089);
 facePlate(bank,'KHH ARRIVAL R2 · bank white header',F.bankWidth-.13,.34,2.10,.34,'#78333d','臺灣銀行','Bank of Taiwan');
 // Split rhythm of black slots, pale plaster and soft strips. Leave the
 // broad centre free of opaque ceiling where an elevated camera looks down.
 const lid=new T.Group();lid.name='KHH ARRIVAL R2 · full ceiling near eye level';g.add(lid);
 // Main deck sits above the lower bands. Rectangular plaster surrounds
 // are assembled around voids so each lit recess has actual depth.
 const coffers=new T.Group();coffers.name='KHH ARRIVAL R2 · recessed ceiling coffers';lid.add(coffers);
 box(lid,0xdedfd5,0,a.ceiling+.34,0,24.2,.18,10.85);
 for(const z of [-3.41,3.41]){
  box(lid,0xe4e4db,0,a.ceiling+.13,z,24.2,.19,4.02);
 }
 const rw=2.48,rz=1.58,centers=[-9.52,-4.80,0,4.80,9.52],rim=0xdfdfd6;
 let until=-12.1;
 for(const x of centers){
  const start=x-rw/2,end=x+rw/2;
  box(coffers,rim,(until+start)/2,a.ceiling+.09,0,start-until,.16,2.84);
  for(const z of [-1,1]){
   box(coffers,rim,x,a.ceiling+.09,z*(1.42+rz/2)/2,rw,.16,1.42-rz/2);
   box(coffers,0xb2b9b6,x,a.ceiling+.07,z*rz/2,rw,.075,.072);
   box(coffers,0xe1e8e0,x,a.ceiling+.119,z*(rz/2-.040),rw-.19,.035,.055,true);
  }
  for(const sign of [-1,1]){
   box(coffers,0xb7bfba,x+sign*rw/2,a.ceiling+.07,0,.072,.075,rz);
   box(coffers,0xe1e8e0,x+sign*(rw/2-.043),a.ceiling+.119,0,.055,.035,rz-.12,true);
  }
  until=end;
 }
 box(coffers,rim,(until+12.1)/2,a.ceiling+.09,0,12.1-until,.16,2.84);
 for(const z of [-3.52,-2.72,2.74,3.50]){
  box(lid,0xd3d5ce,0,a.ceiling,z,23.86,.12,.17).name='KHH ARRIVAL R2 · long recessed light housing';
  box(lid,0xe3ece7,0,a.ceiling-.077,z,23.76,.031,.038,true).name='KHH ARRIVAL R2 · long strip light';
 }
 for(const x of [-9.30,-5.60,-1.86,1.86,5.60,9.30]){
  for(const z of [-3.16,3.16])box(lid,0x283238,x,a.ceiling-.008,z,1.03,.036,.58);
  for(const z of [-2.30,-1.61,1.61,2.30])for(const dx of [-.90,.90]){
   const lamp=disc(lid,0xf2eee0,x+dx,a.ceiling+.023,z,.105,.026,.105,true);
   lamp.name='KHH ARRIVAL R2 · inset spot';
  }
  for(const z of [-1.22,1.22]){
   box(lid,0x9daeb3,x,a.ceiling-.060,z,2.45,.027,.035);
   box(lid,0xe3eceb,x,a.ceiling-.081,z,2.33,.022,.030,true);
  }
 }
 // These are the two tall fixtures in the foreground of the eastward
 // game route. Their collisions and interactions are never changed here.
 const foreground=[bank,g.getObjectByName('KHH facility · store')].filter(Boolean)
  .map(node=>({node,bounds:new T.Box3().setFromObject(node)}));
 return {view(player,camera){
  const focus={x:player.x,y:(player.y??0)+1.10,z:player.z};
  for(const {node,bounds} of foreground)node.visible=!arrivalSightBlocked(camera,focus,bounds);
  lid.visible=camera.y<a.ceiling+.08;
  leftReturn.visible=camera.x>a.left-.03;
  rightReturn.visible=camera.x<a.right+.03;
  frontBand.visible=camera.z<a.front+.03;
  rearBand.visible=camera.z>a.wallZ-.03;
  const x=arrivalLineCrossesFacade(camera,player,a.front);
  for(const {bay,left,right} of architecture)bay.visible=x===null||x<left-.48||x>right+.48;
  for(const info of pierRanges)info.pier.visible=x===null||Math.abs(info.x-x)>.73;
 }};
}
