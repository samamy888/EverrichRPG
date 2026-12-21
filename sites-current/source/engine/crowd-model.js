import {travelerProfile,staffProfile,nearestTraveler} from '../airports/traveler-dialogue.js';
import {cToonMaterial,setCToonFaceUV} from '../c-toon.js';
import {crowdFaceFront,crowdFaceGeometry,crowdSmileGeometry} from './c-crowd-face.js';
import {cHeight,cHeightScale,cBeanFace} from '../c-proportions.js';
import {airportStaffFor,caseArmFit,skirtLegFit} from '../airports/c-airport-staff.js';
import {everrichUniformFor,everrichNavy,everrichCoral} from '../airports/everrich-uniform.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {CHIBI,npcHeightScale} from '../chibi-rig.js';
import {clerkMotion,crowdShoeLift,denim,denimCuff,khhUniform,longSkirt,shortSkirt,skirtGait,trolleyPose,travelLook} from '../airports/kaohsiung-character.js';
export const walk=(x,z,toX,toZ,bag=0)=>({x,z,toX,toZ,bag,role:'traveler'});
export const wait=(x,z,yaw=0,bag=0)=>({x,z,yaw,bag,role:'traveler'});
export const clerk=(x,z,role='shop',yaw=0)=>({x,z,yaw,role});
// Alternate looks by traveler order, not by a random draw, so even
// small scenes remain balanced. Colors and outfits vary independently.
export function crowdLooks(list){
 let travelers=0,staff=0;
 return list.map(p=>{
  const n=p.role==='traveler'?travelers++:staff++;
  return {form:n%2?'female':'male',hair:Math.floor(n/2)%3};
 });
}
export function crowdPose(p,idx,t,out={}){
 const dx=(p.toX??p.x)-p.x,dz=(p.toZ??p.z)-p.z,d=Math.hypot(dx,dz);
 const phase=idx*1.771;
 if(d<.001){
  out.x=p.x;out.z=p.z;out.yaw=(p.yaw??0)+.16*Math.sin(t*.8+phase);out.gait=0;
  out.bob=.009*Math.sin(t*2+phase);out.distance=0;return out;
 }
 const speed=.74+(idx%5)*.095,running=d/speed,hold=.75+idx%3*.24;
 const period=2*(running+hold),elapsed=(t+phase)%period,forward=elapsed<running+hold;
 const u=Math.min(1,(forward?elapsed:elapsed-running-hold)/running);
 const x=forward?u:1-u;
 out.x=p.x+x*dx;out.z=p.z+x*dz;
 out.yaw=Math.atan2(dx,dz)+(forward?0:Math.PI);
 out.gait=u<1?Math.sin(elapsed*speed*10.5):0;
 out.distance=(2*Math.floor((t+phase)/period)+(forward?u:1+u))*d;
 out.bob=Math.abs(out.gait)*.027;
 return out;
}

export function createAirportCrowd({T,id,g,list,floorHeight=()=>0,renderRange=Infinity,khh=false,reduced=()=>false,cFigurine=false}){
 if(!list?.length)return null;
 g.name='CROWD · '+id;
 const looks=crowdLooks(list);
 const visitors=list.map((p,i)=>{const data=travelerProfile(id,i,looks[i].form,p);return data?{...data,x:p.x,z:p.z,y:1.42}:null;});
 const staffers=list.map((p,i)=>staffProfile(id,i,looks[i].form,p));
 const visibleVisitors=[],visibleStaff=[];
 const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.86});
 const figureTone=cFigurine?cToonMaterial():mat;
 const faceTone=cFigurine?cToonMaterial({face:true}):mat;
 const paintTone=cFigurine?cToonMaterial({paint:true}):mat;
 const block=new T.BoxGeometry(1,1,1),round=new T.SphereGeometry(.5,10,7);
 const box=new T.InstancedMesh(block,mat,list.length*(khh?38:20)),ball=new T.InstancedMesh(round,figureTone,list.length*(cFigurine?31:khh?13:8));
 const tamp=khh?new T.CylinderGeometry(.32,.5,1,12):null;
 const skirts=tamp?new T.InstancedMesh(tamp,mat,list.length*2):null;
 if(skirts)skirts.name='KHH · skirts';
 box.name='CROWD · outfits, luggage and badges';ball.name='CROWD · faces';
 const cGeometries=[];
 const forge=(geometry,name,n,tone=figureTone)=>{
  cGeometries.push(geometry);
  const m=new T.InstancedMesh(geometry,tone,list.length*n);m.name='C travelers · '+name;return m;
 };
 const lathe=points=>new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),24);
 const soft=cFigurine?forge(new RoundedBoxGeometry(1,1,1,2,.22),'rounded clothes, uniforms and luggage',26):null;
 const faceMesh=cFigurine?forge(crowdFaceGeometry(T),'carved short-neck heads',1,faceTone):null;
 if(faceMesh)setCToonFaceUV(faceMesh.geometry,true);
 const smileMesh=cFigurine?forge(crowdSmileGeometry(T),'painted smile',1,paintTone):null;
 const skirtMesh=cFigurine?forge(lathe([[.5,-.50],[.5,-.44],[.42,-.05],[.32,.49]]),'molded skirts',1):null;
 function scalp(bob){
  const a=[],idx=[],N=32,R=14;
  for(let v=0;v<=R;v++)for(let j=0;j<=N;j++){
   const k=j/N*Math.PI*2,c=Math.cos(k),u=v/R,hem=(bob?2.60:2.20)-(bob?1.24:.87)*Math.max(0,c)+.12*Math.cos(2*k+.7)*Math.max(0,c);
   const t=.002+u*hem;
   const ride=.018*Math.cos(k*6+u*2)*Math.sin(Math.PI*u);
   a.push(Math.sin(k+.11*Math.sin(Math.PI*u))*Math.sin(t)*(.50+ride),Math.cos(t)*.50,Math.cos(k)*Math.sin(t)*(.50+ride));
   if(v&&j){const l=v*(N+1)+j;idx.push(l-N-2,l-1,l-N-1,l-N-1,l-1,l);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(idx);g.computeVertexNormals();return g;
 }
 const crop=cFigurine?forge(scalp(false),'swept crop',1):null;
 const bob=cFigurine?forge(scalp(true),'soft bob',1):null;
 const newMeshes=cFigurine?[soft,faceMesh,skirtMesh,crop,bob,smileMesh]:[];
 const newSlots=new Map();
 const meshes=[...(skirts?[box,ball,skirts]:[box,ball]),...newMeshes];
 for(const m of meshes){m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;g.add(m);}
 const clothing=[0x945856,0x2e5967,0xb2854f,0x66836c,0x767ca1,0x38515e,0xca9b87,0xa1a28d,0x853f56,0x5e7c8a];
 const skin=[0xd29775,0xf7c8a3,0xe0ad8d,0xa87559,0xc28c6e,0xeec0a0];
 const hair=[0x322d2d,0x674438,0x231f21,0x9b744d];
 const shade=new T.Color(),pivot=new T.Object3D(),part=new T.Object3D(),pose={};
 const V=new T.Vector3(), U=new T.Vector3(0,1,0);
 let bi=0,si=0,ki=0,last=-Infinity,px=Infinity,mold=false,bounce=0;
 const countsAt=m=>{if(m===box)return bi++;if(m===ball)return si++;if(m===skirts)return ki++;const n=newSlots.get(m)??0;newSlots.set(m,n+1);return n;};
 const stamp=(mesh,co)=>{
  part.updateMatrix();
  if(mold){
   const e=part.matrix.elements,y=e[13];
   // The whole face, hair and cap follow the same axis as the head.
   const a=y-bounce, f=cHeightScale(a), h=a>.88, wide=h?1.08:a<.11?1.10:.99;
   for(const i of [0,4,8,12])e[i]*=wide;
   for(const i of [1,5,9])e[i]*=f;
   if(h)for(const i of [2,6,10,14])e[i]*=1.07;
   e[13]=cHeight(a)+bounce;
  }
  part.matrix.premultiply(pivot.matrix);
  const n=countsAt(mesh);mesh.setMatrixAt(n,part.matrix);mesh.setColorAt(n,shade.setHex(co));
 };
 const rod=(co,a,b,w,d=w,geometry=box)=>{
  V.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  const len=V.length();
  part.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);
  part.quaternion.setFromUnitVectors(U,V.multiplyScalar(1/Math.max(len,.0001)));
  part.scale.set(w,len,d);stamp(geometry,co);
 };
 const put=(mesh,co,x,y,z,sx,sy,sz,pitch=0,roll=0)=>{
  part.position.set(x,y,z);part.rotation.set(pitch,0,roll);part.scale.set(sx,sy,sz);stamp(mesh,co);
 };
 const rect=(...a)=>put(box,...a),orb=(...a)=>put(ball,...a);
 function animate(t,playerX){
  if(t-last<1/30&&Math.abs(playerX-px)<8)return;
  last=t;px=playerX;bi=0;si=0;ki=0;newSlots.clear();visibleVisitors.length=0;visibleStaff.length=0;
  const minimalMotion=khh&&reduced();
  let travelers=0,staff=0,men=0,women=0,everrich=0;const roles={security:0,passport:0,airport:0,retail:0};
  for(let i=0;i<list.length;i++){
   const p=list[i];if(Math.abs(p.x-playerX)>renderRange)continue;
   crowdPose(p,i,t,pose);
   const visitor=visitors[i];
   if(visitor){
    visitor.x=pose.x;visitor.z=pose.z;visitor.floorY=floorHeight(pose.z);visitor.y=visitor.floorY+1.42+pose.bob*.6;
    visibleVisitors.push(visitor);
   }
   const staffer=staffers[i];
   if(staffer){
    staffer.x=pose.x;staffer.z=pose.z;staffer.floorY=floorHeight(pose.z);staffer.y=staffer.floorY+1.42+pose.bob*.6;
    visibleStaff.push(staffer);
   }
   const s=npcHeightScale(i),isStaff=p.role!=='traveler';
   const look=looks[i];
   if(isStaff)staff++;else{travelers++;if(look.form==='female')women++;else men++;}
   const uniform=khh&&isStaff?khhUniform((p.role==='security'||p.role==='passport')?'airport':p.kind??p.role):null;
   const wardrobe=khh&&!isStaff?travelLook(look.form,i):'trousers';
   const skirt=wardrobe==='long-skirt'?longSkirt:wardrobe==='short-skirt'?shortSkirt:null;
   const drag=khh&&!isStaff&&p.bag===1?trolleyPose(minimalMotion?0:pose.gait,pose.bob,minimalMotion?0:pose.distance):null;
   const retailWork=cFigurine?everrichUniformFor(p,look.form==='female'):null;
   const work=cFigurine?(retailWork??airportStaffFor(p)):null;
   const shift=(uniform||work)?clerkMotion(t,i,minimalMotion,cFigurine?!!retailWork:!['airport','security','passport'].includes(p.role)):null;
   if(retailWork){everrich++;roles.retail++;}else if(work)roles[work.variant]++;
   const shirt=work?.jacket??uniform?.jacket??(isStaff?(p.role==='beauty'?0x395770:p.role==='airport'?0x315f71:0x263e51):clothing[(i*7+id.length)%clothing.length]);
   const face=skin[(i*5+id.length)%skin.length],dark=hair[i%hair.length],pants=i%3===1&&!isStaff?0x585357:0x303c47;
   const walking=pose.gait*(minimalMotion?.25:.40);
   const gait=skirt?skirtGait(walking):walking;
   pivot.position.set(pose.x,floorHeight(pose.z),pose.z);pivot.rotation.y=pose.yaw;pivot.scale.setScalar(cFigurine?1+(s-1)*.72:s);pivot.updateMatrix();
   if(cFigurine){
    const pnt=work?.pants??(0x465568+((i%3===1)?0x1a1011:0));
    const v=pose.bob*.62, female=look.form==='female';
    const skirted=work?work.skirt:female&&(i%4===1||wardrobe.endsWith('skirt'));
    const hem=work?.skirt?.19:wardrobe==='long-skirt'?.14:.275;
    const round=(...q)=>put(soft,...q);
    const skinTone=face,eye=cBeanFace.ink;
    const brow=dark===0x9b744d?0x735243:0x513923;
    mold=true;bounce=v;
    const w=.956+(i%4)*.018;
    const muted=[0xad7987,0x566e91,0x8d655b,0x6a7c76][i%4];
    round(shirt,0,.635+v,-.017,.426*w,.338,.252);
    round(shirt,0,.744+v,-.018,.399*w,.153,.229);
    round(work?.shirt??(female?0xe1ccad:0xd5c8a9),0,.737+v,.123,.099,work?.variant==='coral'?.056:.117,.026);
    if(retailWork){
     const coral=work.variant==='coral';
     if(coral){
      orb(everrichNavy,0,.844+v,.055,.235,.065,.132);
      round(everrichNavy,.024,.756+v,.158,.064,.124,.038,-.13,.28);
      round(0xc78380,-.138,.567+v,.115,.058,.072,.018);
     }else{
      const l=work.variant==='navy'?0x394b6b:0x414b61;
      for(const side of [-1,1])rod(l,[side*.136,.763+v,.102],[side*.061,.621+v,.128],.041,.022,soft);
      if(work.variant==='navy')round(everrichNavy,0,.666+v,.151,.025,.149,.018);
     }
     round(0xdcccab,-.126,.715+v,.126,.075,.029,.019);
     for(const side of [-1,1])rod(0x2a3042,[side*.070,.805+v,.124],[.012,.549+v,.137],.008,.009,soft);
     round(0xf0dfcc,.014,.537+v,.146,.076,.060,.023);
    }
    if(work&&!retailWork){
     const check=work.variant==='security';
     const sleeveTab=check?0x91a4a6:0x98acbb;
     for(const d of [-1,1]){
      round(sleeveTab,d*.172,.769+v,.067,.072,.027,.055,0,d*.15);
      if(check)round(0x2b4652,d*.091,.633+v,.111,.069,.053,.025);
     }
     round(work.badge,-.133,.709+v,.132,.066,.026,.018);
     if(check){
      round(0x263846,0,.493+v,.117,.329,.043,.025);
      round(work.badge,.015,.496+v,.135,.037,.031,.016);
     }else{
      round(0x3f5871,0,.675+v,.145,.023,.143,.023,0,-.09);
     }
    }
    round(shirt,0,.821+v,-.009,.232,.068,.153);
    orb(skinTone,0,.867+v,-.010,.134,.126,.127);
    put(faceMesh,skinTone,0,1.105+v,0,.470*w,.483,.374);
    for(const d of [-1,1]){
     orb(skinTone,d*.224*w,1.082+v,-.002,.069,.089,.052);
     const ex=d*(isStaff?.087:.092)*w,ey=1.102;
     orb(eye,ex,ey+v,crowdFaceFront(ex,ey,w)+.002,.048,female?.092:.086,.018,0,d*.07);
     // Set the brows low enough to read beneath caps, not just on an unstyled head.
     const by=female?1.173:1.170,bx=ex-d*.001;
     orb(brow,bx,by+v,crowdFaceFront(bx,by,w)+.004,.049,.013,.012,0,d*(female?-.17:.20));
     if(female){
      const lx=ex+d*.020,ly=1.140;
      orb(0x2c1d1b,lx,ly+v,crowdFaceFront(lx,ly,w)+.004,.024,.008,.009,0,d*.32);
     }
     const a=d*walking;
     if(drag&&d>0){
      const shoulder=[.221,.748+v,-.008],grip=drag.grip,elbow=caseArmFit(shoulder,grip);
      // Two shaped sleeve sections follow the case instead of stretching the
      // torso-height arm into a single diagonal bar.
      rod(shirt,shoulder,elbow,.107,.117,soft);rod(shirt,elbow,grip,.091,.101,soft);
      orb(skinTone,...grip,.080,.096,.075);
     }else if(work&&((d>0&&(shift?.wave??0)>.002)||(d<0&&(shift?.stock??0)>.002))){
      const w1=shift?.wave??0,w2=shift?.stock??0;
      const start=[d*.214,.750+v,-.006];
      const elbow=[d*(.287+w1*.055),.632+v,.047];
      const hand=d>0?[.368+w1*.09,.530+v+w1*.49,.066+w1*.10]:[-.316,.515+v+w2*.085,.055+w2*.235];
      rod(shirt,start,elbow,.109,.127,soft);rod(shirt,elbow,hand,.093,.106,soft);
      orb(skinTone,...hand,.087,.094,.082);
      if(d<0&&w2>.23)round(work.shirt,hand[0],hand[1]+.016,hand[2]+.047,.086,.108,.055);
     }else{
      orb(shirt,d*.225,.692+v,-a*.057,.130,.167,.142,-a*.55);
      round(shirt,d*.239,.626+v,-a*.105,.114,.161,.133,-a*.56);
      orb(skinTone,d*.269,.518+v,-a*.15,.083,.091,.078);
     }
     const step=d*gait,z=step*.17,y=Math.max(0,step)*.070;
     if(skirted){
      const leg=skirtLegFit(hem);
      round(skinTone,d*leg.hip,leg.center+y*.43,z*.64,leg.width,leg.height,leg.depth,-step*.34);
     }else round(pnt,d*.099,.247+y,z,.138,.324,.146,-step*.60);
     round(work?0x292d37:0xdeceaf,d*.106,.034+y,z+.038,.163,.049,.211,-step*.48);
     round(work?0x33343d:skirted?0x795a62:0x526b78,d*.106,.066+y,z+.040,.154,.071,.203,-step*.48);
    }
    const my=1.003;
    put(smileMesh,0x884a3e,0,my+v,crowdFaceFront(0,my,w)+.0045,female?1.24:1.14,1,1);
    put(female&&look.hair!==2?bob:crop,dark,0,1.187+v,-.014,.525*w,.493,.433);
    if(work?.cap){
     orb(work.cap,0,1.373+v,-.026,.510*w,.138,.422);
     round(work.cap,0,1.335+v,.174,.329*w,.029,.151,-.09);
     orb(work.badge,0,1.374+v,.182,.043,.034,.018);
    }else if(work?.variant==='coral'){
     orb(everrichNavy,-.047,1.398+v,-.031,.341,.095,.333,-.18);
     round(0x384867,-.071,1.382+v,.105,.226,.028,.081,0,.23);
    }else if(female&&look.hair===2){
     orb(dark,.108,1.133+v,-.190,.176,.168,.169);
     orb(0xd8a075,.108,1.169+v,-.127,.101,.028,.112);
    }else if(female&&look.hair===1)orb(0xd2a779,-.175,1.172+v,.138,.062,.025,.022);
    if(skirted){
     put(skirtMesh,work?everrichCoral:muted,0,(.49+hem)*.5+v*.3,0,work?.375:.440,.49-hem,.320,gait*.045);
     if(work?.variant==='coral')rod(everrichNavy,[.093,.473+v*.3,.109],[.008,.194+v*.3,.161],.025,.012,soft);
    }else round(pnt,0,.438,0,.329,.115,.187);
    mold=false;
    if(drag){
     const grip=[drag.grip[0]*.99,cHeight(drag.grip[1]-v)+v,drag.grip[2]];
     const bag=[0x4a6b7b,0xad8463,0x658087,0x956a5e][i%4];
     round(bag,...drag.case,.263,.371,.253,-.19);
     rod(0x646a71,drag.socket,grip,.032,.032,soft);
     round(0x39424c,...grip,.120,.034,.044);
     for(const ax of [-.099,.099]){
      const [x,y,z]=drag.wheel;orb(0x313841,x+ax,y,z,.065,.086,.086,drag.wheelRoll);
     }
    }else if(p.bag===1){
     round(muted,.360,.205,-.236,.217,.341,.227);
     round(0x636976,.360,.430,-.245,.033,.196,.036);
     round(0x474e56,.360,.521,-.245,.115,.033,.040);
     for(const d of [-1,1])orb(0x354048,.360+d*.077,.049,-.260,.067,.067,.067);
    }else if(p.bag===2){
     mold=true;
     round(0x9f774e,0,.609+v,-.177,.302,.299,.164);
     round(0xb18a61,0,.643+v,-.257,.234,.111,.048);
     for(const d of [-1,1])round(0x977557,d*.139,.649+v,.129,.034,.231,.026);
    }
    mold=false;
    continue;
   }
   const r=CHIBI;
   for(const side of [-1,1]){
    const step=side*gait,lift=khh?crowdShoeLift(-step,!!skirt):0;
    rect(skirt?face:wardrobe==='denim'?denim:pants,side*r.hipX,(skirt?.143:r.leg.y)+lift,step*.19,...(skirt?[.135,.220,.145]:r.leg.size),-step);
    rect(skirt?0x744b51:0x35424a,side*r.hipX,.068+lift,.044+step*.24,skirt?.193:.259,.102,skirt?.233:.305,-step);
    if(wardrobe==='denim')rect(denimCuff,side*r.hipX,.127+lift,step*.21,.249,.049,.289,-step);
    if(khh){
     const y=pose.bob,m=shift?.wave??0,n=shift?.stock??0;
     const joint=[side*r.armX,.766+y,0];
     if(drag&&side>0){
      rod(shirt,joint,drag.grip,.125,.157);
      orb(face,...drag.grip,.117,.120,.126);
     }else if(m>.003&&side>0){
      const elbow=[.438+m*.098,.617+y+m*.076,.008+m*.058],hand=[.456+m*.138,.524+y+m*.510,.025+m*.151];
      rod(shirt,joint,elbow,.135,.150);rod(shirt,elbow,hand,.103,.119);orb(face,...hand,.103,.115,.106);
     }else if(n>.003&&side<0){
      const hand=[-.412,.524+y+n*.101,.016+n*.254];
      rod(shirt,joint,hand,.134,.144);orb(face,...hand,.108,.116,.11);
      if(n>.23)rect(uniform.accent,hand[0]-.012,hand[1]+.009,hand[2]+.064,.094,.129,.084);
     }else{
      rect(shirt,side*r.armX,.612+y,-side*walking*.11,.139,.254,.203,side*walking*.73);
      orb(face,side*r.armX,.476+y,-side*walking*.17,.112,.124,.13,side*walking*.73);
     }
    }else rect(shirt,side*r.armX,.612+pose.bob,-side*gait*.11,.139,.254,.203,side*gait*.73);
   }
   rect(shirt,0,r.torso.y+pose.bob,0,...r.torso.size);
   if(skirt){
    put(skirts,skirt.color,0,skirt.y+pose.bob*.45,0,skirt.wide,skirt.h,skirt.deep,gait*.09);
    rect(skirt.hem,0,skirt.y+skirt.h*.39+pose.bob*.45,.245,.494,.042,.021);
   }
   orb(face,0,r.head.y+pose.bob,0,...r.head.size);
   const y=pose.bob;
   if(look.form==='female'){
    // All variants share the same head size: blunt bob, side braid, tied hair.
    const length=look.hair===0?.39:look.hair===1?.51:.28;
    orb(dark,0,1.135+y,-.113,.586,length,.385);
    orb(dark,-.104,1.252+y,.079,.365,.176,.365,.17);
    if(look.hair===0){
     orb(dark,-.221,1.013+y,-.055,.139,.336,.250);
     orb(dark,.222,1.009+y,-.053,.133,.344,.250);
    }else if(look.hair===1){
     orb(dark,.194,.967+y,-.143,.144,.345,.186,-.22);
     orb(dark,.231,.814+y,-.105,.102,.225,.121,-.19);
     rect(0xb57d6b,.225,.855+y,-.036,.079,.043,.023);
    }else{
     orb(dark,-.093,1.23+y,-.251,.234,.244,.230);
     rect(0xa7bac3,-.19,1.179+y,.171,.104,.027,.028);
    }
   }else{
    orb(dark,0,r.hair.y+y,r.hairZ,...r.hair.size);
    if(look.hair===1)orb(dark,-.08,1.253+y,.064,.420,.165,.371,.18);
    if(look.hair===2&&!isStaff)rect(shirt,.022,1.241+y,.145,.397,.052,.309);
   }
   if(!isStaff&&i%7===4)rect(0xcabda9,0,.765+y,.222,.267,.094,.035);
   for(const side of [-1,1])rect(0x32323a,side*r.eyeX,r.eye.y+pose.bob,r.eyeZ,...r.eye.size);
   if(uniform){
    if(uniform.style==='apron'){
     rect(uniform.accent,0,.536+y,.217,.442,.395,.054);
     rect(0xd39b71,0,.504+y,.252,.245,.119,.025);
     for(const sign of [-1,1])rect(uniform.accent,sign*.15,.762+y,.213,.052,.125,.040);
    }else{
     rect(uniform.accent,0,.725+y,.218,.140,.135,.034);
     rect(uniform.style==='beauty'?0xf8ead9:0xd6dbe0,0,.630+y,.217,.043,.170,.019);
    }
    rect(uniform.badge,.180,.711+y,.224,.110,.044,.026);
   }else if(isStaff){
    rect(0xece3d3,0,.743+pose.bob,.212,.113,.128,.019);
    rect(p.role==='beauty'?0xc68d68:0x83b6c4,0,.704+pose.bob,.223,.046,.124,.015);
    rect(0xf0d093,.132,.695+pose.bob,.214,.098,.043,.019);
   }else if(drag){
    const bag=[0x4a6b7b,0xad8463,0x658087,0x956a5e][i%4];
    rect(bag,...drag.case,.263,.371,.253,-.19);
    rect(0xb1b8bb,drag.case[0],drag.case[1]+.021,drag.case[2]+.127,.201,.231,.019,-.19);
    rod(0x646a71,drag.socket,drag.grip,.037);
    rect(0x39424c,...drag.grip,.122,.038,.050);
    for(const ax of [-.099,.099]){
     const [x,y,z]=drag.wheel;
     orb(0x313841,x+ax,y,z,.066,.102,.102,drag.wheelRoll);
     rect(0x758692,x+ax*1.35,y,z,.011,.056,.019,drag.wheelRoll);
    }
   }else if(p.bag===1){
    const bag=[0x4a6b7b,0xad8463,0x658087,0x956a5e][i%4];
    rect(bag,.534,.228,-.23,.244,.391,.285);
    rect(0x666874,.534,.538,-.27,.038,.254,.042);
    rect(0x404a53,.534,.653,-.27,.137,.045,.049);
    for(const off of [-.086,.086])orb(0x313841,.534+off,.066,-.279,.080,.079,.080);
   }else if(p.bag===2){
    rect(0x766655,0,.562+pose.bob,-.259,.309,.314,.189);
    rect(0xac8a55,0,.579+pose.bob,-.359,.195,.141,.029);
    for(const side of [-1,1])rect(0x7a675a,side*.19,.627+pose.bob,.218,.029,.259,.014);
   }
  }
  box.count=bi;ball.count=si;if(skirts)skirts.count=ki;for(const mesh of newMeshes)mesh.count=newSlots.get(mesh)??0;
  for(const m of meshes){
   m.instanceMatrix.needsUpdate=true;
   if(m.instanceColor)m.instanceColor.needsUpdate=true;
  }
  g.userData.counts={travelers,staff,travelerLooks:{male:men,female:women}};g.userData.everrichUniforms=everrich;g.userData.cRoleCounts=roles;
 }
 return {animate,questTraveler:quest=>visibleVisitors.find(visitor=>visitor.quest===quest)??null,travelerNear:(position,opts)=>nearestTraveler(visibleVisitors,position,opts),
  staffNear:(position,opts)=>nearestTraveler(visibleStaff,position,opts),dispose(){for(const m of meshes)m.dispose();block.dispose();round.dispose();tamp?.dispose();for(const geom of cGeometries)geom.dispose();if(cFigurine){figureTone.dispose();faceTone.dispose();paintTone.dispose();}mat.dispose();}};
}
