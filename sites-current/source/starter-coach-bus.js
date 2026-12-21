import {shuttleLogoData,shuttleWordmark} from './shuttle-logo.js';

export const coachAxles=Object.freeze([-1.65,-.93,1.50]);
export const coachBrandBlack='#000000';

export function dressStarterCoach({T,g,box,disc,sign,own=x=>x},bay){
 const coach=new T.Group();coach.name='Starter Island · EVERRICH Coach';
 g.add(coach);coach.position.set(bay.x,0,bay.z);
 const v=(c,x,y,z,w,h,d)=>box(coach,c,x,y,z,w,h,d);
 const pearl=0xf6f2ed, rubber=0x1d2228, glass=0x263845, reflection=0x517382, seam=0xc9c5c2;
 const shell=new T.Shape();
 shell.moveTo(-2.51,.40);
 // Wheel openings in the body itself, rather than tyres placed on top of side panels.
 for(const x of coachAxles){
  const r=.335,y=.40;
  shell.lineTo(x-r,y);
  shell.quadraticCurveTo(x-r,y+.30,x-.19,y+.31);
  shell.quadraticCurveTo(x,y+.36,x+.19,y+.31);
  shell.quadraticCurveTo(x+r,y+.30,x+r,y);
 }
 for(const [x,y] of [[2.43,.40],[2.54,.51],[2.55,1.06],[2.48,1.38],[2.27,1.98],[2.13,2.09],[-2.29,2.09],[-2.47,1.99],[-2.55,1.68],[-2.55,.55]])shell.lineTo(x,y);
 shell.closePath();
 const geometry=new T.ExtrudeGeometry(shell,{depth:1.469,bevelEnabled:true,bevelSize:.060,bevelThickness:.044,bevelSegments:3,curveSegments:6});
 geometry.translate(0,0,-1.469/2);
 const body=new T.Mesh(own(geometry),own(new T.MeshStandardMaterial({color:pearl,roughness:.68})));
 body.name='Coach · beveled body and wheel wells';coach.add(body);
 v(rubber,-.05,.35,0,4.62,.20,1.16);
 v(0xede9e3,-.62,2.175,0,1.14,.055,.81);

 // Windshield wraps down the sloped nose. Vertices are on the outside of the shell.
 const nose=new T.BufferGeometry();
 const frontX=y=>y<1.38?2.634-(y-1.06)*.219:2.564-(y-1.38)*.35;
 const windshield=[[1.28,-.655],[1.28,.655],[1.38,.706],[1.88,.65],[1.96,.55],[1.96,-.55],[1.88,-.65],[1.38,-.706]];
 nose.setAttribute('position',new T.Float32BufferAttribute(windshield.flatMap(([y,z])=>[frontX(y),y,z]),3));
 nose.setIndex([0,1,2,0,2,7,7,2,3,7,3,6,6,3,4,6,4,5]);nose.computeVertexNormals();
 const windshieldMesh=new T.Mesh(own(nose),own(new T.MeshStandardMaterial({color:glass,roughness:.52,side:T.DoubleSide})));
 windshieldMesh.name='Coach · sloping windshield';coach.add(windshieldMesh);
 v(rubber,2.624,.70,0,.052,.16,.58);
 v(0xa7aeb3,2.655,.69,0,.010,.015,.45);
 v(0xa7aeb3,2.655,.74,0,.010,.015,.45);
 v(glass,-2.629,1.64,0,.015,.20,.94);

 for(const side of [-1,1]){
  const z=.784*side;
  const strip=v(0x000000,-.34,.992,z,3.78,.58,.021);
  strip.name='Coach · black horizontal livery';
  v(glass,-.29,1.625,z,4.03,.61,.028);
  for(const x of [-1.57,-.80,-.03,.74,1.45])v(0x1d2c36,x,1.624,side*.802,.039,.60,.011);
  v(reflection,-.29,1.822,side*.800,3.98,.040,.012);
  v(glass,1.976,1.64,side*.787,.397,.57,.024);
  v(rubber,1.756,1.25,side*.796,.024,1.12,.014);
  v(rubber,2.193,1.25,side*.796,.024,1.12,.014);
  v(rubber,1.98,.69,side*.796,.445,.023,.014);
  v(0x42464a,2.12,1.12,side*.809,.066,.032,.012);
  v(rubber,2.24,1.57,side*.812,.17,.036,.098);
  v(glass,2.33,1.56,side*.865,.084,.125,.057);
  for(const x of [-.55,.59]){
   v(seam,x,.595,side*.781,.017,.24,.014);
   v(0x777b7d,x+.12,.639,side*.788,.12,.022,.012);
  }
  const head=v(0xfff0c5,2.626,.845,side*.533,.039,.105,.34);
  head.name='Coach · headlight';
  v(0xe6a04c,2.626,.935,side*.62,.039,.035,.16);
  v(0xa42b44,-2.622,.86,side*.585,.026,.165,.21);
  v(0xe6c0b1,-2.639,.827,side*.585,.009,.032,.145);
  const logo=sign(coach,shuttleWordmark,-.34,.992,side*.799,1.018,null,{plain:true,aspect:180/96,art:shuttleLogoData});
  if(logo)logo.rotation.y=side<0?Math.PI:0;
  for(const x of coachAxles){
   const tire=disc(coach,rubber,x,.30,side*.703,.60,.142,.60);tire.rotation.x=Math.PI/2;tire.name='Coach · tyre';
   const hub=disc(coach,0xbec7ca,x,.30,side*.777,.32,.023,.32);hub.rotation.x=Math.PI/2;
   const cap=disc(coach,0x718087,x,.30,side*.79,.13,.012,.13);cap.rotation.x=Math.PI/2;
  }
 }
 return coach;
}
