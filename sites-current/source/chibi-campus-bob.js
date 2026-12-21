// Single continuous sculpted bob. The same sections define the part, fringe,
// strand grooves and the bob's edge so there are no overlapping bangs.
export function campusBob(T){
 const sections=128,bands=40,p=[],idx=[],colors=[];
 const keys=[
  [-Math.PI,2.56],[-2.55,2.54],[-1.84,2.51],[-1.53,2.43],[-1.32,2.29],[-1.19,1.80],[-.91,1.61],[-.79,1.58],
  [-.67,1.56],[-.55,1.37],[-.29,1.24],[-.05,1.12],[.19,.97],[.32,.88],
  [.48,1.115],[.64,1.52],[.82,1.99],[.95,2.06],[1.09,2.24],[1.28,2.34],[1.46,2.44],[1.73,2.53],
  [2.50,2.55],[Math.PI,2.56]
 ];
 function edge(a){
  for(let i=1;i<keys.length;i++){
   const [x0,y0]=keys[i-1],[x1,y1]=keys[i];
   if(a<=x1){
    const m=(a-x0)/(x1-x0),s=(1-Math.cos(Math.PI*m))*.5;
    return y0+(y1-y0)*s;
   }
  }return 2.56;
 }
 // Last two rows turn under into the nape and the edge of the forehead.
 for(let j=0;j<=bands+2;j++){
  const t=Math.min(1,j/bands),tuck=[0,.014,.048][Math.max(0,j-bands)];
  for(let i=0;i<sections;i++){
   const a=i/sections*2*Math.PI-Math.PI;
   const tipSweep=(.033*Math.sin(14*a+.4)+.019*Math.sin(23*a-.8))*Math.max(0,(edge(a)-1.08)/1.45);
   const theta=.003+(edge(a)+tipSweep-.003)*t;
   const ripple=Math.pow(Math.max(0,Math.sin(theta)),.75);
   const q=a+.44*Math.sin(Math.PI*t)*Math.max(0,Math.cos(a-.03))**3-.11*Math.sin(Math.PI*t)*Math.sin(a);
   const ridges=.5+.5*Math.cos(a*16+.80*Math.sin(a*7)+1.25*Math.sin(Math.PI*t));
   const groove=.0065*Math.sin(Math.PI*t*.82)**.8*ridges**6;
   const division=.0075*Math.exp(-((a-.32)**2)/.009)*Math.sin(Math.PI*t)**1.2;
   const cheekTuck=.030*Math.max(0,(theta-1.89)/.65)**1.20;
   const crownShift=.064*(1-t)**2;
   const x=crownShift+Math.sin(q)*ripple*(.292-groove-division-cheekTuck-tuck);
   const z=-.022+Math.cos(q)*ripple*(.292-groove-division-tuck*.85);
   const y=1.108+.285*Math.cos(theta)+tuck*.055+.031*Math.cos(a-.32)*Math.sin(Math.PI*t)*(1-t);
   p.push(x,y,z);
   const chestnut=(.78+.17*(1-ridges**5)+.12*Math.exp(-((t-.54)**2)/.065)*Math.max(0,Math.cos(a+.45)));
   const shade=chestnut*(1-.32*tuck);
   colors.push(shade,shade*.97,shade*.95);
   if(j){
    const prev=(i+1)%sections,u=(j-1)*sections+i,v=(j-1)*sections+prev,w=j*sections+i,k=j*sections+prev;
    idx.push(u,w,v,v,w,k);
   }
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();
 return g;
}


/**
 * Sculpt a sweep using an asymmetric lenticular section. Width and depth are
 * specified separately at every landmark; the ends narrow into real tips.
 */
export function campusLock(T,landmarks){
 const centers=new T.CatmullRomCurve3(landmarks.map(([x,y,z])=>new T.Vector3(x,y,z)));
 const sizes=new T.CatmullRomCurve3(landmarks.map(pt=>new T.Vector3(pt[3],pt[4],0)));
 const count=30,sides=12,pos=[],ind=[],colors=[];
 for(let j=0;j<=count;j++){
  const t=j/count,c=centers.getPoint(t),v=centers.getTangent(t);
  const normal=new T.Vector3(-v.y,v.x,0).normalize();
  const bend=new T.Vector3().crossVectors(v,normal).normalize(),sz=sizes.getPoint(t);
  for(let i=0;i<sides;i++){
   const a=i/sides*Math.PI*2;
   const w=Math.max(.0007,sz.x)*Math.cos(a);
   const d=Math.max(.0007,sz.y)*Math.sin(a)*(Math.sin(a)>0?1:.58);
   const p=c.clone().addScaledVector(normal,w).addScaledVector(bend,d);
   pos.push(p.x,p.y,p.z);
   const shine=.83+.14*Math.max(0,Math.sin(a+.38))+.055*Math.sin(Math.PI*t);
   colors.push(shine,shine*.972,shine*.956);
   if(j){
    const q=j*sides+i,n=j*sides+(i+1)%sides;
    ind.push(q-sides,n-sides,q,n-sides,n,q);
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.setIndex(ind);
 g.computeVertexNormals();
 return g;
}
