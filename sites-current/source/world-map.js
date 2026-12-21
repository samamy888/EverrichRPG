import {taoyuanMapLayout} from './airports/taoyuan-map.js';
// Original game schematic. Walking links and one-tap fast travel share the
// same public area IDs; the fictional area is hidden until you discover it.
const NS='http://www.w3.org/2000/svg';
const width=92,height=35;
const included=(id,previous,layout)=>!layout.hiddenStations?.includes(id)&&(!previous||!layout.legacyHidden?.includes(id));
export function canMapTravel(id,{current,previous=false,forestKnown=false,layout=taoyuanMapLayout}){
 return id!==current&&!layout.walkOnly?.includes(id)&&included(id,previous,layout)&&(id!==layout.secret||forestKnown)&&layout.stations.some(row=>row[0]===id);
}
export function renderWorldMap(doc,{current,previous,forestKnown,linksFor,title,onTravel,onZoomOut,compactHeading,layout=taoyuanMapLayout}){
 const shell=doc.createElement('div');shell.className='airport-map world-map'+(compactHeading?' compact-terminal-map':'');
 const node=(tag,attrs={},content='')=>{
  const n=doc.createElementNS(NS,tag);
  for(const [key,val] of Object.entries(attrs))n.setAttribute(key,val);
  if(content)n.textContent=content;
  return n;
 };
 const [, , layoutWidth,layoutHeight]=layout.viewBox.split(' ').map(Number);
 const svg=node('svg',{viewBox:layout.viewBox,role:'group','aria-label':'機場全區。你在'+title(current)+'，黃點標示你的位置'});
 const defs=node('defs'),pattern=node('pattern',{id:'airportMapPaper',patternUnits:'userSpaceOnUse',width:14,height:14});
 pattern.append(node('circle',{cx:1,cy:1,r:.8,fill:'#a5bdb366'}));defs.append(pattern);svg.append(defs);
 svg.append(node('rect',{x:0,y:0,width:layoutWidth,height:layoutHeight,rx:13,fill:'url(#airportMapPaper)'}));
 const bg=(x,y,w,h,cls)=>svg.append(node('rect',{x,y,width:w,height:h,rx:18,class:'wm-district '+cls}));
 for(const row of layout.districts??[])bg(...row);
 const label=(x,y,caption,align)=>svg.append(node('text',{x,y,class:'wm-label','text-anchor':align??'start'},caption));
 for(const row of layout.labels??[])label(...row);
 label(17,layoutHeight-9,layout.mapLabel??'航廈地圖・遊戲示意');
 const visible=layout.stations.filter(([id])=>included(id,previous,layout));
 const coord=new Map(visible.map(row=>[row[0],row]));
 const seen=new Set();
 for(const [id,ax,ay] of visible){
  for(const to of id===layout.secretAccess&&layout.secret?[...linksFor(id,previous),layout.secret]:linksFor(id,previous)){
   if(!coord.has(to))continue;
   const edge=[id,to].sort().join(':');if(seen.has(edge))continue;
   seen.add(edge);
   const [,bx,by]=coord.get(to),custom=layout.edgePath?.[edge];
   const d=custom??`M${ax} ${ay}L${bx} ${by}`;
   const tone=layout.edgeTone?.[edge];
   svg.append(node('path',{d,class:'wm-edge'+(tone?' wm-edge-'+tone:'')+((layout.secret&&edge.includes(layout.secret))||edge.includes('garden')||edge==='atrium:atriumDeck'?' wm-edge-side':'')}));
  }
 }
 for(const [id,x,y,label,tone] of visible){
  const here=id===current,caption=id===layout.secret&&!forestKnown&&!here?'？？？':label;
  const travel=typeof onTravel==='function'&&canMapTravel(id,{current,previous,forestKnown,layout});
  const g=node('g',{class:'wm-stop wm-'+tone+(here?' wm-here':travel?' wm-travel':''),'data-zone':id,
   ...(here?{'aria-current':'location'}:travel?{role:'button',tabindex:0,'aria-label':'傳送到'+title(id)}:{})});
  if(travel){
   const activate=e=>{e.preventDefault();e.stopPropagation();onTravel(id);};
   g.addEventListener('click',activate);
   g.addEventListener('keydown',e=>{
    if(!e.repeat&&['Enter',' '].includes(e.key))activate(e);
   });
  }
  g.append(node('title',{},here?'你在這裡：'+title(id):id===layout.secret&&!forestKnown?caption:title(id)));
  g.append(node('rect',{x:x-width/2,y:y-height/2,width,height,rx:9}),node('text',{x,y:y+5,'text-anchor':'middle'},caption));
  if(here){
   g.append(node('circle',{cx:x+width/2-2,cy:y-height/2,r:7,class:'wm-pin'}));
   g.append(node('circle',{cx:x+width/2-2,cy:y-height/2,r:2.4,class:'wm-pin-core'}));
  }
  svg.append(g);
 }
 const guide=doc.createElement('p');guide.className='wm-caption';guide.textContent='黃點是你的位置　｜　請沿走道或搭電梯移動';
 if(onZoomOut||compactHeading){
  const level=doc.createElement('div');level.className='wm-level'+(compactHeading?' khhm-compact-header':'');
  if(compactHeading){
   const identity=doc.createElement('div');identity.className='terminal-map-identity';
   const heading=doc.createElement('h2');heading.className='khhm-heading';heading.textContent=compactHeading;
   heading.setAttribute('id','terminalMapHeading');
   const location=doc.createElement('p');location.className='terminal-map-location';
   location.setAttribute('id','terminalMapLocation');location.textContent='● 你在這裡：'+title(current);
   identity.append(heading,location);level.append(identity);
  }else{
   const label=doc.createElement('span');label.textContent='航廈地圖';level.append(label);
  }
  if(onZoomOut){
   const up=doc.createElement('button');up.type='button';up.className='wm-zoom-out';
   up.textContent='台灣機場地圖';up.addEventListener('click',onZoomOut);level.append(up);
  }
  shell.append(level);
 }
 shell.append(svg);
 if(layout.routeLegend){const legend=doc.createElement('p');legend.className='wm-route-legend';legend.textContent=layout.routeLegend;shell.append(legend);}
 if(!compactHeading)shell.append(guide);
 return shell;
}
