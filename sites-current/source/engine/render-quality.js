// Quality changes only the drawing-buffer pixel ratio, never the CSS size,
// camera projection, simulation time, or input coordinates. Hysteresis prevents
// fluctuating render resolution and avoids transient loading/background gaps.
export function createRenderQuality({deviceRatio=1,mobile=false}={}){
 let base,ratio,frames=0,total=0,slow=0,fast=0;
 function resetSample(){frames=0;total=0;slow=0;fast=0;}
 function configure(device,mobile){
  const next=Math.min(Math.max(.5,Number(device)||1),mobile?1.35:1.5);
  if(next!==base){const scale=base?ratio/base:1;base=next;ratio=Math.min(base,Math.max(base*.75,base*scale));resetSample();}
  return ratio;
 }
 configure(deviceRatio,mobile);
 function sample(ms){
  if(!Number.isFinite(ms)||ms<=0||ms>=250){resetSample();return null;}
  frames++;total+=ms;
  if(frames<60)return null;
  const mean=total/frames;frames=0;total=0;
  slow=mean>=24?slow+1:0;fast=mean<=18.2?fast+1:0;
  const old=ratio;
  if(slow>=2){ratio=Math.max(base*.75,ratio-base*.10);resetSample();}
  else if(fast>=4){ratio=Math.min(base,ratio+base*.10);resetSample();}
  return {meanMs:mean,fps:1000/mean,ratio,changed:Math.abs(old-ratio)>.00001};
 }
 return {sample,configure,resetSample,get ratio(){return ratio;},get base(){return base;}};
}
