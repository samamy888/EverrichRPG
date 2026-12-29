// Real polygonal 3D world, rendered with a small CPU perspective pipeline.
// This avoids requiring GPU/WebGL support (including on older phones). Model
// coordinates, gate hit positions and camera are all in the same world space.
import {laneCenter,runway} from './runway-motion.mjs?v=232';
import {flightVisualProfile,runwayVisualMarks,markColors} from './flight-speed-visuals.mjs?v=232';
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]);
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit=a=>{const d=Math.hypot(...a)||1;return a.map(v=>v/d)};
const sun=unit([-5,9,3]);
const shade=(c,l)=>{
 if(c[0]!=='#'||c.length!==7)return c;
 const n=parseInt(c.slice(1),16),f=v=>clamp(Math.round(v*l),0,255);
 return 'rgb('+[f(n>>16),f(n>>8&255),f(n&255)].join(',')+')';
};
const material=(c,glow=false)=>({c,glow});
function face(points,c,glow=false){return {points,...material(c,glow)}}
function box(x,y,z,w,h,d,c,top=c){
 const a=x-w/2,b=x+w/2,f=z-d/2,g=z+d/2,q=y+h;
 return [face([[a,y,f],[b,y,f],[b,q,f],[a,q,f]],c),face([[b,y,g],[a,y,g],[a,q,g],[b,q,g]],c),face([[a,y,g],[a,y,f],[a,q,f],[a,q,g]],c),face([[b,y,f],[b,y,g],[b,q,g],[b,q,f]],c),face([[a,q,g],[a,q,f],[b,q,f],[b,q,g]],top),face([[a,y,f],[a,y,g],[b,y,g],[b,y,f]],c)];
}
function extrusion(outline,bottom,top,c){
 const lower=outline.map(([x,z])=>[x,bottom,z]),upper=outline.map(([x,z])=>[x,top,z]);
 const fs=[face(upper,c),face([...lower].reverse(),c)];
 for(let i=0;i<outline.length;i++){const j=(i+1)%outline.length;fs.push(face([lower[i],lower[j],upper[j],upper[i]],c))}
 return fs;
}
// Elliptical ring lofts create closed, curved fuselage and engine volumes.
function loft(rings,segments,color,offset=[0,0,0]){
 const grid=rings.map(([z,rx,ry,cy])=>Array.from({length:segments},(_,i)=>{
  const a=i*2*Math.PI/segments;return add([rx*Math.cos(a),cy+ry*Math.sin(a),z],offset);
 }));
 const faces=[];
 for(let s=0;s<grid.length-1;s++)for(let i=0;i<segments;i++){
  const j=(i+1)%segments;faces.push(face([grid[s][i],grid[s][j],grid[s+1][j],grid[s+1][i]],typeof color==='function'?color(s,i):color));
 }
 faces.push(face([...grid[0]].reverse(),typeof color==='function'?color(0,0):color),face(grid.at(-1),typeof color==='function'?color(rings.length-2,0):color));
 return faces;
}
const planeModel=[];
planeModel.push(...loft([[-2.9,.035,.04,1.04],[-2.72,.26,.28,1.0],[-2.33,.54,.55,1.0],[-1.7,.62,.64,1.0],[.85,.61,.62,1.0],[1.65,.40,.43,1.03],[2.38,.045,.065,1.1]],20,(s,i)=>i>10&&i<19?'#cbdbe1':'#fffaf0'));
for(const side of [-1,1]){
 const mirror=arr=>arr.map(([x,z])=>[x*side,z]);
 planeModel.push(...extrusion(mirror([[.42,-1.05],[1.26,-.8],[2.85,.61],[2.75,.88],[1.12,.44],[.42,.61]]),.67,.82,'#f5f2e7'));
 planeModel.push(...extrusion(mirror([[.42,-.12],[2.85,.61],[2.75,.88],[.42,.62]]),.825,.84,'#99b9ca'));
 planeModel.push(...extrusion(mirror([[2.68,.57],[2.84,.61],[2.77,.88],[2.6,.85]]),.78,.97,'#cc9a37'));
 planeModel.push(...extrusion(mirror([[.22,1.4],[1.16,2.02],[1.09,2.21],[.19,1.97]]),1.02,1.13,'#e8f0ef'));
 planeModel.push(...loft([[-.9,.21,.21,.56],[-.74,.33,.33,.56],[-.05,.30,.30,.56],[.2,.21,.21,.56]],14,'#e9f0ee',[side*1.23,0,0]));
 planeModel.push(...loft([[-.92,.20,.20,.56],[-.90,.23,.23,.56]],14,'#33465a',[side*1.23,0,0]));
 planeModel.push(...loft([[.205,.18,.18,.56],[.23,.12,.12,.56]],12,'#3b4c5a',[side*1.23,0,0]));
 for(let k=0;k<8;k++){const z=-1.55+k*.32;planeModel.push(...box(side*.535,1.13,z,.10,.12,.15,'#355b73'))}
 planeModel.push(face([[side*.55,1.03,-1.7],[side*.61,1.03,-.85],[side*.61,.94,.8],[side*.55,.94,-1.7]],'#c3a257'));
 planeModel.push(...loft([[.48,.14,.18,.19],[.75,.14,.18,.19]],10,'#263849',[side*.47,0,0]));
}
planeModel.push(...loft([[-1.85,.11,.15,.16],[-1.6,.11,.15,.16]],10,'#253844'));
// Sloping cockpit windshield and vertical stabilizer, both actual 3D faces.
for(const s of [-1,1])planeModel.push(face([[s*.06,1.35,-2.66],[s*.36,1.37,-2.5],[s*.46,1.51,-2.23],[s*.08,1.57,-2.23]],'#244b68'));
planeModel.push(face([[-.055,1.29,1.1],[-.055,2.72,1.94],[-.055,2.75,2.27],[-.055,1.25,2.24]],'#c79e49'),face([[.055,1.29,1.1],[.055,2.72,1.94],[.055,2.75,2.27],[.055,1.25,2.24]],'#d6b25e'),face([[-.055,2.72,1.94],[.055,2.72,1.94],[.055,2.75,2.27],[-.055,2.75,2.27]],'#e9d9a2'));
export const aircraftPolygonCount=planeModel.length;
export const worldPosition=motion=>({x:motion.x*9,z:(motion.depth-runway.centerDepth)*45,gateZ:(motion.gate-runway.centerDepth)*45});
const eye=[0,7.5,18],forward=unit([0,-6.9,-32]),right=[1,0,0],up=cross(right,forward);
const cameraDepth=p=>(p[1]-eye[1])*forward[1]+(p[2]-eye[2])*forward[2];
export function projectWorld(point,width,height){
 const y=point[1]-eye[1],z=point[2]-eye[2],d=y*forward[1]+z*forward[2],focal=Math.min(width*.53,height*.85);
 return {x:width/2+(point[0]-eye[0])*focal/d,y:height*(width<681?.60:.54)-(y*up[1]+z*up[2])*focal/d,depth:d};
}
// Clip polygons at the near plane instead of dropping an entire face when
// the first vertex passes the camera, which used to make models flash.
export function clipRunwayNear(points,near=.35){
 const ds=points.map(cameraDepth);
 if(ds.every(d=>d>=near))return points;
 if(ds.every(d=>d<near))return [];
 const out=[];
 for(let i=0;i<points.length;i++){
  const j=(i+points.length-1)%points.length,a=points[j],b=points[i],da=ds[j],db=ds[i];
  if((da>=near)!==(db>=near)){
   const t=(near-da)/(db-da);
   out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]);
  }
  if(db>=near)out.push(b);
 }
 return out;
}
// The smallest (three-choice) aperture must be wider than the aircraft.
export const gateGeometry=Object.freeze({laneSpan:18,widthFraction:.96,postWidth:.24,aircraftXScale:.89,nose:2.9,tail:2.38,gateThickness:.40});
export const gateOpening=count=>gateGeometry.laneSpan/count*gateGeometry.widthFraction-2*gateGeometry.postWidth;
export const aircraftWingspan=2*2.85*gateGeometry.aircraftXScale;
export function gatePassOpacity(distance,phase){
 // Fade the arcade threshold before the nose reaches any face, so no
 // transparent portal membrane or post can be drawn through the fuselage.
 if(phase==='feedback')return 0;
 const t=clamp((distance-(gateGeometry.nose+gateGeometry.gateThickness+.15))/2.8,0,1);
 return t*t*(3-2*t);
}
function transformPlane(pos,lift,bank,pitch){
 const cb=Math.cos(bank),sb=Math.sin(bank),cp=Math.cos(pitch),sp=Math.sin(pitch);
 return planeModel.map(f=>({...f,points:f.points.map(([x,y,z])=>{
  const dy=y-.8,sx=x*gateGeometry.aircraftXScale,xx=sx*cb-dy*sb,yy=sx*sb+dy*cb;
  return [xx+pos.x,.8+yy*cp-z*sp+lift,yy*sp+z*cp+pos.z];
 })}));
}
const colors=['#77d7ee','#f2c873','#c8a5f2'];
function gateMeshes(gateZ,count,tones){
 const fs=[],signs=[];
 for(let i=0;i<count;i++){
  const x=laneCenter(i,count)*9,width=gateGeometry.laneSpan/count*gateGeometry.widthFraction,h=3.8,r=gateGeometry.postWidth/2,c=tones?.[i]||colors[i];
  for(const s of [-1,1]){
   fs.push(...box(x+s*(width/2-r),0,gateZ,gateGeometry.postWidth,h,.36,c));
   fs.push(...box(x+s*(width/2-r),0,gateZ,.68,.14,.8,'#647b87'));
  }
  fs.push(...box(x,h-.36,gateZ,width,.48,.40,c,'#f1f8f6'));
  signs.push({p:[x,h-.12,gateZ+.26],text:'ABC'[i],c});
 }
 return {fs,signs};
}
// Two different tiles alternate every 25 world units. Their combined
// pattern repeats every 50 units, not 25. Scroll at half runway speed to
// keep peripheral scenery calmer. 700 is a common cycle of 7 and 100.
export const roadScrollCycle=700;
export function sceneryTiles(scroll){
 const phase=((scroll*.5%50)+50)%50,out=[];
 for(let k=-3;k<=6;k++){
  const z=-91+k*25+phase;
  const opacity=clamp((z+150)/25,0,1)*clamp((30-z)/18,0,1);
  if(opacity>0)out.push({kind:Math.abs(k%2),z,opacity});
 }
 return out;
}
function sceneryTemplate(kind){
 const fs=[],z=0;
 for(const s of [-1,1]){
  if(kind===0){
   const x=s*18;fs.push(...box(x,0,z,12,4.1,17,'#b7cbd0','#e3e8e4'));
   for(let j=-3;j<=3;j++)fs.push(...box(x-s*6.07,1.32,z+j*2.15,.06,1.85,1.88,'#4d869f'));
   for(let j=-2;j<=2;j++)fs.push(...box(x+j*2.15,1.36,z+8.56,1.95,1.78,.07,'#6096aa'));
   fs.push(...box(x,4.1,z,12.8,.24,17.7,'#87aeb8','#e8ece4'));
   fs.push(...box(x-s*5,0,z+6.6,2.5,.17,2.4,'#c5b06f'));
  }else{
   const x=s*14.5;
   fs.push(...box(x,0,z,.15,5,.15,'#526873'),...box(x,4.9,z,1.35,.28,.55,'#d8e4e4'));
   fs.push(...box(s*16,0,z+5,2.0,.7,1.4,'#d4b574'),...box(s*16,.7,z+5,.95,.65,.85,'#8bb0be'));
  }
 }
 return fs.map(f=>({...f,outline:false,fill:staticShade(f)}));
}
function staticShade(f){
 const normal=unit(cross(sub(f.points[1],f.points[0]),sub(f.points[2],f.points[0])));
 return f.glow?f.c:shade(f.c,.72+.28*Math.abs(dot(normal,sun)));
}
const sideTemplates=[sceneryTemplate(0),sceneryTemplate(1)];
const controlTower=[...box(-24,0,-77,2.8,10,2.8,'#a7b7b5'),...box(-24,10,-77,5.2,2,5.2,'#6799a8'),...box(-24,12,-77,5.6,.45,5.6,'#e3e7d4')].map(f=>({...f,outline:false,fill:staticShade(f)}));
function sceneObjects(scroll){
 const fs=[];
 for(const {kind,z,opacity} of sceneryTiles(scroll)){
  // Reuse stable geometry instead of rebuilding multiple hundred surfaces
  // and re-shading the same walls on each animation frame.
  for(const f of sideTemplates[kind])fs.push({...f,opacity,points:f.points.map(p=>[p[0],p[1],p[2]+z])});
 }
 return fs.concat(controlTower);
}
export function drawRunway3D(ctx,width,height,{motion,phase,flight,selected,roadOffset,sceneryOffset=roadOffset,visualSpeed=0,reduced=false,bank=0,outcomeTime=0}){
 if(width<=0||height<=0)return;
 const sky=ctx.createLinearGradient(0,0,0,height*.55);sky.addColorStop(0,'#5f9fc9');sky.addColorStop(.7,'#bbe1eb');sky.addColorStop(1,'#f2e7c7');ctx.fillStyle=sky;ctx.fillRect(0,0,width,height);
 // Fixed runway camera: aircraft translation never changes the projection
 // of the runway, terminals, or gate. S moves only the aircraft toward us.
 const proj=p=>projectWorld(p,width,height);
 function polygon(points,fill){
  const clipped=clipRunwayNear(points);if(clipped.length<3)return;const vertices=clipped.map(proj);if(vertices.some(v=>!Number.isFinite(v.x)))return;
  ctx.beginPath();vertices.forEach((v,i)=>i?ctx.lineTo(v.x,v.y):ctx.moveTo(v.x,v.y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();return vertices;
 }
 const flat=(x1,x2,z1,z2,c,y=0)=>polygon([[x1,y,z1],[x2,y,z1],[x2,y,z2],[x1,y,z2]],c);
 const ground=proj([0,0,-500]).y;
 ctx.fillStyle='#7f9e85';ctx.fillRect(0,ground,width,height-ground);
 for(const [x,z,h] of [[-70,-200,22],[-35,-180,12],[24,-190,19],[78,-220,31]])polygon([[x-35,0,z],[x+10,h,z],[x+43,0,z]],'#88b0b4');
 flat(-9.7,9.7,-160,10,'#667b84',.025);
 flat(-9.45,9.45,-160,10,'#475c68',.04);
 for(const x of [-9.2,9.2])flat(x-.08,x+.08,-155,10,'#e8ebdb',.05);
 const profile=flightVisualProfile(visualSpeed,flight?.index??0,phase,reduced);
 const marks=runwayVisualMarks(roadOffset,profile);
 // Paint the diffuse halo first, then the crisp emissive core.
 for(const kind of ['halo','shoulder','stripe','light']){
  ctx.globalAlpha=kind==='halo'?profile.haloOpacity:kind==='shoulder'?profile.shoulderOpacity:1;
  for(const m of marks)if(m.kind===kind)flat(m.x-m.width/2,m.x+m.width/2,m.z1,m.z2,markColors[kind],m.y);
 }
 ctx.globalAlpha=1;
 const pos=worldPosition(motion),lift=(phase==='takeoff'||phase==='result')&&flight?.outcome==='success'?Math.min(26,outcomeTime*outcomeTime*5.0):0;
 const shadow=[];for(let i=0;i<32;i++){const a=i/32*Math.PI*2;shadow.push([pos.x+2.05*Math.cos(a),.075,pos.z+2.1*Math.sin(a)])}polygon(shadow,'#233b4d55');
 let gate={fs:[],signs:[]};
 if(phase==='question'||phase==='feedback'){
  const q=phase==='feedback'?flight.answers.at(-1):flight.questions[flight.index];
  const tone=phase==='feedback'?q.options.map((_,i)=>i===q.answer?'#73e0a1':i===selected?'#f18d83':colors[i]):undefined;
  const opacity=gatePassOpacity(pos.z-pos.gateZ,phase);
  if(opacity>0){
   gate=gateMeshes(pos.gateZ,q.options.length,tone);
   gate.fs=gate.fs.map(f=>({...f,opacity}));gate.signs=gate.signs.map(sign=>({...sign,opacity}));
  }
 }
 const pitch=lift>0?.19:0;
 const faces=[...sceneObjects(sceneryOffset),...gate.fs,...transformPlane(pos,lift,bank,pitch)];
 const visible=[];
 for(const f of faces){
  const clipped=clipRunwayNear(f.points);if(clipped.length<3)continue;
  const ps=clipped.map(proj);
  if(ps.every(v=>v.x<-30)||ps.every(v=>v.x>width+30)||ps.every(v=>v.y<-30)||ps.every(v=>v.y>height+30))continue;
  visible.push({ps,opacity:f.opacity??1,outline:f.outline!==false,fill:f.fill??staticShade(f),d:ps.reduce((s,v)=>s+v.depth,0)/ps.length});
 }
 visible.sort((a,b)=>b.d-a.d);
 for(const f of visible){ctx.globalAlpha=f.opacity;ctx.beginPath();f.ps.forEach((v,i)=>i?ctx.lineTo(v.x,v.y):ctx.moveTo(v.x,v.y));ctx.closePath();ctx.fillStyle=f.fill;ctx.fill();if(f.outline&&f.fill.startsWith('rgb')){ctx.strokeStyle=f.fill;ctx.lineWidth=.42;ctx.stroke()}}ctx.globalAlpha=1;
 for(const s of gate.signs){const p=proj(s.p);if(p.depth<.3)continue;ctx.globalAlpha=s.opacity??1;const size=clamp(240/p.depth,12,32);ctx.font='900 '+size+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#183348';ctx.fillText(s.text,p.x,p.y);}ctx.globalAlpha=1;
}

// Immutable source geometry shared by the CPU fallback and GPU renderer.
// The latter uploads triangulated faces once, then only changes transforms.
export const runwayModelAssets=Object.freeze({
 aircraft:planeModel,sideTiles:sideTemplates,tower:controlTower,
 camera:Object.freeze({eye,forward,up,near:.35,far:600}),
 gate:count=>gateMeshes(0,count),shade:staticShade,
});
