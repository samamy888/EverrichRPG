import {markSeat} from './seat-interaction.js';
// Shared first-pass room kit for a new airport. Every fixture is explicit
// in the airport pack so Taoyuan geometry isn't mistaken for Kaohsiung.
export const terminalTemplates=Object.freeze(['terminal','retail','concourse','observation']);

export function renderAirportRoom({id,room,scene,T,g,box,disc,sphere,sign}){
 if(!terminalTemplates.includes(room.template))throw new Error('Unknown terminal-room template: '+room.template);
 const skin=room.style??{},b=room.visualBounds??room.bounds,back=b.minZ-.22,left=b.minX,right=b.maxX;
 const top=skin.clearHeight??4.35,color=skin.frame??0x849eab,gap=skin.baySpacing??2.4;
 const cx=(left+right)/2,cz=(b.minZ+b.maxZ)/2,w=right-left,d=b.maxZ-b.minZ;
 const owned=new Set(),own=x=>(owned.add(x),x);
 const glass=own(new T.MeshBasicMaterial({color:skin.glass??0xa8cfe1,transparent:true,opacity:.29,depthWrite:false,side:T.DoubleSide}));
 const c=(...args)=>box(g,...args);
 const lit=skin.lamp??0xf5e8ce,stone=skin.floor??0x9ba6a7;
 g.name='KIT · '+id;scene.background=new T.Color(skin.sky??0xa9c3d3);scene.fog=null;
 if(!room.bareFloor){c(0x4a626f,cx,-.31,cz,w+.64,.60,d+.80);c(stone,cx,-.032,cz,w+.6,.06,d+.64);}
 if(skin.rearWall!==false)for(let x=left+.18;x<right;x+=gap){
  const span=Math.min(gap-.12,right-x);
  if(span<=0)continue;
  const m=new T.Mesh(own(new T.PlaneGeometry(span,top-.31)),glass);
  m.position.set(x+span*.5,top*.51,back);g.add(m);
  c(color,x,top*.50,back,.11,top,.17);
  if(skin.roof!==false)c(0xe1e8e9,x+span*.5,top-.13,back+.79,span+.07,.24,1.52);
  if(skin.roof!==false)c(lit,x+span*.5,top-.265,back+1.23,span*.84,.047,.071,true);
 }
 if(skin.rearWall!==false)c(color,cx,top-.23,back,w,.14,.20);
 const set=room.fixtures??[],beltMarks=[];
 for(const item of set){
  const {x,z,type,label}=item;
  if(type==='counter'){
   c(item.color??0x547381,x,.45,z,1.38,.90,.73);
   c(0xe4d5bb,x,.925,z,1.52,.09,.82);
   if(label)sign(g,label,x,1.52,z+.04,1.49);
  }else if(type==='bench'){
   for(let i=-1;i<=1;i++){
    markSeat(c(item.color??0x648178,x+i*.51,.37,z,.47,.13,.58));
    c(item.color??0x648178,x+i*.51,.60,z-.24,.47,.42,.085);
    c(0x526575,x+i*.51,.17,z,.08,.31,.54);
   }
  }else if(type==='directory'&&label)sign(g,label,x,item.y??2.7,z,item.width??3.2);
 }
 for(const b of room.belts??[]){
  const w=b.maxX-b.minX,d=b.maxZ-b.minZ;
  c(0x466575,(b.minX+b.maxX)/2,.049,(b.minZ+b.maxZ)/2,w,.097,d);
  for(let j=0;j<8;j++){
   const along=b.vertical?b.minZ+(j+.5)*d/8:b.minX+(j+.5)*w/8;
   const mark=c(0xa9ced3,b.vertical?(b.minX+b.maxX)/2:along,.10,b.vertical?along:(b.minZ+b.maxZ)/2,b.vertical?w*.78:.08,.016,b.vertical?.08:d*.78,true);
   mark.userData.beltOrigin=along;mark.userData.belt=b;beltMarks.push(mark);
  }
 }
 const texture=(w,h,paint)=>{
  const cv=document.createElement('canvas');cv.width=w;cv.height=h;paint(cv.getContext('2d'),w,h);
  const map=own(new T.CanvasTexture(cv));map.colorSpace=T.SRGBColorSpace;return map;
 };
 let decor;
 if(room.decorate){
  // Small explicit geometry façade keeps provider-specific exports out of
  // the browser bundle when a room selects a different decorator.
  const geometry={Color:T.Color,Shape:T.Shape,ExtrudeGeometry:T.ExtrudeGeometry,Group:T.Group,BufferGeometry:T.BufferGeometry,Float32BufferAttribute:T.Float32BufferAttribute,Box3:T.Box3,MeshStandardMaterial:T.MeshStandardMaterial,Mesh:T.Mesh,PlaneGeometry:T.PlaneGeometry,MeshBasicMaterial:T.MeshBasicMaterial,DoubleSide:T.DoubleSide,Vector3:T.Vector3};
  decor=room.decorate({id,room,T:geometry,g,box,disc,sphere,sign,own,texture});
 }
 return {view(player,camera,dt,reduced,viewCamera){decor?.view?.(player,camera,dt,reduced,viewCamera);},lookout(t){decor?.replay?.(t);},setIslandName(name){decor?.setIslandName?.(name);},animate(t){
  decor?.animate?.(t);
  for(const n of beltMarks){
   const b=n.userData.belt;
   const min=b.vertical?b.minZ:b.minX,max=b.vertical?b.maxZ:b.maxX,span=max-min,travel=n.userData.beltOrigin-min+(b.dir??1)*(b.speed??1.8)*t;
   n.position[b.vertical?'z':'x']=min+travel-Math.floor(travel/span)*span;
  }
 },reveal(){},dispose(){
  g.traverse(n=>{if(n.material?.map&&!owned.has(n.material)){n.material.map.dispose();n.material.dispose();n.geometry.dispose();}});
  for(const obj of owned)obj.dispose();
 }};
}
