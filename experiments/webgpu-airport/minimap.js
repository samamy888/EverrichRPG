const SVG='http://www.w3.org/2000/svg';
const exitIds=new Set(['travel','walk','shops','return','escalator']);
const round=n=>Math.round(n*100)/100;
export function mapProjection(b){
 const w=b.maxX-b.minX,h=b.maxZ-b.minZ,k=Math.min(134/w,76/h);
 const x=80-w*k/2,y=50-h*k/2;
 return {x,z:y,w:w*k,h:h*k,point:(wx,wz)=>[round(x+(wx-b.minX)*k),round(y+(wz-b.minZ)*k)]};
}
// World +Z points down on the schematic, and 3D yaw zero faces +Z.
export const headingDeg=yaw=>round(180-yaw*180/Math.PI);
export function createMinimap(doc){
 const button=doc.querySelector('#miniMap'),layout=doc.querySelector('#miniLayout'),player=doc.querySelector('#miniPlayer');
 const shape=(type,attrs,cls)=>{
  const node=doc.createElementNS(SVG,type); for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
  node.setAttribute('class',cls); return node;
 };
 let project,limits,last='';
 return {button,setZone(b,points,blocked,title,walkway){
  project=mapProjection(b);limits=b;last='';
  const box=(x,y,w,h,cls)=>shape('rect',{x,y,width:w,height:h,rx:3},cls);
  const nodes=[box(project.x,project.z,project.w,project.h,'mini-area')];
  for(let i=1;i<4;i++){
   const x=project.x+i*project.w/4,y=project.z+i*project.h/4;
   nodes.push(shape('path',{d:`M${x} ${project.z}v${project.h} M${project.x} ${y}h${project.w}`},'mini-grid'));
  }
  if(walkway){
   const [x,y]=project.point(walkway.minX,walkway.minZ),[r,bottom]=project.point(walkway.maxX,walkway.maxZ);
   nodes.push(box(x,y,r-x,bottom-y,'mini-belt'));
   for(let j=1;j<4;j++){const u=x+(r-x)*j*.25,v=(y+bottom)*.5;nodes.push(shape('path',{d:`M${u-2} ${v-2.1}l3 2.1l-3 2.1`},'mini-belt-arrow'));}
  }
  for(const q of blocked){
   const [x,y]=project.point(q.minX,q.minZ??b.minZ),[right,bottom]=project.point(q.maxX,q.maxZ??b.maxZ);
   nodes.push(box(x,y,right-x,bottom-y,'mini-obstacle'));
  }
  for(const p of points){
   const [x,y]=project.point(p.x,p.z);
   nodes.push(exitIds.has(p.id)?shape('rect',{x:x-2.5,y:y-2.5,width:5,height:5,rx:1,transform:`rotate(45 ${x} ${y})`},'mini-exit'):
    shape('circle',{cx:x,cy:y,r:2.7},p.id==='portal'?'mini-portal':'mini-poi'));
  }
  layout.replaceChildren(...nodes);button.setAttribute('aria-label',`${title}小地圖，開啟全區地圖`);button.hidden=false;
 },move(pos,yaw){
  if(!project)return;
  const [x,y]=project.point(Math.max(limits.minX,Math.min(limits.maxX,pos.x)),Math.max(limits.minZ,Math.min(limits.maxZ,pos.z))), next=`translate(${x} ${y}) rotate(${headingDeg(yaw)})`;
  if(next!==last){player.setAttribute('transform',next);last=next;}
 }};
}
