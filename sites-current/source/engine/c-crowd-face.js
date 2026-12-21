// The crowd uses the same facial language as the selected cast, with
// shared instanced parts rather than a separate character rig per NPC.
const rim=[[-.5,.01],[-.46,.28],[-.34,.40],[-.14,.49],[.05,.50],[.27,.47],[.41,.37],[.49,.16],[.50,.01]];
function radius(y){
 for(let i=1;i<rim.length;i++)if(y<=rim[i][0]){
  const [lo,a]=rim[i-1],[hi,b]=rim[i];
  return a+(b-a)*(y-lo)/(hi-lo);
 }
 return rim.at(-1)[1];
}
function nose(x,y){
 return .114*Math.exp(-((x/.043)**2)-((Math.abs(y+.086)/.034)**1.7))+
 .025*Math.exp(-((x/.046)**2)-((y+.036)/.063)**2);
}
export function crowdFaceFront(x,y,w=1){
 const fy=(y-1.105)/.483,r=radius(fy),fx=x/(.470*w);
 return .374*(Math.sqrt(Math.max(0,r*r-fx*fx))+nose(fx,fy));
}
export function crowdFaceGeometry(T){
 const samples=[...new Set([...rim.map(([y])=>y),...Array.from({length:20},(_,i)=>-.2+i*.015)])].sort((a,b)=>a-b);
 const g=new T.LatheGeometry(samples.map(y=>new T.Vector2(radius(y),y)),64);
 const p=g.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(z>.32)p.setZ(i,z+nose(x,y));
 }
 p.needsUpdate=true;g.computeVertexNormals();return g;
}
export function crowdSmileGeometry(T){
 const points=[[-.017,.004],[-.009,-.001],[0,-.003],[.009,-.001],[.017,.005]];
 return new T.TubeGeometry(new T.CatmullRomCurve3(points.map(([x,y])=>new T.Vector3(x,y,-Math.abs(x)*.066))),12,.0036,6);
}
