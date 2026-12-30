// A single SVG viewBox for both input modes; zoom/pan never change game coordinates.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function fitMapBounds(base,aspect){
 if(!Number.isFinite(aspect)||aspect<=0)return base;
 const w=Math.max(base.w,base.h*aspect),h=Math.max(base.h,base.w/aspect);
 return {x:base.x-(w-base.w)/2,y:base.y-(h-base.h)/2,w,h};
}
export function mapCamera(base,zoom=1,center={x:base.x+base.w/2,y:base.y+base.h/2}){
 const scale=clamp(zoom,1,5),w=base.w/scale,h=base.h/scale;
 return {x:clamp(center.x-w/2,base.x,base.x+base.w-w),y:clamp(center.y-h/2,base.y,base.y+base.h-h),w,h,scale};
}
export function zoomMap(base,camera,factor,anchor={x:.5,y:.5}){
 const nextScale=clamp(camera.scale*factor,1,5),w=base.w/nextScale,h=base.h/nextScale;
 return mapCamera(base,nextScale,{x:camera.x+camera.w*anchor.x+w*(.5-anchor.x),y:camera.y+camera.h*anchor.y+h*(.5-anchor.y)});
}
export function panMap(base,camera,dx,dy){
 return mapCamera(base,camera.scale,{x:camera.x+camera.w/2-dx,y:camera.y+camera.h/2-dy});
}
export function mapTapAllowed(lastGesture,now){return now-lastGesture>300;}
export const mobileMapMode=doc=>doc.defaultView?.matchMedia?.('(max-width: 700px), (pointer: coarse)')?.matches===true;
// Reading zoom uses real CSS pixels rather than device pixel ratio. Aim for
// at least 12px for the common 10-13-unit labels, with an explicit full-map reset.
export function mapReadingScale(base,width,height){
 const ratio=Math.min(width/base.w,height/base.h);
 return Number.isFinite(ratio)&&ratio>0?clamp(1.16/ratio,1,5):1;
}
export function attachMapViewport(chart,drawing,doc,{mobile=mobileMapMode(doc),position}={}){
 const raw=drawing.getAttribute?.('viewBox')?.split(/\s+/).map(Number);
 if(!raw||raw.length!==4||!raw.every(Number.isFinite)||raw[2]<=0||raw[3]<=0)return;
 const [x,y,w,h]=raw,original={x,y,w,h},controls=doc.createElement('div');
 let base=original;
 controls.className='tpe-map-zoom';controls.setAttribute('aria-label','地圖縮放');
 let camera=mapCamera(base),lastGesture=-Infinity,drag=false,initialFit=false;
 const pointers=new Map(),buttons=[];
 const ratioFor=(c,r)=>Math.min(r.width/c.w,r.height/c.h);
 const write=()=>{
  let readable=false;
  if(mobile){
   const r=drawing.getBoundingClientRect?.(),ratio=r&&ratioFor(camera,r);
   if(Number.isFinite(ratio)&&ratio>0){
    // Variable sizes are SVG user units; the resulting on-screen title/detail
    // remains readable without increasing every label on the full overview.
    chart.style?.setProperty('--map-region-font',`${Math.min(28,14/ratio)}px`);
    chart.style?.setProperty('--map-detail-font',`${Math.min(17,12.5/ratio)}px`);
    readable=ratio>=.83;chart.setAttribute('data-map-density',readable?'readable':'overview');
   }
  }
  drawing.setAttribute('viewBox',[camera.x,camera.y,camera.w,camera.h].join(' '));
  chart.setAttribute('data-map-detail',(mobile?readable:camera.scale>=1.45)?'true':'false');
  buttons[0].disabled=camera.scale<=1;buttons[2].disabled=camera.scale>=5;
 };
 for(const [label,name,fn] of [['−','縮小',()=>camera=zoomMap(base,camera,1/1.5)],[mobile?'全圖':'⊙','完整地圖',()=>camera=mapCamera(base)],['＋','放大',()=>camera=zoomMap(base,camera,1.5)]]){
  const b=doc.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-label',name);b.title=name;
  b.addEventListener('click',()=>{fn();write();});controls.append(b);buttons.push(b);
 }
 if(mobile){
  chart.setAttribute('data-mobile-map','true');
  const readButton=doc.createElement('button');
  readButton.type='button';readButton.textContent='閱讀';readButton.title='放大至可閱讀大小';readButton.setAttribute('aria-label','放大閱讀');
  readButton.className='tpe-map-read';
  readButton.addEventListener('click',()=>{
   const r=drawing.getBoundingClientRect(),centre=position??{x:camera.x+camera.w/2,y:camera.y+camera.h/2};
   camera=mapCamera(base,mapReadingScale(base,r.width,r.height),centre);write();
  });
  controls.append(readButton);
  const hint=doc.createElement('div');hint.className='tpe-map-read-hint';hint.textContent='雙指縮放 · 拖曳查看店名';chart.append(hint);
 }
 chart.append(controls);write();
 function resize(){
  const r=drawing.getBoundingClientRect();
  if(!r.width||!r.height)return;
  const fit=fitMapBounds(original,r.width/r.height);
  if(!initialFit&&mobile){
   base=fit;camera=mapCamera(base,mapReadingScale(base,r.width,r.height),position);initialFit=true;write();return;
  }
  initialFit=true;
  if(Math.abs(fit.w-base.w)>.1||Math.abs(fit.h-base.h)>.1){
   const centre={x:camera.x+camera.w/2,y:camera.y+camera.h/2},scale=camera.scale;base=fit;camera=mapCamera(base,scale,centre);
  }
  write();
 }

 // On mobile the panel's tall aspect is retained even when zoomed, rather
 // than confining the magnified map to a small landscape letterbox.
 if(typeof ResizeObserver!=='undefined'){
  const observer=new ResizeObserver(()=>{
   if(!drawing.isConnected){observer.disconnect();return;}
   resize();
  });
  observer.observe(drawing);
  chart.mapViewportCleanup=()=>observer.disconnect();
 }
 const read=p=>({x:p.clientX,y:p.clientY});
 const midpoint=values=>values.reduce((a,b)=>({x:a.x+b.x/values.length,y:a.y+b.y/values.length}),{x:0,y:0});
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
 function metrics(){
  const r=drawing.getBoundingClientRect();const ratio=Math.min(r.width/camera.w,r.height/camera.h);
  return {ratio,left:r.left+(r.width-camera.w*ratio)/2,top:r.top+(r.height-camera.h*ratio)/2};
 }
 const anchored=(p,m)=>({x:clamp((p.x-m.left)/(camera.w*m.ratio),0,1),y:clamp((p.y-m.top)/(camera.h*m.ratio),0,1)});
 drawing.addEventListener('pointerdown',e=>{
  if(e.button!==0&&e.pointerType==='mouse')return;
  const p=read(e);pointers.set(e.pointerId,{...p,start:p});
  if(pointers.size===1)drag=false;
  if(pointers.size>1){drag=true;lastGesture=Date.now();for(const k of pointers.keys())try{drawing.setPointerCapture(k);}catch{}}
 });
 drawing.addEventListener('pointermove',e=>{
  const prior=pointers.get(e.pointerId);if(!prior)return;
  const before=[...pointers.values()],point=read(e);pointers.set(e.pointerId,{...point,start:prior.start});
  const after=[...pointers.values()];
  if(!drag&&(distance(point,prior.start)>7)){drag=true;lastGesture=Date.now();try{drawing.setPointerCapture(e.pointerId);}catch{}}
  if(!drag)return;
  lastGesture=Date.now();e.preventDefault();
  if(before.length>=2){
   const m=metrics(),a=midpoint(before),b=midpoint(after),old=distance(before[0],before[1]),next=distance(after[0],after[1]);
   if(old>0&&next>0)camera=zoomMap(base,camera,next/old,anchored(a,m));
   const k=metrics().ratio;camera=panMap(base,camera,(b.x-a.x)/k,(b.y-a.y)/k);
  }else if(camera.scale>1){
   const k=metrics().ratio;camera=panMap(base,camera,(point.x-prior.x)/k,(point.y-prior.y)/k);
  }
  write();
 });
 const end=e=>{if(drag)lastGesture=Date.now();pointers.delete(e.pointerId);if(!pointers.size)drag=false;};
 for(const type of ['pointerup','pointercancel','lostpointercapture'])drawing.addEventListener(type,end);
 drawing.addEventListener('pointerleave',e=>{if(!drag)pointers.delete(e.pointerId);});
 drawing.addEventListener('click',e=>{if(e.detail!==0&&!mapTapAllowed(lastGesture,Date.now())){e.preventDefault();e.stopImmediatePropagation();}},true);
 drawing.addEventListener('wheel',e=>{e.preventDefault();camera=zoomMap(base,camera,Math.exp(-e.deltaY*.0025),anchored(read(e),metrics()));write();},{passive:false});
 return {focus(position,scale=2.2){if(!position||!Number.isFinite(position.x)||!Number.isFinite(position.y))return;
  // Search can focus before the first resize observer callback.
  if(mobile&&!initialFit)resize();
  if(mobile){const r=drawing.getBoundingClientRect();scale=Math.max(scale,mapReadingScale(base,r.width,r.height));}
  camera=mapCamera(base,scale,position);write();}};
}
