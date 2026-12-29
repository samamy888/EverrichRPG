import * as THREE from 'three';
import {flightVisualProfile,runwayVisualMarks,markColors} from '../public/portal/flight-speed-visuals.mjs';
import {runwayModelAssets as assets,worldPosition,sceneryTiles,gatePassOpacity,gateGeometry,projectWorld} from '../public/portal/runway-scene.mjs';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function convexTriangles(points){
 const normal=new THREE.Vector3();
 for(let i=1;i<points.length-1;i++){
  const a=new THREE.Vector3(...points[i]).sub(new THREE.Vector3(...points[0]));
  const b=new THREE.Vector3(...points[i+1]).sub(new THREE.Vector3(...points[0]));
  normal.crossVectors(a,b);if(normal.lengthSq()>1e-10)break;
 }
 const axis=[Math.abs(normal.x),Math.abs(normal.y),Math.abs(normal.z)],drop=axis.indexOf(Math.max(...axis));
 const outline=points.map(p=>new THREE.Vector2(...p.filter((_,i)=>i!==drop)));
 return THREE.ShapeUtils.triangulateShape(outline,[]);
}
// One merged geometry with vertex colours per source model, including concave wings.
export function buildFlightGeometry(faces,transform=p=>p){
 const positions=[],colors=[],color=new THREE.Color();
 for(const f of faces){
  color.setStyle(f.fill??assets.shade(f));
  for(const triangle of convexTriangles(f.points))for(const index of triangle){
   positions.push(...transform(f.points[index]));colors.push(color.r,color.g,color.b);
  }
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
 geo.computeBoundingSphere();
 return geo;
}
const v=(x,y,z)=>new THREE.Vector3(x,y,z);
function flat(x1,x2,z1,z2,fill,y){
 return {points:[[x1,y,z1],[x2,y,z1],[x2,y,z2],[x1,y,z2]],fill};
}
function backgroundCanvas(width,height,doc){
 const canvas=doc.createElement('canvas');
 canvas.width=Math.max(1,Math.round(width));canvas.height=Math.max(1,Math.round(height));
 const ctx=canvas.getContext('2d');
 const sky=ctx.createLinearGradient(0,0,0,height*.55);
 sky.addColorStop(0,'#5f9fc9');sky.addColorStop(.7,'#bbe1eb');sky.addColorStop(1,'#f2e7c7');
 ctx.fillStyle=sky;ctx.fillRect(0,0,width,height);
 const ground=projectWorld([0,0,-500],width,height).y;
 ctx.fillStyle='#7f9e85';ctx.fillRect(0,ground,width,height-ground);
 for(const [x,z,h] of [[-70,-200,22],[-35,-180,12],[24,-190,19],[78,-220,31]]){
  const points=[[x-35,0,z],[x+10,h,z],[x+43,0,z]].map(p=>projectWorld(p,width,height));
  ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle='#88b0b4';ctx.fill();
 }
 return canvas;
}
function material(opacity=1){
 return new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,opacity,transparent:opacity<1,depthWrite:opacity>=1});
}
function changeOpacity(mesh,value){
 const m=mesh.material;
 m.opacity=value;m.transparent=value<.9999;m.depthWrite=value>=.9999;
}
export function createFlightGPU(canvas,context){
 if(!context)throw new Error('WebGL2 unavailable');
 const renderer=new THREE.WebGLRenderer({canvas,context,antialias:true,alpha:false,powerPreference:'high-performance'});
 // Renderer may refuse an unsuitable context; no switch until a successful draw.
 renderer.debug.checkShaderErrors=true;renderer.debug.onShaderError=()=>{throw new Error('WebGL2 shader compilation failed')};
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 let shaderFailed=false;
 renderer.debug.onShaderError=()=>{shaderFailed=true};
 renderer.setClearColor('#7f9e85');
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(50,1,assets.camera.near,assets.camera.far);
 camera.position.set(...assets.camera.eye);camera.up.set(...assets.camera.up);
 camera.lookAt(v(...assets.camera.eye).add(v(...assets.camera.forward)));
 const baseMat=material(),resources=new Set([baseMat]),geometries=new Set(),textures=new Set();
 const ownGeometry=g=>(geometries.add(g),g),ownMaterial=m=>(resources.add(m),m),ownTexture=t=>(textures.add(t),t);
 const mesh=(geometry,mat=baseMat)=>new THREE.Mesh(geometry,mat);
 function addMesh(geometry,mat=baseMat){const m=mesh(geometry,mat);scene.add(m);return m;}
 const groundFaces=[
  flat(-9.7,9.7,-160,10,'#667b84',.025),flat(-9.45,9.45,-160,10,'#475c68',.04),
  ...[-9.2,9.2].map(x=>flat(x-.08,x+.08,-155,10,'#e8ebdb',.05)),
 ];
 addMesh(ownGeometry(buildFlightGeometry(groundFaces)));
 addMesh(ownGeometry(buildFlightGeometry(assets.tower)));
 const sideGeo=assets.sideTiles.map(fs=>ownGeometry(buildFlightGeometry(fs)));
 const tiles=Array.from({length:10},()=>{const m=addMesh(sideGeo[0],ownMaterial(material()));m.visible=false;return m});
 const aircraft=addMesh(ownGeometry(buildFlightGeometry(assets.aircraft,([x,y,z])=>[x*gateGeometry.aircraftXScale,y-.8,z])));
 // Preserve CPU shadow geometry/elevation; depth prevents world occlusion anomalies.
 const shadowGeometry=ownGeometry(new THREE.CircleGeometry(1,32));shadowGeometry.rotateX(-Math.PI/2);
 const shadow=addMesh(shadowGeometry,ownMaterial(new THREE.MeshBasicMaterial({color:'#233b4d',transparent:true,opacity:1/3,depthWrite:false,side:THREE.DoubleSide})));
 shadow.scale.set(2.05,1,2.1);
 const gates=Object.fromEntries([2,3].map(count=>{
  const source=assets.gate(count),m=addMesh(ownGeometry(buildFlightGeometry(source.fs)),ownMaterial(material()));m.visible=false;return [count,{mesh:m,source}];
 }));
 const doc=canvas.ownerDocument;
 const letters=Array.from('ABC',letter=>{
  const c=doc.createElement('canvas');c.width=c.height=64;
  const ctx=c.getContext('2d');ctx.fillStyle='#183348';ctx.font='900 54px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(letter,32,32);
  const tex=ownTexture(new THREE.CanvasTexture(c));tex.colorSpace=THREE.SRGBColorSpace;
  const mat=ownMaterial(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false}));
  const label=new THREE.Sprite(mat);label.visible=false;label.renderOrder=100;scene.add(label);return label;
 });
 const stepGeo=ownGeometry(new THREE.PlaneGeometry(1,1));stepGeo.rotateX(-Math.PI/2);
 const steps=(color,transparent=false)=>{const m=new THREE.InstancedMesh(stepGeo,ownMaterial(new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,transparent,depthWrite:!transparent})),60);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;scene.add(m);return m};
 const strips=Object.fromEntries(Object.entries(markColors).map(([kind,color])=>[kind,steps(color,kind==='halo'||kind==='shoulder')]));
 const dummy=new THREE.Object3D();
 const qx=new THREE.Quaternion(),qz=new THREE.Quaternion(),axisX=v(1,0,0),axisZ=v(0,0,1);
 let width=0,height=0,ratio=0,background=null;
 function resize(w,h,nextRatio){
  if(w<=0||h<=0)return;
  if(w===width&&h===height&&nextRatio===ratio)return;
  const changed=w!==width||h!==height; width=w;height=h;ratio=nextRatio;
  renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);
  const focal=Math.min(w*.53,h*.85);
  camera.fov=2*Math.atan(h/(2*focal))*180/Math.PI;camera.aspect=w/h;camera.updateProjectionMatrix();
  // CPU projection has off-centre horizon. Keep its exact optical axis.
  camera.projectionMatrix.elements[9]=2*(w<681?.60:.54)-1;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  if(changed){
   background?.dispose();textures.delete(background);
   background=ownTexture(new THREE.CanvasTexture(backgroundCanvas(w,h,doc)));
   background.colorSpace=THREE.SRGBColorSpace;scene.background=background;
  }
 }
 function updateStrips(offset,profile){
  const counts={stripe:0,light:0,halo:0,shoulder:0};
  for(const m of runwayVisualMarks(offset,profile)){
   dummy.position.set(m.x,m.y,(m.z1+m.z2)/2);dummy.scale.set(m.width,1,m.z2-m.z1);dummy.updateMatrix();
   strips[m.kind].setMatrixAt(counts[m.kind]++,dummy.matrix);
  }
  for(const [kind,m] of Object.entries(strips)){
   m.count=counts[kind];m.visible=m.count>0;m.instanceMatrix.needsUpdate=true;
  }
  strips.halo.material.opacity=profile.haloOpacity;strips.shoulder.material.opacity=profile.shoulderOpacity;
 }
 let lastOffset=NaN,lastScenery=NaN,lastIntensity=NaN;
 function render(w,h,nextRatio,state){
  if(w<=0||h<=0)return;
  if(context.isContextLost?.())throw new Error('WebGL2 context lost');
  resize(w,h,nextRatio);
  const {motion,phase,flight,roadOffset,sceneryOffset=roadOffset,visualSpeed=0,reduced=false,bank=0,outcomeTime=0}=state;
  const profile=flightVisualProfile(visualSpeed,flight?.index??0,phase,reduced);
  if(roadOffset!==lastOffset||profile.intensity!==lastIntensity){
   lastOffset=roadOffset;lastIntensity=profile.intensity;updateStrips(roadOffset,profile);
  }
  if(sceneryOffset!==lastScenery){
   lastScenery=sceneryOffset;
   const active=sceneryTiles(sceneryOffset);
   tiles.forEach((tile,i)=>{const f=active[i];tile.visible=!!f;if(f){tile.geometry=sideGeo[f.kind];tile.position.z=f.z;changeOpacity(tile,f.opacity)}});
  }
  const pos=worldPosition(motion),lift=(phase==='takeoff'||phase==='result')&&flight?.outcome==='success'?Math.min(26,outcomeTime*outcomeTime*5):0;
  aircraft.position.set(pos.x,.8+lift,pos.z);
  qx.setFromAxisAngle(axisX,lift>0?.19:0);qz.setFromAxisAngle(axisZ,bank);aircraft.quaternion.copy(qx).multiply(qz);
  shadow.position.set(pos.x,.075,pos.z);
  for(const {mesh:m} of Object.values(gates))m.visible=false;for(const l of letters)l.visible=false;
  if(phase==='question'){
   const q=flight?.questions[flight.index],g=gates[q?.options.length],opacity=gatePassOpacity(pos.z-pos.gateZ,phase);
   if(g&&opacity>0){
    g.mesh.visible=true;g.mesh.position.z=pos.gateZ;changeOpacity(g.mesh,opacity);
    const focal=Math.min(w*.53,h*.85);
    g.source.signs.forEach((sign,i)=>{
     const l=letters[i],p=[sign.p[0],sign.p[1],sign.p[2]+pos.gateZ],d=projectWorld(p,w,h).depth;
     if(d<.35)return;l.visible=true;l.material.opacity=opacity;l.position.set(...p);
     // Glyph fills most of its texture; use the CPU's same screen-space size.
     const size=clamp(240/d,12,32)*d/focal*1.18;l.scale.set(size,size,1);
    });
   }
  }
  renderer.render(scene,camera);
  if(context.isContextLost?.()||renderer.info.render.calls<1)throw new Error('WebGL2 frame unavailable');
 }
 function dispose(){
  scene.clear();for(const g of geometries)g.dispose();for(const m of resources)m.dispose();for(const t of textures)t.dispose();renderer.dispose();
 }
 return {render,dispose,info:()=>({calls:renderer.info.render.calls,triangles:renderer.info.render.triangles})};
}
