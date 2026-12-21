// Continuous metal shell at the far side of the cutaway. The forward edge
// is deliberately kept behind the travel aisle and the nearest shop signs.
import {concourseDepth as d} from './kaohsiung-wing-layout.js';
export const vaultedCeiling=Object.freeze({springZ:-7.06,edgeZ:-1.11,ribTipZ:2.1,steps:21});
export const roofY=(z)=>3.83+d.roofHeight+1.69*Math.sin(Math.max(0,Math.min(1,(z+7.06)/10.15))*Math.PI/2);
export function roofStations(minX,maxX){
 const n=Math.max(1,Math.round((maxX-minX)/3.36));
 return Array.from({length:n+1},(_,k)=>minX+.24+(maxX-minX-.48)*k/n);
}

// Ray from the traveler torso to the eye, sampled in the height band of
// the canopy. Screen-side panels fade only when they actually cross sight.
export function ceilingInSightline(player,eye,minX,maxX){
 const y=(player.y??0)+.75,dy=eye.y-y;
 if(dy<.1)return false;
 for(let h=3.46+d.roofHeight;h<=5.71+d.roofHeight;h+=.10){
  const t=(h-y)/dy;
  if(t<0||t>1)continue;
  const x=player.x+(eye.x-player.x)*t,z=player.z+(eye.z-player.z)*t;
  if(x<minX||x>maxX||z<vaultedCeiling.springZ-.08||z>vaultedCeiling.ribTipZ+.12)continue;
  if(Math.abs(h-roofY(z))<=.23)return true;
 }
 return false;
}

// Combining the trim into panels means a continuous roof doesn't need a
// mesh per slat or per joist segment.
export function dressRetailCeiling({id,room,T,g,box,disc,own,texture}){
 const west=id==='khh-lounge',wing=west?'west':'east';
 const x0=room.bounds.minX,x1=room.bounds.maxX,span=x1-x0,mid=(x0+x1)*.5;
 const {springZ,edgeZ,ribTipZ,steps}=vaultedCeiling;
 const materials=[],pieces=[];
 const material=(color,extra={})=>{
  const m=own(new T.MeshStandardMaterial({color,roughness:.65,metalness:.12,side:T.DoubleSide,...extra}));
  materials.push(m);
  return m;
 };
 const quilt=texture(384,160,(ctx,W,H)=>{
  const sweep=ctx.createLinearGradient(0,0,0,H);
  sweep.addColorStop(0,west?'#c0cbd0':'#d6cbb8');
  sweep.addColorStop(.6,west?'#d6dedc':'#e5ddce');
  sweep.addColorStop(1,west?'#e3e7e1':'#eee7d9');
  ctx.fillStyle=sweep;ctx.fillRect(0,0,W,H);
  for(const y of [27,54,81,108,135]){
   ctx.fillStyle='#687e7a37';ctx.fillRect(0,y,W,.66);
   ctx.fillStyle='#fffff75a';ctx.fillRect(0,y+.94,W,.62);
  }
  for(const x of [2,128,256,382]){
   ctx.fillStyle='#697e7e37';ctx.fillRect(x,0,1.08,H);
  }
 });
 const matte=material(0xffffff,{map:quilt,roughness:.69,metalness:.12});
 const ribs=material(west?0x97aeb4:0xbdab94,{roughness:.42,metalness:.31});
 const rims=material(west?0x8b9ca2:0xae9d83,{roughness:.41,metalness:.32});
 const base=(mat,x,y,z,w,h,d)=>{
  const m=box(g,0xffffff,x,y,z,w,h,d);m.material=mat;pieces.push(m);return m;
 };
 const buffer=(pos,uv,mat,name)=>{
  const geo=own(new T.BufferGeometry());
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  const shell=new T.Mesh(geo,mat);shell.name='KHH '+wing+' · '+name;g.add(shell);pieces.push(shell);return shell;
 };
 const quad=(pos,uv,a,b,c,d,ta=[0,0],tb=[1,0],tc=[1,1],td=[0,1])=>{
  pos.push(...a,...b,...c,...a,...c,...d);uv.push(...ta,...tb,...tc,...ta,...tc,...td);
 };
 const shellPos=[],shellUV=[],stops=roofStations(x0,x1);
 for(let i=0;i<stops.length-1;i++){
  const l=stops[i]+.034,r=stops[i+1]-.034;
  for(let j=0;j<steps;j++){
   const va=j/steps,vb=(j+1)/steps,za=springZ+(edgeZ-springZ)*va,zb=springZ+(edgeZ-springZ)*vb;
   quad(shellPos,shellUV,[l,roofY(za),za],[r,roofY(za),za],
    [r,roofY(zb),zb],[l,roofY(zb),zb],[0,va],[1,va],[1,vb],[0,vb]);
  }
 }
 buffer(shellPos,shellUV,matte,'curved acoustic ceiling');
 const p=[],u=[],R=.064;
 for(const x of stops){
  for(let j=0;j<steps;j++){
   const z=springZ+(ribTipZ-springZ)*j/steps,n=springZ+(ribTipZ-springZ)*(j+1)/steps;
   const y=roofY(z),h=roofY(n),under=.125-.038*j/steps;
   quad(p,u,[x-R,y-under,z],[x+R,y-under,z],[x+R,h-under,n],[x-R,h-under,n]);
   quad(p,u,[x+R,y-under,z],[x+R,y+.045,z],[x+R,h+.045,n],[x+R,h-under,n]);
   quad(p,u,[x-R,y+.045,z],[x-R,y-under,z],[x-R,h-under,n],[x-R,h+.045,n]);
   if(j===steps-1)quad(p,u,[x-R,h-under,n],[x+R,h-under,n],[x+R,h+.045,n],[x-R,h+.045,n]);
  }
 }
 buffer(p,u,ribs,'slim curved metal ribs');
 // Fine trim and a continuous indirect strip, with a second recessed
 // lighting row under the arch. No low pendants in the walking view.
 for(const z of [-5.18,edgeZ])base(rims,mid,roofY(z)-.028,z,span-.15,.116,.122);
 const trim=material(west?0x718c98:0x9f917b,{roughness:.48,metalness:.30});
 const tube=material(west?0xe0f6fc:0xffedcb,{roughness:.35,metalness:0,emissive:west?0xb8e6ed:0xffd59b,emissiveIntensity:.58});
 base(trim,mid,roofY(edgeZ)-.133,edgeZ-.06,span-.20,.105,.204).name='KHH '+wing+' · recessed cove';
 base(tube,mid,roofY(edgeZ)-.170,edgeZ+.032,span-.29,.037,.064).name='KHH '+wing+' · indirect ceiling light';
 const spine=material(west?0xb3c1c6:0xcac0ae,{roughness:.50,metalness:.28});
 const track=-4.04;
 base(spine,mid,roofY(track)-.204,track,span-.22,.176,.212).name='KHH '+wing+' · recessed services spine';
 for(let i=0;i<stops.length-1;i++){
  const x=(stops[i]+stops[i+1])*.5,z=-3.27,bay=stops[i+1]-stops[i];
  base(trim,x,roofY(z)-.118,z,bay*.76,.072,.171);
  base(tube,x,roofY(z)-.157,z,bay*.71,.022,.080).name='KHH '+wing+' · recessed bay light';
 }
 let alpha=1;
 return {view(player,eye,dt,reduced){
  const goal=room.inlineGateWing&&eye.y>7.45?0:ceilingInSightline(player,eye,x0,x1)?.17:1;
  alpha=reduced||dt===0?goal:alpha+(goal-alpha)*Math.min(1,dt*13);
  if(Math.abs(goal-alpha)<.015)alpha=goal;
  for(const part of pieces)part.visible=alpha>.015;
  const faded=alpha<.985;
  for(const m of materials){
   if(m.transparent!==faded){m.transparent=faded;m.depthWrite=!faded;m.needsUpdate=true;}
   m.opacity=alpha;
  }
 }};
}
