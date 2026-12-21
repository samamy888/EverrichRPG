import {makeCFigurine} from './c-figurine.js';
import {setCToonPlayer} from './c-toon.js';
import {normalizeLook} from './character-looks.js';

function releaseRig(root){
 const geometries=new Set(),materials=new Set();
 root.removeFromParent();
 root.traverse(obj=>{
  if(obj.geometry)geometries.add(obj.geometry);
  for(const material of [].concat(obj.material??[]))materials.add(material);
 });
 for(const geometry of geometries)geometry.dispose();
 for(const material of materials)material.dispose();
}

// Offscreen from the airport camera, but the same meshes, joints, equipment
// and Toon shader. On demand rather than a second continuous game loop.
export function createLiveDollPreview(T,host,{createRenderer=opts=>new T.WebGPURenderer(opts)}={}){
 const doc=host.ownerDocument,win=doc.defaultView;
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.05,15);
 const hemi=new T.HemisphereLight(0xe7f3ff,0x82979f,1.9);
 const sun=new T.DirectionalLight(0xf7f4e9,2.15);sun.position.set(4,9,-6);scene.add(hemi,sun);
 // Soft front fill keeps the face readable in the much smaller menu canvas.
 const fill=new T.DirectionalLight(0xffeddf,1.25);fill.position.set(-2,3,4);scene.add(fill);
 const bounds=new T.Box3(),box=new T.Box3(),center=new T.Vector3(),corner=new T.Vector3(),screenRight=new T.Vector3();
 const status=doc.createElement('span');status.setAttribute('data-doll-status','');status.setAttribute('role','status');
 status.textContent='正在載入 3D…';host.replaceChildren(status);
 let desired=null,applied=null,look=null,rigs=[],renderer=null,init=null,frame=null,disposed=false,failed=false;
 let lastWidth=0,lastHeight=0,lastRatio=0;
 const stopRenderer=r=>{try{r?.dispose();}catch{/* Init may have failed before the backend was ready. */}};
 const releaseRigs=()=>{for(const rig of rigs)releaseRig(rig.root);rigs=[];};
 const fail=()=>{
  if(disposed||failed)return;failed=true;
  if(renderer){const r=renderer;renderer=null;stopRenderer(r);}
  releaseRigs();
  status.textContent='無法啟用 3D 預覽';host.replaceChildren(status);
 };
 const queue=()=>{
  if(disposed||failed||frame!==null)return;
  frame=win.requestAnimationFrame(()=>{frame=null;draw();});
 };
 const initialize=()=>{
  if(init)return;
  init=Promise.resolve().then(async()=>{
   if(disposed)return;
   let r;
   try{
    if(doc.body?.dataset.renderer==='unavailable'){fail();return;}
    r=createRenderer({antialias:true,alpha:true,forceWebGL:doc.body?.dataset.renderer==='WebGL 2'});
    await r.init();
    if(disposed){stopRenderer(r);return;}
    r.setClearColor(0,0);
    r.onDeviceLost=()=>{if(renderer===r)fail();};
    r.domElement.classList.add('doll-live-canvas');r.domElement.setAttribute('aria-hidden','true');
    renderer=r;queue();
   }catch{
    if(renderer!==r)stopRenderer(r);
    fail();
   }
  });
 };
 function draw(){
  if(disposed||failed||!desired||!host.isConnected)return;
  const w=host.clientWidth,h=host.clientHeight;
  if(w<1||h<1)return;
  if(!renderer){initialize();return;}
  try{
   const views=desired.outfits.length;
   if(look!==desired.look||rigs.length!==views){
    releaseRigs();
    look=desired.look;applied=null;
    for(let i=0;i<views;i++){
     const rig=makeCFigurine(T,look);rigs.push(rig);
     setCToonPlayer(rig.root);scene.add(rig.root);
     rig.pose({bob:0,amount:0});
    }
   }
   if(applied!==desired){rigs.forEach((rig,i)=>rig.dress(desired.outfits[i]));applied=desired;}
   const ratio=Math.min(win.devicePixelRatio||1,1.5);
   if(w!==lastWidth||h!==lastHeight||ratio!==lastRatio){
    renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);
    lastWidth=w;lastHeight=h;lastRatio=ratio;
   }
   bounds.makeEmpty();
   for(const rig of rigs){
    rig.root.position.set(0,0,0);rig.root.updateWorldMatrix(true,true);
    rig.root.traverseVisible(obj=>{
     if(!obj.geometry)return;
     if(!obj.geometry.boundingBox)obj.geometry.computeBoundingBox();
     bounds.union(box.copy(obj.geometry.boundingBox).applyMatrix4(obj.matrixWorld));
    });
   }
   if(bounds.isEmpty())throw new Error('Empty figurine');
   bounds.getCenter(center);camera.position.copy(center).add(corner.set(views===2?1.22:.52,.34,3.8));
   camera.lookAt(center);camera.updateMatrixWorld();
   let x=0,y=0;
   for(const i of [0,1])for(const j of [0,1])for(const k of [0,1]){
    corner.set(i?bounds.max.x:bounds.min.x,j?bounds.max.y:bounds.min.y,k?bounds.max.z:bounds.min.z).applyMatrix4(camera.matrixWorldInverse);
    x=Math.max(x,Math.abs(corner.x));y=Math.max(y,Math.abs(corner.y));
   }
   const aspect=w/h,half=1.12*Math.max(y,x*views/aspect);
   // One orthographic camera and one draw: identical size, lighting and angle
   // for both rigs, aligned to the centers of the two caption columns.
   if(views===2){
    screenRight.setFromMatrixColumn(camera.matrixWorld,0);
    rigs[0].root.position.copy(screenRight).multiplyScalar(-half*aspect/2);
    rigs[1].root.position.copy(screenRight).multiplyScalar(half*aspect/2);
   }
   camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();
   renderer.render(scene,camera);
   if(renderer&&renderer.domElement.parentNode!==host)host.replaceChildren(renderer.domElement);
  }catch{fail();}
 }
 const observer=win.ResizeObserver?new win.ResizeObserver(queue):null;
 observer?.observe(host);win.addEventListener('resize',queue);
 return {
  show(lookId,outfit){if(disposed||failed)return;desired={look:normalizeLook(lookId),outfits:[{...outfit}]};queue();},
  compare(lookId,before,after){if(disposed||failed)return;desired={look:normalizeLook(lookId),outfits:[{...before},{...after}]};queue();},
  dispose(){
   if(disposed)return;disposed=true;
   if(frame!==null)win.cancelAnimationFrame(frame);
   observer?.disconnect();win.removeEventListener('resize',queue);
   releaseRigs();
   if(renderer){const r=renderer;renderer=null;stopRenderer(r);}
   host.replaceChildren();
  }
 };
}
