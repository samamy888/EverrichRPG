import {questSymbol} from './quest-markers.js';
const SVG='http://www.w3.org/2000/svg';
const exitIds=new Set(['travel','walk','shops','return','escalator','passage','tpe-terminal-transfer','train']);
const round=n=>Math.round(n*100)/100;
export function mapProjection(b,height=100,width=160,maxHeight=height-24){
 const w=b.maxX-b.minX,h=b.maxZ-b.minZ,k=Math.min((width-26)/w,maxHeight/h);
 const x=width/2-w*k/2,y=height/2-h*k/2;
 return {x,z:y,w:w*k,h:h*k,point:(wx,wz)=>[round(x+(wx-b.minX)*k),round(y+(wz-b.minZ)*k)]};
}
// World +Z points down on the schematic, and 3D yaw zero faces +Z.
export const headingDeg=yaw=>round(180-yaw*180/Math.PI);
// A local shop is derived from the same point list as the walkable room.
const storeName=point=>point.mapStoreName??point.shop?.title??(point.id==='shop'?'二航精品櫃':null);
const shortName=name=>name.replace(/^(西翼|東翼)\s*/,'').replace('台灣農特產品專區','農特產品區');
export function localStoreLabels(b,points,project){
 const rows=[[],[]],mid=(b.minZ+b.maxZ)*.5;
 for(const p of points){
  const title=storeName(p);
  if(!title)continue;
  const x=p.shop?.x??p.x,z=p.shop?.z!=null?p.shop.z+(p.shop.dir??1)*.45:p.z;
  if(x<b.minX||x>b.maxX||z<b.minZ||z>b.maxZ)continue;
  const name=shortName(title);
  const [dotX,dotY]=project.point(x,z);
  const width=[...name].reduce((w,c)=>w+(c.charCodeAt(0)>255?8.5:5.4),7);
  rows[z<mid?0:1].push({title,name,width,dotX,dotY});
 }
 return rows.flatMap((list,side)=>{
  const last=[4,4,4];
  return list.sort((a,b)=>a.dotX-b.dotX).map(p=>{
   const preferred=Math.min(216-p.width/2,Math.max(4+p.width/2,p.dotX));
   const index=last.map((right,i)=>({i,x:Math.max(preferred,right+p.width/2)}))
     .filter(a=>a.x+p.width/2<=216).sort((a,b)=>Math.abs(a.x-preferred)-Math.abs(b.x-preferred)||a.i-b.i)[0];
   if(!index)return null;
   last[index.i]=index.x+p.width/2+2;
   return {...p,x:index.x,y:side===0?31-index.i*11:117+index.i*11};
  }).filter(Boolean);
 });
}
export function createMinimap(doc){
 const button=doc.querySelector('#miniMap'),layout=doc.querySelector('#miniLayout'),player=doc.querySelector('#miniPlayer');
 const shape=(type,attrs,cls)=>{
  const node=doc.createElementNS(SVG,type); for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
  node.setAttribute('class',cls); return node;
 };
 const questLayers=Array.from({length:4},()=>{
  const node=shape('g',{display:'none','aria-hidden':'true'},'mini-quest');
  const glyph=shape('text',{x:0,y:.5,'text-anchor':'middle','dominant-baseline':'central'},'mini-quest-glyph');
  const pin=shape('circle',{cx:0,cy:0,r:1.55},'mini-quest-pin');
  node.append(shape('circle',{cx:0,cy:0,r:5.8},'mini-quest-outline'),shape('circle',{cx:0,cy:0,r:5.8},'mini-quest-ring'),pin,glyph);
  return {node,glyph,pin};
 });
 let project,limits,last='',tasks=[],questDraw='',mapName='',named='',orient=0;
 const turn=(p)=>typeof orient==='object'?{...p,x:orient.xx*p.x+orient.xz*p.z,z:orient.zx*p.x+orient.zz*p.z}:orient===1?{...p,x:p.z,z:-p.x}:orient===-1?{...p,x:-p.z,z:p.x}:p;
 const turnBox=(q,b)=>{if(!orient)return q;const a=turn({x:q.minX,z:q.minZ??b.minZ}),c=turn({x:q.maxX,z:q.maxZ??b.maxZ});return {...q,minX:Math.min(a.x,c.x),maxX:Math.max(a.x,c.x),minZ:Math.min(a.z,c.z),maxZ:Math.max(a.z,c.z)};};
 const drawQuest=()=>{
  const shown=project?tasks.map(turn).filter(p=>Number.isFinite(p?.x)&&Number.isFinite(p?.z)
   &&p.x>=limits.minX&&p.x<=limits.maxX&&p.z>=limits.minZ&&p.z<=limits.maxZ).slice(0,questLayers.length):[];
  const signature=shown.map(p=>project.point(p.x,p.z).join(' ')+':'+p.kind).join(';');
  if(signature!==questDraw){
   questLayers.forEach(({node,glyph,pin},i)=>{
    const p=shown[i];node.setAttribute('display',p?'inline':'none');
    if(!p)return;
    node.setAttribute('transform','translate('+project.point(p.x,p.z).join(' ')+')');
    const symbol=questSymbol(p.kind);
    glyph.textContent=symbol;glyph.setAttribute('display',symbol?'inline':'none');pin.setAttribute('display',symbol?'none':'inline');
   });
   questDraw=signature;
  }
  const label=mapName+(shown.length?(shown.every(p=>!p.kind)?'；黃圈是主線任務位置':'；黃圈標示任務，驚嘆號可接，問號可回報'):'');
  if(mapName&&label!==named){button.setAttribute('aria-label',label);named=label;}
 };

 return {button,setZone(b,points,blocked,title,walkway,rotation=0){
  orient=rotation;
  if(orient){
   const original=b;blocked=blocked.map(q=>turnBox(q,original));
   walkway=(Array.isArray(walkway)?walkway:walkway?[walkway]:[]).map(q=>{const v=turn(q.vertical?{x:0,z:1}:{x:1,z:0});return {...turnBox(q,original),vertical:!!v.z,dir:(q.dir??1)*(v.z||v.x)};});
   points=points.map(p=>{const q=turn(p);return p.shop?{...q,shop:{...p.shop,x:q.x,z:q.z,dir:0}}:q;});
   b=turnBox(b,original);
  }
  const retail=points.some(p=>storeName(p));
  button.classList.toggle('mini-retail-map',retail);
  button.querySelector('svg').setAttribute('viewBox',retail?'0 0 220 148':'0 0 160 100');
  project=retail?mapProjection(b,148,220,72):mapProjection(b);
  limits=b;last='';
  const box=(x,y,w,h,cls)=>shape('rect',{x,y,width:w,height:h,rx:3},cls);
  const nodes=[box(project.x,project.z,project.w,project.h,'mini-area')];
  for(let i=1;i<4;i++){
   const x=project.x+i*project.w/4,y=project.z+i*project.h/4;
   nodes.push(shape('path',{d:`M${x} ${project.z}v${project.h} M${project.x} ${y}h${project.w}`},'mini-grid'));
  }
  for(const strip of (Array.isArray(walkway)?walkway:walkway?[walkway]:[])){
   const left=Math.max(b.minX,strip.minX),right=Math.min(b.maxX,strip.maxX);
   if(right<=left)continue;
   const [x,y]=project.point(left,strip.minZ),[r,bottom]=project.point(right,strip.maxZ);
   nodes.push(box(x,y,r-x,bottom-y,'mini-belt'));
   // Short visible belt segments still need one directional affordance
   // on longer concourses. Scale arrow count, not the underlying projection.
   const axisLen=strip.vertical?bottom-y:r-x;
   const arrowCount=axisLen>12?3:axisLen>=4?1:0;
   for(let j=1;j<=arrowCount;j++){
    const f=j/(arrowCount+1),u=x+(r-x)*f,v=(y+bottom)*.5,d=strip.dir??1;
    if(strip.vertical){const cy=y+(bottom-y)*f,cx=(x+r)*.5;nodes.push(shape('path',{d:`M${cx-1.25} ${cy-2*d}l1.25 ${3*d}l1.25 ${-3*d}`},'mini-belt-arrow'));}
    else nodes.push(shape('path',{d:`M${u-2*d} ${v-1.25}l${3*d} 1.25l${-3*d} 1.25`},'mini-belt-arrow'));
   }
  }
  for(const q of blocked){
   const [x,y]=project.point(q.minX,q.minZ??b.minZ),[right,bottom]=project.point(q.maxX,q.maxZ??b.maxZ);
   nodes.push(box(x,y,right-x,bottom-y,'mini-obstacle'));
  }
  for(const p of points){
   if(storeName(p)||p.mapHidden)continue;
   const [x,y]=project.point(p.x,p.z);
   if(Number.isInteger(p.gate)){
    nodes.push(shape('rect',{x:x-6.1,y:y-4.3,width:12.2,height:8.6,rx:2.4},'mini-gate-dot'));
    const label=shape('text',{x,y:y+.2,'text-anchor':'middle','dominant-baseline':'central','data-gate':p.gate},'mini-gate-number');
    label.textContent=String(p.gate);nodes.push(label);continue;
   }
   nodes.push(exitIds.has(p.id)?shape('rect',{x:x-2.5,y:y-2.5,width:5,height:5,rx:1,transform:`rotate(45 ${x} ${y})`},p.kind==='lift'?'mini-exit mini-lift':'mini-exit'):
    shape('circle',{cx:x,cy:y,r:2.7},p.id==='portal'?'mini-portal':'mini-poi'));
  }
  const labels=retail?localStoreLabels(b,points,project):[];
  for(const p of labels){
   nodes.push(shape('path',{d:`M${p.dotX} ${p.dotY}L${p.x} ${p.y+(p.y<74?4:-4)}`},'mini-store-leader'));
   nodes.push(shape('circle',{cx:p.dotX,cy:p.dotY,r:2},'mini-store-dot'));
  }
  for(const p of labels){
   const name=shape('text',{x:p.x,y:p.y,'text-anchor':'middle','dominant-baseline':'central'},'mini-store-name');
   name.textContent=p.name;nodes.push(name);
  }
  layout.replaceChildren(...nodes,...questLayers.map(q=>q.node).reverse());
  const gates=points.filter(p=>Number.isInteger(p.gate)).map(p=>p.gate);
  mapName=`${title}小地圖，開啟全區地圖${labels.length?'；店鋪：'+labels.map(p=>p.title).join('、'):''}${gates.length?'；登機門：'+gates.join('、'):''}`;
  drawQuest();
  button.hidden=false;
 },setQuest(point){
  tasks=Array.isArray(point)?point:point?[point]:[];drawQuest();
 },move(pos,yaw){
  if(!project)return;
  pos=turn(pos);const facing=turn({x:Math.sin(yaw),z:Math.cos(yaw)});yaw=Math.atan2(facing.x,facing.z);
  const [x,y]=project.point(Math.max(limits.minX,Math.min(limits.maxX,pos.x)),Math.max(limits.minZ,Math.min(limits.maxZ,pos.z))), next=`translate(${x} ${y}) rotate(${headingDeg(yaw)})`;
  if(next!==last){player.setAttribute('transform',next);last=next;}
 }};
}
