// Shared character-only MToon materials. World, UI and gameplay keep their
// previous renderer and lights. One face guide is shared by all C characters.
import * as T from 'three/webgpu';
import {diffuseColor,vec3,vec4,vertexColor} from 'three/tsl';
import {MToonNodeMaterial} from '@pixiv/three-vrm-materials-mtoon/nodes';

const sat=u=>Math.max(0,Math.min(1,u));
let guide;
function faceGuide(){
 if(guide)return guide;
 const n=96,data=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/(n-1)*2-1,v=y/(n-1);
  const lift=.69*Math.exp(-((u/.47)**4))*Math.exp(-(((v-.48)/.24)**2))+.12;
  const i=(y*n+x)*4;data[i]=Math.round(255*sat(lift));data[i+3]=255;
 }
 guide=new T.DataTexture(data,n,n,T.RGBAFormat);
 guide.name='Shared C face-shading guide';
 guide.minFilter=guide.magFilter=T.LinearFilter;guide.needsUpdate=true;
 return guide;
}
export function setCToonFaceUV(geometry,instanced=false){
 const p=geometry.attributes.position,uv=new Float32Array(p.count*2);
 for(let i=0;i<p.count;i++){
  uv[i*2]=sat(.5+p.getX(i)/(instanced?1.08:.62));
  uv[i*2+1]=sat(instanced?(p.getY(i)+.5):(p.getY(i)-.71)/.63);
 }
 geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
}
export function cToonMaterial({original,face=false,paint=false,vertexTint=false}={}){
 const t=new MToonNodeMaterial();
 t.name=face?'C MToon · face guide':paint?'C MToon · facial marks':'C MToon · figure';
 if(original){
  t.color.copy(original.color);t.side=original.side;
  t.transparent=original.transparent;t.opacity=original.opacity;t.depthWrite=original.depthWrite;
 }
 if(vertexTint)t.colorNode=vec4(vertexColor().rgb,1);
 // The renderer has already multiplied diffuseColor by the per-instance
 // tint, so both the light and shade match the assigned skin/uniform.
 const c=face?vec3(.79,.68,.76):paint?vec3(.90):vec3(.62,.57,.68);
 t.shadeColorNode=diffuseColor.rgb.mul(c);
 t.shadingShiftFactor=face?-.19:-.17;
 t.shadingToonyFactor=face?.75:paint?.45:.86;
 if(face){t.shadingShiftTexture=faceGuide();t.shadingShiftTextureScale=1.05;}
 return t;
}
export function setCToonPlayer(root){
 root.traverse(obj=>{
  const original=obj.material;
  if(!obj.isMesh||!original?.isMeshStandardMaterial)return;
  const face=obj.name==='Carved solid head';
  const paint=/eye|lash|lip|expression|brow|blush|cheek/i.test(obj.name);
  if(face)setCToonFaceUV(obj.geometry);
  obj.material=cToonMaterial({original,face,paint,vertexTint:original.vertexColors&&obj.geometry.hasAttribute('color')});
 });
 return root;
}
