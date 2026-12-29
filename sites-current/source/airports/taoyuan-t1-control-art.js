import {t1ControlSpace,t1StemSections} from './taoyuan-t1-control-space.js';
import {drawSpatialSolids} from '../engine/terminal-space.js';
const gold=0xa98c63,steel=0x9daeb2,glass=0xbad8df,ink=0x364f5b;
export function dressT1DepartureControl({g,box,sign,T,own}){
 const pane=T&&own?own(new T.MeshBasicMaterial({color:0x9dc7d4,transparent:true,opacity:.30,depthWrite:false,side:T.DoubleSide})):null;
 const c=(...args)=>box(g,...args);
 drawSpatialSolids(t1ControlSpace,{g,box});
 for(const s of t1ControlSpace.solids.filter(s=>s.kind==='floor')){
  for(let x=s.x-s.width/2+.46;x<s.x+s.width/2;x+=.92)c(0xc7cbc6,x,.002,s.z,.012,.011,s.depth);
  for(let z=s.z-s.depth/2+.48;z<s.z+s.depth/2;z+=.96)c(0xc7cbc6,s.x,.002,z,s.width,.011,.013);
 }
 // Stepped outline and paired glass stems, rather than one rectangular hall.
 for(const s of t1StemSections)for(const x of [s.left,s.right]){
  c(steel,x,.16,s.z,.14,.32,s.depth+.06);
  if(pane){const m=new T.Mesh(own(new T.PlaneGeometry(s.depth+.06,2.43)),pane);m.position.set(x,1.54,s.z);m.rotation.y=Math.PI/2;g.add(m);}
  c(steel,x,1.49,s.z-s.depth/2,.18,2.99,.13);
  c(steel,x,2.92,s.z,.22,.12,s.depth+.10);
  c(0xe7e2c9,x,2.85,s.z,.06,.04,s.depth+.04,true);
 }
 for(const [a,b] of [[-14,t1StemSections[0].left],[t1StemSections[0].right,14]])for(const z of [-8.99,8.99]){
  const n=Math.ceil((b-a)/3.2),w=(b-a)/n;
  for(let i=0;i<n;i++){
   const x=a+(i+.5)*w;
   c(steel,x,.16,z,w-.08,.32,.145);
   if(pane){const m=new T.Mesh(own(new T.PlaneGeometry(w-.08,2.46)),pane);m.position.set(x,1.55,z);g.add(m);}
   c(steel,x+w/2,1.47,z,.12,2.94,.18);
   c(steel,x,3.05,z,w,.11,.19);
   c(0xefe6c6,x,3.034,z+.13,Math.max(.1,w-.2),.03,.079,true);
  }
 }
 for(const {x,z,toX,toZ} of t1ControlSpace.paths){
  const m=c(gold,(x+toX)/2,.025,(z+toZ)/2,.09,.018,Math.hypot(x-toX,z-toZ));
  m.rotation.y=Math.atan2(toX-x,toZ-z);
 }
 for(const [i,q] of t1ControlSpace.fixtures.entries()){
  const label=['出境安檢 · Security','證照查驗 · Immigration','旅行選物 · Travel Shop'][i];
  sign(g,label,q.npcFoot.x,2.35,q.npcFoot.z-.53,i===2?3.45:4.20,'#314e5a');
  if(i===2)for(let n=0;n<5;n++){
   c([0xcdbba0,0x9abfae,0xbba6a0][n%3],q.x-1+n*.48,1.11,q.npcFoot.z-.52,.25,.37,.20);
  }else{
   for(const dx of [-1.37,0,1.37])c(ink,q.x+dx,1.04,q.npcFoot.z-.61,.34,.24,.12);
  }
 }
 sign(g,'↑ A 區候機 · A Gates',5.8,2.66,-7.75,3.6,'#274e63');
 sign(g,'↓ B 區候機 · B Gates',5.8,2.66,7.9,3.6,'#274e63');
 sign(g,'← 1F 報到 · Check-in',-10.45,2.62,-.4,3.45,'#294e63');
}
