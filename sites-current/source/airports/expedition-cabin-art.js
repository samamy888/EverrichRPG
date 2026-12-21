// Original low-poly cabin for the fictional Skybloom expedition service.
const rowZ=[5.10,3.62,2.14,.66,-.82,-2.30,-3.78,-5.26];
const rows=Object.freeze(rowZ.map((z,i)=>Object.freeze({z,n:8+i})));
export const cabinBlocks=Object.freeze(rows.flatMap(({z})=>[-1,1].map(side=>Object.freeze({
 minX:side<0?-2.86:.72,maxX:side<0?-.72:2.86,minZ:z-.57,maxZ:z+.38
}))));
export function cabinCameraCutaway(player,camera){
 const outside=camera?.isOrthographicCamera===true;
 const dx=camera?.x??0,dy=camera?.y??1.3,dz=camera?.z??0,playerZ=player?.z??0;
 return {
  canopy:!outside&&dy<=3.03,
  west:dx>-3.18,east:dx<3.18,
  aft:outside?dz<=7.91&&dz-playerZ<1.14:dz<=8.19,
  fore:outside?dz>=-7.91&&playerZ-dz<1.14:dz>=-8.19,
 };
}
export function dressExpeditionCabin({T,g,box,disc,sphere,sign,own,texture}){
 const mk=(title,p=g)=>{const a=new T.Group();a.name='SKYBLOOM · '+title;p.add(a);return a;};
 const fittings=mk('cabin fittings'),canopy=mk('ceiling + overhead bins');
 const walls={west:mk('port side panel'),east:mk('starboard side panel')};
 const ends={aft:mk('aft bulkhead'),fore:mk('forward bulkhead')};
 const enamel=0xf1eee1,frame=0xc5c9c4,ink=0x1b4c55,wood=0xe2c089,slate=0x495c65;
 const paint=(name,size,draw)=>texture(size[0],size[1],draw);
 // The generic terminal slab is disabled: build a continuous cabin floor here.
 box(fittings,0x778b8c,0,-.124,0,6.29,.246,16.20).name='SKYBLOOM · continuous cabin floor';
 for(const side of [-1,1]){
  box(fittings,0x849092,side*1.901,-.003,0,2.42,.012,16.12);
  box(fittings,0xc3d0ca,side*3.098,.021,0,.107,.042,16.16);
 }
 const carpet=paint('aisle carpet',[176,1024],(a,w,h)=>{
  a.fillStyle='#456366';a.fillRect(0,0,w,h);
  for(let i=0;i<116;i++){a.fillStyle=i%2?'#4a6b6b':'#3d6060';a.fillRect(0,i*9,w,2);}
  for(const x of [8,w-12]){a.fillStyle='#95b5a1';a.fillRect(x,0,4,h);}
  for(const x of [16,w-18]){a.fillStyle='#769688';a.fillRect(x,0,2,h);}
 });
 const floor=new T.Mesh(own(new T.PlaneGeometry(1.40,15.86)),own(new T.MeshStandardMaterial({map:carpet,roughness:.94})));
 floor.rotation.x=-Math.PI/2;floor.position.y=.009;fittings.add(floor);
 const cabinView=paint('window view',[360,400],(a,w,h)=>{
  const grad=a.createLinearGradient(0,0,0,h);
  grad.addColorStop(0,'#4388b4');grad.addColorStop(.64,'#99cbd7');grad.addColorStop(1,'#d6e4db');
  a.fillStyle=grad;a.fillRect(0,0,w,h);
  for(let i=0;i<8;i++){
   a.beginPath();a.ellipse(27+i*51,h*.73+(i%3)*41,72+(i%2)*10,23,0,0,Math.PI*2);
   a.fillStyle=i%2?'#e7eeea':'#d8ebe7';a.fill();
  }
 });
 const mask=paint('oval crop',[96,128],(a,w,h)=>{
  a.fillStyle='#fff';a.beginPath();a.ellipse(w*.5,h*.5,w*.47,h*.48,0,0,Math.PI*2);a.fill();
 });
 // Alpha maps read green; the untouched Canvas area has RGB zero.
 const viewMat=own(new T.MeshBasicMaterial({map:cabinView,alphaMap:mask,alphaTest:.50,side:T.DoubleSide}));
 const glassShape=own(new T.PlaneGeometry(.90,1.24));
 for(const side of [-1,1]){
  const wall=side<0?walls.west:walls.east;
  const centerX=side*3.09;
  box(wall,enamel,side*3.16,1.65,0,.17,3.33,15.96);
  box(wall,0xd1d4cc,side*3.047,.47,0,.185,.94,15.96);
  box(wall,0xa3b7ac,side*3.022,.998,0,.11,.070,15.96);
  for(const {z} of rows){
   const rim=disc(wall,0x8baaad,side*3.02,1.76,z,1.37,.11,.99);
   rim.rotation.z=Math.PI/2;rim.name='SKYBLOOM · oval window surround';
   const tile=new T.Mesh(glassShape,viewMat);
   tile.position.set(side*2.969,1.76,z);tile.rotation.y=-side*Math.PI/2;
   tile.name='SKYBLOOM · scenic cloud illustration';
   wall.add(tile);
   box(wall,0xabb9b2,centerX,.603,z-.74,.10,1.21,.038);
  }
  for(const {z,n} of rows){
   const bin=mk('overhead service bin '+n,canopy);
   box(bin,enamel,side*2.39,2.84,z,1.21,.36,1.43);
   box(bin,frame,side*2.31,2.682,z,1.31,.063,1.41);
   box(bin,ink,side*1.728,2.774,z,.086,.08,.29);
   box(bin,0xffe8bd,side*1.792,2.65,z,.083,.036,1.37,true);
  }
 }
 for(const {z,n} of rows){
  for(const side of [-1,1]){
   const row=mk('row '+n+' '+(side<0?'A–C':'D–F'),fittings);
   for(let j=0;j<3;j++){
    const x=side*(1.03+j*.655),highlight=n===12&&side<0&&j===2;
    const tone=highlight?0xc39858:(n%2?0x265b65:0x285466);
    const letter=side<0?'CBA'[j]:'DEF'[j];
    box(row,slate,x,.118,z+.04,.335,.225,.56);
    box(row,highlight?0xd1a469:tone,x,.368,z+.053,.55,.177,.63);
    box(row,tone,x,.744,z-.329,.544,.847,.153);
    box(row,highlight?0xf1cb8e:0x749ca0,x,1.106,z-.277,.510,.207,.124);
    box(row,0xd0d5cb,x,.528,z-.437,.294,.040,.078);
    box(row,0x849897,x+side*.274,.570,z+.036,.085,.045,.52);
    box(row,0x546f75,x+side*.274,.465,z+.095,.044,.186,.058);
    if(highlight){
     const txt=sign(row,'12A',x,1.269,z-.248,.46,'#805523');
     txt.scale.y=.90;
    }
   }
   const id=sign(row,String(n),side*.956,1.689,z-.22,.435,n===12?'#a5743b':'#245663');
   id.name='SKYBLOOM · row number '+n;id.scale.y=.95;
  }
 }
 for(const side of [-1,1]){
  const z=side*8.09,end=side>0?ends.aft:ends.fore;
  for(const flank of [-1,1])box(end,enamel,flank*2.29,1.42,z,1.76,2.94,.17);
  box(end,frame,0,2.86,z,6.25,.28,.17);
  box(end,0x7a9692,0,1.23,z,2.74,2.47,.14).name='SKYBLOOM · stationary cabin bulkhead door';
  box(end,0xa5b7ad,0,1.25,z-side*.084,.022,2.43,.022);
  const divider=sign(end,side>0?'天穹探險航空':'客艙前方',0,2.38,z-side*.108,2.24,'#255a64');
  divider.rotation.y=side>0?Math.PI:0;divider.scale.y=.70;
  for(const x of [-2.66,2.66])box(end,wood,x,.395,z-side*.475,.77,.68,.70);
 }
 box(canopy,0xe4e6de,0,3.27,0,5.85,.19,15.97);
 box(canopy,0xbac8c0,0,3.147,0,1.42,.087,15.9);
 for(const x of [-.52,.52])box(canopy,0xffefca,x,3.086,0,.138,.041,15.86,true);
 return {view(player,position,_dt,_reduced,camera){
  const cut=cabinCameraCutaway(player,{x:position?.x,y:position?.y,z:position?.z,isOrthographicCamera:camera?.isOrthographicCamera});
  canopy.visible=cut.canopy;
  walls.west.visible=cut.west;walls.east.visible=cut.east;
  ends.aft.visible=cut.aft;ends.fore.visible=cut.fore;
 }};
}
