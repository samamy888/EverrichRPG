const stepNames=['造型','姓名'];
export const starterDirection=(from,to)=>to<from?-1:1;

export function renderStarterProgress(doc,current,previous,{motion=true}={}){
 const root=doc.createElement('div');root.className='starter-progress';root.setAttribute('aria-label','開場進度：'+stepNames[current-1]);
 const track=doc.createElement('div');track.className='starter-progress-track';track.setAttribute('aria-hidden','true');
 const fill=doc.createElement('div');fill.className='starter-progress-fill';track.append(fill);
 const labels=doc.createElement('ol');labels.className='starter-progress-labels';
 stepNames.forEach((label,index)=>{
  const item=doc.createElement('li');item.textContent=label;
  const step=index+1;
  if(step===current)item.setAttribute('aria-current','step');
  item.setAttribute('data-state',step<current?'done':step===current?'current':'todo');
  labels.append(item);
 });
 root.append(track,labels);
 const amount=step=>String((step-1)/(stepNames.length-1));
 fill.style.transform='scaleX('+amount(current)+')';
 if(motion&&fill.animate&&previous!==current)
  fill.animate([{transform:'scaleX('+amount(previous)+')'},{transform:'scaleX('+amount(current)+')'}],{duration:320,easing:'cubic-bezier(.2,.7,.24,1)'});
 return root;
}

export function animateStarterPage(nodes,previous,next,{reduced=false}={}){
 if(reduced)return;
 const direction=starterDirection(previous,next);
 for(const [i,node] of nodes.entries())if(node?.animate){
  const x=previous===0?0:direction*30;
  node.animate([{opacity:0,transform:'translate('+x+'px, '+(previous===0?8:0)+'px)'},{opacity:1,transform:'translate(0px, 0px)'}],{
   duration:i===0?275:335,delay:i*32,easing:'cubic-bezier(.22,.72,.24,1)',fill:'backwards'
  });
 }
}
