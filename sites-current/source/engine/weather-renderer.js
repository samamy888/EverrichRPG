const fraction=v=>v-Math.floor(v);
const scatter=(i,s)=>fraction(Math.sin((i+1)*12.9898+s*78.233)*43758.5453);

// The engine never uses screen-space rain. Every drop lives in an explicit
// exposed rectangle, outside awnings and behind window walls when applicable.
export const rainCaps=Object.freeze({desktop:360,mobile:160});
export function newRainBatch(T,area,ground=0,shelters=[]){
 const capacity=rainCaps.desktop, coords=new Float32Array(capacity*6);
 const drops=Array.from({length:capacity},(_,i)=>[scatter(i,0),scatter(i,1),scatter(i,2),scatter(i,3)]);
 const geometry=new T.BufferGeometry(),position=new T.BufferAttribute(coords,3).setUsage(T.DynamicDrawUsage);
 geometry.setAttribute('position',position);geometry.setDrawRange(0,0);
 const material=new T.LineBasicMaterial({color:0xd4edf4,transparent:true,opacity:0,depthWrite:false,toneMapped:false});
 const group=new T.LineSegments(geometry,material);
 group.name='Weather · outdoor rain';group.frustumCulled=false;group.visible=false;
 let timer=0;
 const step=(seconds,intensity,{mobile=false,reduced=false}={})=>{
  timer+=seconds;
  const count=reduced?0:Math.floor((mobile?rainCaps.mobile:rainCaps.desktop)*Math.max(0,Math.min(1,intensity)));
  group.visible=count>0;
  geometry.setDrawRange(0,count*2);
  if(!count)return;
  const width=area.maxX-area.minX,depth=area.maxZ-area.minZ,fallHeight=6.0;
  material.opacity=Math.min(.50,.19+intensity*.28);
  for(let i=0;i<count;i++){
   const [u,v,w,spd]=drops[i],k=i*6;
   const progress=fraction(w+timer*(1.03+spd*.39));
   const x=area.minX+.11+fraction(u+timer*.036+Math.floor(w+timer*(1.03+spd*.39))*.313)*(width-.22);
   const z=area.minZ+.08+v*(depth-.16);
   const underRoof=shelters.some(b=>x>=b.minX&&x-.09<=b.maxX&&z>=b.minZ&&z<=b.maxZ);
   const y=ground+.065+(1-progress)*fallHeight;
   const streak=Math.min(.25+spd*.19,y-ground,ground+fallHeight+.17-y);
   coords[k]=x;coords[k+1]=y;coords[k+2]=z;
   coords[k+3]=underRoof?x:x-.09;coords[k+4]=underRoof?y:y+streak;coords[k+5]=z;
  }
  position.needsUpdate=true;
 };
 return {group,step,dispose(){group.removeFromParent();geometry.dispose();material.dispose();}};
}

export function mountWeather({T,scene,stage,light,sun,exposure}){
 const rain=exposure.rain?newRainBatch(T,exposure.rain,exposure.ground,exposure.shelters):null;
 if(rain)stage.add(rain.group);
 const background=exposure.sky&&scene.background?.isColor?scene.background:null;
 const sky=background?.clone();
 const outside=new Map();
 if(sky)stage.traverse(o=>{
  if(o.userData.weatherTint&&o.material?.color&&!outside.has(o.material))outside.set(o.material,o.material.color.clone());
 });
 const fog=exposure.sky?scene.fog:null,fogColor=fog?.color.clone();
 const base={ambient:light.intensity,sun:sun.intensity,color:sun.color.clone()};
 const tint=new T.Color(), cool=new T.Color(0xbac9e1),white=new T.Color(0xffffff),grey=new T.Color(0x879eae);
 let last=-1;
 return {
  apply(weather,dt,options){
   const n=weather.cloud,k=exposure.ambient;
   if(n!==last){
    last=n;
    // Preserve the designed colour of each sky: the forest stays purple,
    // the bay's horizon blends seamlessly, and indoor lighting stays legible.
    tint.copy(white).lerp(grey,n*exposure.skyBlend);
    if(sky)background.copy(sky).multiply(tint);
    if(fogColor)fog.color.copy(fogColor).multiply(tint);
    for(const [material,color] of outside)material.color.copy(color).multiply(tint);
    light.intensity=base.ambient*(1-k*.15*n);
    sun.intensity=base.sun*(1-k*.57*n);
    sun.color.copy(base.color).lerp(cool,k*.46*n);
   }
   rain?.step(dt,weather.rain,options);
  },
  dispose(){
   rain?.dispose();
   if(sky)background.copy(sky);
   if(fogColor)fog.color.copy(fogColor);
   for(const [material,color] of outside)material.color.copy(color);
   light.intensity=base.ambient;sun.intensity=base.sun;sun.color.copy(base.color);
  }
 };
}
