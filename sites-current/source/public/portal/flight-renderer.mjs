// Keep the software painter as a complete fallback. Probe a separate canvas
// and defer the GPU bundle; a missing/blocked context never interrupts play.
import {drawRunway3D} from './runway-scene.mjs?v=214';
const optionsFromSearch=(search='')=>new URLSearchParams(search);
export function createFlightRenderer(canvas,{
 search=globalThis.location?.search??'',
 loadGPU=()=>import('./flight-gpu.mjs?v=214'),
 makeCanvas=()=>canvas.ownerDocument.createElement('canvas'),
 now=()=>performance.now(),
}={}){
 const params=optionsFromSearch(search),mode=params.get('renderer');
 const preferCPU=mode==='cpu',perf=params.get('perf')==='1';
 const ctx=canvas.getContext('2d');
 let activeGPU=null,gpuCanvas=null,gpuPending=null,started=false,failed=false,disposed=false;
 let lastFrame=NaN,elapsed=0,frames=0,renderTime=0,stats=null,lastState=null;
 let gpuScale=1,slowWindows=0,fastWindows=0;
 const label=perf?canvas.ownerDocument.createElement('div'):null;
 if(label){
  label.className='render-perf';label.setAttribute('aria-hidden','true');
  Object.assign(label.style,{position:'absolute',zIndex:25,right:'8px',bottom:'8px',pointerEvents:'none',background:'#102331dc',color:'#d9ebef',padding:'5px 8px',borderRadius:'4px',font:'11px monospace',whiteSpace:'nowrap'});
  label.textContent='CPU · 測量中';canvas.parentElement?.append(label);
 }
 function fallback(repaint=false){
  if(disposed)return;failed=true;
  const old=activeGPU??gpuPending;activeGPU=null;gpuPending=null;
  try{old?.dispose()}catch{}
  gpuCanvas?.remove();gpuCanvas=null;
  if(repaint&&ctx&&lastState)drawRunway3D(ctx,lastState.w,lastState.h,lastState.state);
  canvas.style.visibility='visible';canvas.dataset.renderer='cpu';
 }
 canvas.dataset.renderer='cpu';
 async function start(){
  if(started||disposed||preferCPU)return false;started=true;
  try{
   const candidate=makeCanvas();
   candidate.setAttribute('aria-hidden','true');candidate.style.visibility='hidden';candidate.style.pointerEvents='none';
   const context=candidate.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
   if(!context)return false;
   gpuCanvas=candidate;
   candidate.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback(true)},{once:true});
   canvas.after(candidate);
   const module=await loadGPU();
   if(disposed||failed||!gpuCanvas)return false;
   gpuPending=module.createFlightGPU(gpuCanvas,context);
   return true;
  }catch{fallback();return false}
 }
 function render(w,h,ratio,state){
  if(w<=0||h<=0||disposed)return;
  const begin=now();lastState={w,h,state};
  // Avoid changing the visual renderer during an active question or race.
  if(activeGPU||(gpuPending&&['intro','starting','result'].includes(state.phase))){
   try{
    const gpu=activeGPU??gpuPending;
    gpu.render(w,h,Math.max(.8,ratio*gpuScale),state);
    if(!activeGPU){
     activeGPU=gpu;gpuPending=null;gpuCanvas.style.visibility='visible';canvas.style.visibility='hidden';canvas.dataset.renderer='webgl2';
    }
   }catch{fallback()}
  }
  if(!activeGPU&&ctx)drawRunway3D(ctx,w,h,state);
  const end=now(),dt=end-lastFrame;lastFrame=end;
  if(Number.isFinite(dt)&&dt>0&&dt<250){elapsed+=dt;frames++;renderTime+=end-begin}
  if(elapsed>=750&&frames){
   stats={mode:activeGPU?'webgl2':'cpu',fps:frames*1000/elapsed,frameMs:elapsed/frames,renderMs:renderTime/frames,...(activeGPU?.info?.()??{})};
   if(activeGPU){
    if(stats.fps<42){slowWindows++;fastWindows=0;if(slowWindows>=2){gpuScale=Math.max(.65,gpuScale-.15);slowWindows=0}}
    else if(stats.fps>55){fastWindows++;slowWindows=0;if(fastWindows>=4){gpuScale=Math.min(1,gpuScale+.10);fastWindows=0}}
    else slowWindows=fastWindows=0;
   }
   if(label)label.textContent=stats.mode.toUpperCase()+' · '+stats.fps.toFixed(0)+' FPS · '+stats.frameMs.toFixed(1)+' ms · 渲染提交 '+stats.renderMs.toFixed(1)+' ms'+(stats.calls===undefined?'':' · '+stats.calls+' 批 · '+Math.round(gpuScale*100)+'%');
   elapsed=frames=renderTime=0;
  }
 }
 function dispose(){
  if(disposed)return;fallback();disposed=true;label?.remove();
 }
 return {start,render,dispose,mode:()=>activeGPU?'webgl2':'cpu',stats:()=>stats};
}
