import {looks,normalizeLook} from './character-looks.js';
export const fullBodyLookSource=id=>'./characters/full/'+normalizeLook(id)+'.png';

export function createStarterLookPreview(doc,initial,{reduced=()=>false}={}){
 const root=doc.createElement('section');root.className='starter-look-feature';root.setAttribute('aria-label','選中造型的全身預覽');
 const stage=doc.createElement('div');stage.className='starter-look-stage';
 const copy=doc.createElement('div');copy.className='starter-look-copy';
 const label=doc.createElement('span');label.className='starter-look-label';label.textContent='全身預覽';
 const name=doc.createElement('strong');name.setAttribute('role','status');
 const details=doc.createElement('p');copy.append(label,name,details);
 root.append(stage,copy);
 let visible=null,selected=null,revision=0;
 const choose=(id,animate=true)=>{
  const key=normalizeLook(id);if(key===selected)return;
  selected=key;const nonce=++revision,look=looks[key];
  name.textContent=look.label;details.textContent=look.detail;
  const next=doc.createElement('img');next.className='starter-look-portrait';
  next.setAttribute('src',fullBodyLookSource(key));next.setAttribute('alt',look.label+'全身造型');
  next.setAttribute('width','340');next.setAttribute('height','420');
  const show=()=>{
   if(nonce!==revision)return;
   const last=visible;visible=next;
   if(!last||!animate||reduced()||!next.animate){stage.replaceChildren(next);return;}
   stage.replaceChildren(last,next);
   last.setAttribute('aria-hidden','true');
   last.animate([{opacity:1,transform:'translateX(0) scale(1)'},{opacity:0,transform:'translateX(-13px) scale(.95)'}],{duration:240,easing:'ease-out',fill:'both'});
   next.animate([{opacity:0,transform:'translateX(22px) scale(.94)'},{opacity:1,transform:'translateX(0) scale(1)'}],{duration:330,easing:'cubic-bezier(.21,.72,.25,1)',fill:'backwards'})
    .finished.then(()=>{if(last.parentNode===stage)last.remove();},()=>{if(last.parentNode===stage)last.remove();});
  };
  if(visible&&animate&&typeof next.decode==='function')next.decode().then(show,show);
  else show();
 };
 choose(initial,false);
 return {root,choose};
}
