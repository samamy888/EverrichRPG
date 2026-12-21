import {dressCampusHead} from './chibi-campus-head.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Campus hybrid: B’s sculpted head and A’s simplified clothing, on the shared rig.
export function makeCampus({T,upper,root,limbs}){
 const top=new T.Group(),skirt=new T.Group(),feet=[],arms=[];
 top.name='CHIBI preset · female-campus';skirt.name='CHIBI · sculpted campus pleats';
 upper.add(top);root.add(skirt);
 const mats=new Map(),round=new T.SphereGeometry(.5,20,14),dot=new T.SphereGeometry(.5,12,8),facet=new RoundedBoxGeometry(1,1,1,1,.18);
 const skin=0xffcca8,cream=0xf1e0c1,trim=0xcfb998,blue=0x9db5d0,navy=0x28354c,leather=0xa56f4b;
 function mesh(parent,geometry,c,x,y,z,w=1,h=1,d=1){
  if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.88}));
  const m=new T.Mesh(geometry,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
 }
 const ell=(p,c,x,y,z,w,h,d)=>mesh(p,round,c,x,y,z,w,h,d);
 const small=(p,c,x,y,z,w,h,d)=>mesh(p,dot,c,x,y,z,w,h,d);
 const bevel=(p,c,x,y,z,w,h,d)=>mesh(p,facet,c,x,y,z,w,h,d);
 function curve(p,c,points,r){
  const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));
  return mesh(p,new T.TubeGeometry(path,10,r,5,false),c,0,0,0);
 }
 ell(top,skin,0,.855,.014,.146,.141,.155);
 dressCampusHead({T,top,ell,mesh,skin});
 // A's low-detail cropped cardigan: broad panels, softened edges and clean hems.
 bevel(top,blue,0,.682,.003,.320,.326,.241);
 for(const sign of [-1,1]){
  bevel(top,cream,sign*.125,.685,.004,.210,.331,.276).rotation.z=-sign*.051;
  bevel(top,trim,sign*.034,.685,.142,.023,.302,.018).rotation.z=-sign*.025;
  bevel(top,trim,sign*.133,.534,.011,.198,.038,.264);
  bevel(top,0xb9cee0,sign*.045,.799,.128,.083,.027,.046).rotation.z=sign*.36;
 }
 for(let i=0;i<3;i++)small(top,0xf4deab,.012,.689-i*.042,.134,.017,.017,.014);
 curve(top,0x916043,[[.160,.829,.069],[.111,.748,.160],[.024,.652,.157],[-.095,.561,.154],[-.222,.459,.141]],.014);
 bevel(top,leather,-.239,.454,.143,.182,.168,.111).rotation.z=-.12;
 bevel(top,0xb87d54,-.239,.482,.192,.155,.069,.033).rotation.z=-.12;
 small(top,0xe5bd78,-.236,.462,.213,.023,.023,.01);
 // Continuous ridged silhouette, rather than flat bars stuck on the front.
 const n=48,vs=[],ix=[];
 for(const [t,y] of [[0,.558],[.12,.534],[.85,.319],[1,.286]]){
  for(let i=0;i<n;i++){
   const a=i/n*2*Math.PI,fold=(i%4)/4;
   const ridge=(fold<.625?1-fold/.625:(fold-.625)/.375)*t*.026;
   vs.push(Math.sin(a)*(.181+.097*t+ridge),y,Math.cos(a)*(.135+.071*t+ridge));
  }
 }
 const geometry=new T.BufferGeometry();
 for(let k=0;k<3;k++)for(let i=0;i<n;i++){
  const a=k*n+i,b=k*n+(i+1)%n,c=a+n,d=b+n;ix.push(a,c,b,b,c,d);
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(vs,3));geometry.setIndex(ix);geometry.computeVertexNormals();
 const pleats=mesh(skirt,geometry,navy,0,0,0);pleats.material.side=T.DoubleSide;
 ell(skirt,0x263448,0,.539,0,.387,.061,.289);
 for(const {leg,arm,side} of limbs){
  const foot=new T.Group(),sleeve=new T.Group();leg.add(foot);arm.add(sleeve);feet.push(foot);arms.push(sleeve);
  bevel(sleeve,cream,-side*.025,-.085,0,.155,.278,.165).rotation.z=side*.13;
  bevel(sleeve,trim,.0,-.205,.002,.132,.049,.151);
  ell(sleeve,skin,.001,-.251,.009,.105,.112,.121);
  ell(foot,skin,0,-.145,0,.141,.332,.150);
  ell(foot,0xf2ebdf,0,-.281,.010,.146,.121,.151);
  bevel(foot,0xd2cbc1,0,-.363,.049,.180,.054,.259);
  bevel(foot,0xf9f1e5,0,-.331,.051,.172,.086,.239);
  for(const z of [.077,.108,.137])small(foot,0xd5c9bc,0,-.296,z,.079,.014,.017);
 }
 for(const o of [top,skirt,...feet,...arms])o.visible=false;
 return {top,skirt,feet,arms};
}
