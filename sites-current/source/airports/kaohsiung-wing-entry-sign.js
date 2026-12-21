// Grounded parallel signs outside the playable centreline. Keep each
// post, backing and printed face together under camera cutaways.
export function mountWingWayfinding({T,g,box,sign},{x,z,axis,wing,outerSide=0}){
 const group=new T.Group();
 group.name='KHH '+wing+' · fixed '+(axis==='x'?'entrance':'turn')+' wayfinding';
 group.userData.fixedWingWayfinding=true;
 g.add(group);
 const shape=(name,c,x,y,z,w,h,d)=>{
  const node=box(group,c,x,y,z,w,h,d);node.name='KHH wayfinding · '+name;return node;
 };
 const center=axis==='x'?2.55:2.50,wide=axis==='x'?2.55:4.10;
 const postX=x+(axis==='z'?outerSide*1.98:0);
 const postZ=z;
 const height=center+.16;
 shape('grounded base',0x69797c,postX,.072,postZ,.28,.14,.30);
 shape('steel post',0x6b848e,postX,(height+.03)*.5,postZ,.119,height-.03,.124);
 const name=axis==='x'?(wing==='west'?'西翼　27–32 號門':'東翼　21–26 號門'):(wing==='west'?'西翼 27–32 · 轉彎往前':'東翼 21–26 · 轉彎往前');
 shape('solid backing',0x274b5d,x,center,z,axis==='x'?.126:wide+.10,.65,axis==='x'?wide+.10:.126);
 for(const side of [-1,1]){
  const plate=sign(group,name,x+(axis==='x'?side*.067:0),center,z+(axis==='z'?side*.067:0),wide,'#214c60');
  plate.name='KHH wayfinding · printed face';plate.rotation.y=axis==='x'?side*Math.PI/2:(side<0?Math.PI:0);
  plate.scale.y=axis==='x'?.89:.61;
 }
 return group;
}
