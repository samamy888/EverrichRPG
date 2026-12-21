import {headquartersStreetId} from './headquarters-street.js';
import {headquartersFloors} from './headquarters.js';

export function renderHeadquartersDirectory(doc,{current,onTravel,fromLift=false}){
 const root=doc.createElement('div');root.className='airport-map hq-directory';
 const entries=fromLift?headquartersFloors:[headquartersFloors[0],{id:headquartersStreetId,level:'1F',name:'室外 · 新湖二路'},...headquartersFloors.slice(1)];
 for(const f of entries){
  const button=doc.createElement('button'),level=doc.createElement('strong'),name=doc.createElement('span');
  button.type='button';button.className='hq-level';button.dataset.hqFloor=f.id;
  level.textContent=f.level;name.textContent=f.id==='hq-rooftop'?'露天庭院':f.id==='hq-1f'?'室內 · 辦公室與接待處':f.name;
  button.append(level,name);
  if(current===f.id){button.setAttribute('aria-current','location');button.disabled=true;name.textContent+=' · 目前所在';}
  else if(typeof onTravel==='function')button.addEventListener('click',()=>onTravel(f.id));
  else {button.disabled=true;button.className+=' hq-map-label';}
  root.append(button);
 }
 return root;
}
