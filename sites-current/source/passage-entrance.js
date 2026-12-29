import {publicEscalatorRide,escalatorRiseSign} from './engine/escalator-motion.js';
import {tpeA12,tpeA13} from './airports/taoyuan-transport.js';
import {laneZ,laneHalfWidth,passagesFor,lateral,parallel} from './walk-passages.js';
// Keep the visible opening and the walk trigger on exactly the same plane.
const outer=2.15, frameDepth=.60;
export const entranceTitles={'tpe-departure-checkpoint':'出境安檢大廳','tpe-t1-departure-control':'一航出境安檢大廳',plaza:'3F 下車區',[tpeA12]:'機捷 A12 月台',[tpeA13]:'機捷 A13 月台',t1hall:'一航 1F 報到大廳','tpe-t1-curb':'一航 1F 室外路緣','tpe-t2-public-b1':'二航 B1 公共通道','tpe-t2-public-b2':'二航 B2 機捷及餐飲','tpe-t1-public-b1':'一航 B1 公共區','tpe-t1-public-b2':'一航 B2 機捷連通區','tpe-t1-public-4f':'一航 4F 公共走廊',t1gates:'一航 B 區',t1a:'一航 A 區',t2hall:'二航報到大廳',atrium:'二航中庭',terminal:'二航免稅街',gateWalk:'C 區候機走廊',dPier:'D 區候機廊',north:'三航北廊廳',garden:'4F 空中花園',observation:'5F 觀景台'};
export function entranceBlocked(zone,x,z,olderB=false){
 const pos={x,z};
 return passagesFor(zone,olderB).some(p=>{
  if(p.kind==='arch'||Math.abs(parallel(p,pos)-p.edge)>=frameDepth/2)return false;
  const side=Math.abs(lateral(p,pos)-p.center);
  // Interior escalators use slim handrails, not the wide generic door frame.
  const frameOuter=p.interior&&p.escalator?p.width+.16:Math.max(outer,p.width+.65);
  return side>=p.width&&side<=frameOuter;
 });
}
export function buildLiftEntrance({T,g,box,sign,p,cutaway=false}){
 const car=new T.Group();car.name='公共電梯 · '+p.fromFloor+' 至 '+p.toFloor;g.add(car);
 car.position.set(...(p.axis==='x'?[p.edge,0,p.center]:[p.center,0,p.edge]));
 car.rotation.y=p.axis==='x'?-p.dir*Math.PI/2:p.dir<0?0:Math.PI;
 const c=(...a)=>box(car,...a);
 if(p.escalator){
  car.name='登機手扶梯';
  for(let i=0;i<10;i++){
   const z=.45-i*.23,y=Math.max(0,i-2)*.12*(p.fromFloor==='1F'?1:-1);
   c(0x485d67,0,y-.06,z,1.52,.15,.23);
   c(0xffcc59,0,y+.02,z+.10,1.52,.02,.025);
   for(const side of [-.82,.82]){
    c(0xb4cdd0,side,y+.42,z,.10,.86,.24);
    c(0x29465a,side,y+.89,z,.12,.08,.24);
   }
  }
  sign(car,p.label,0,2.6,0,2.2,'#29465a');
  return;
 }
 // Door front is local +Z. Cut away the cabin roof so the approach is visible.
 c(0xa5b6bd,0,-.055,-.52,2.56,.14,2.18);
 const upper=cutaway?new T.Group():null;
 if(upper){upper.name='Public lift back cutaway';upper.visible=false;upper.userData.checkinOverhead=true;car.add(upper);car.userData.publicLiftCutaway=upper;
  c(0x546c79,0,.30,-1.15,2.35,.63,.19);box(upper,0x546c79,0,1.535,-1.15,2.35,1.84,.19);box(upper,0x6c8089,0,1.14,-1.039,2.12,.07,.09);
 }else{c(0x546c79,0,1.22,-1.15,2.35,2.47,.19);c(0x6c8089,0,1.14,-1.039,2.12,.07,.09);}
 c(0xc8d3d3,0,2.51,0,2.76,.26,.48);
 c(0xb9d4d8,0,2.375,-.09,1.88,.048,.27,true);
 for(const side of [-1,1]){
  if(upper){c(0xa0b6bc,side*1.23,.30,-.49,.18,.63,1.67);box(upper,0xa0b6bc,side*1.23,1.53,-.49,.18,1.82,1.67);}
  else c(0xa0b6bc,side*1.23,1.22,-.49,.18,2.45,1.67);
  c(0xcad4d6,side*1.26,1.17,.018,.32,2.37,.42);
  c(0x91a6af,side*1.015,1.18,-.19,.14,2.33,.33);
  c(0x97e3d0,side*1.31,1.23,.243,.10,.26,.044,true);
 }
 c(0xd5bc81,0,.037,.06,2.19,.021,.075);
 sign(car,'電梯 · '+p.label,0,2.88,.205,3.23,'#14545c').scale.y=.60;
 const indicator=sign(car,p.fromFloor+'  →  '+p.toFloor,.79,1.78,-1.035,.72,'#25465c');
 indicator.scale.y=1;if(upper)upper.add(indicator);
 return car;
}
export function buildPassageEntrance({T,g,box,sign,p,label}){
 const frame=new T.Group();frame.name='航廈入口 · '+label;g.add(frame);
 const steel=0xb9d0da, blue=0x24526a, seam=0x597687;
 const x=0,d=p.dir;
 if(p.axis==='z'){frame.rotation.y=-Math.PI/2;frame.position.set(p.center+laneZ,0,p.edge);}
 else frame.position.set(p.edge,0,p.center-laneZ);
 const add=(...args)=>box(frame,...args);
 if(p.width>laneHalfWidth){
  const span=p.width*2;
  add(0x9bb0b9,x,2.79,laneZ,.56,.30,span+.60);
  add(0x1d5b60,x-d*.32,2.80,laneZ,.08,.29,span+.30);
  add(0xb5e5d5,x-d*.33,2.625,laneZ,.09,.048,span,true);
  for(const side of [-1,1])add(steel,x,1.27,laneZ+side*(p.width+.13),.46,2.54,.26);
  add(0x6e9696,x,.031,laneZ,1.38,.021,span);
  const plate=sign(frame,label,x-d*.38,2.84,laneZ,span*.90,'#195659');
  plate.scale.y=.42;plate.rotation.y=-d*Math.PI/2;
  return frame;
 }
 // High, open header and paired illuminated jambs.
 add(steel,x,2.61,laneZ,frameDepth,.26,outer*2);
 add(blue,x-d*.32,2.56,laneZ,.085,.14,2.38);
 add(0xa7e0f0,x-d*.37,2.45,laneZ,.042,.042,2.32,true);
 add(0x638393,x,2.79,laneZ,frameDepth+.14,.10,outer*2+.04);
 for(const s of [-1,1]){
  const z=laneZ+s*(laneHalfWidth+.14);
  add(steel,x,1.25,z,frameDepth,2.50,.28);
  add(blue,x-d*.32,1.26,z,.095,2.51,.175);
  add(0x9edbec,x-d*.375,1.28,z,.032,2.30,.068,true);
  const wing=laneZ+s*1.76;
  const m=new T.MeshBasicMaterial({color:0xa4cbd5,transparent:true,opacity:.47,depthWrite:false,side:T.DoubleSide});
  const glass=new T.Mesh(new T.PlaneGeometry(.78,2.22),m);
  glass.rotation.y=Math.PI/2;glass.position.set(x,1.24,wing);glass.name='門側玻璃';frame.add(glass);
  add(seam,x,1.25,laneZ+s*2.115,.17,2.50,.07);
  add(seam,x,.123,wing,.15,.065,.77);
  add(seam,x,1.15,wing,.115,.042,.77);
 }
 // Short mat beyond the doorway gives the eye a continuous floor, not a portal effect.
 add(0x9db6bd,x+d*.68,-.042,laneZ,1.96,.084,2.56);
 add(0xd9ebec,x,.039,laneZ,.18,.026,laneHalfWidth*2);
 add(0x428898,x-d*.29,.041,laneZ,.044,.026,laneHalfWidth*2,true);
 // The main sign faces the approach. A second sign on the camera-facing
 // side stays easy to read even when the isometric view foreshortens the opening.
 add(blue,x,3.01,laneZ,.40,.39,2.60);
 const head=sign(frame,label,x-d*.208,3.012,laneZ,2.55,'#124257');
 head.scale.y=.56;head.rotation.y=-d*Math.PI/2;
 const wing=sign(frame,(d>0?'→ ':'← ')+label,x-d*.50,2.97,laneZ+1.47,2.84,'#124257');
 wing.scale.y=.68;
 return frame;
}

// Visible approach for the modeled T1 boarding pair. The same lane and edge
// drive movement; floor transfer remains a short reduced-motion aware scene cut.
export function buildBoardingEscalator({T,g,box,sign,p}){
 const rail=new T.Group();rail.name=p.pair?.startsWith('t2-public')?'T2 · public escalator':'T1 · boarding escalator';g.add(rail);
 const a= p.axis==='x'?{x:p.edge,z:p.center}:{x:p.center,z:p.edge};
 rail.position.set(a.x,0,a.z);
 rail.rotation.y=p.axis==='x'?p.dir*Math.PI/2:p.dir>0?0:Math.PI;
 const asc=escalatorRiseSign(p),{run,rise}=publicEscalatorRide,ks=[];
 const c=(...args)=>box(rail,...args);
 c(0x54737a,0,.012,-.35,1.45,.065,.71);
 for(const x of [-.79,.79]){
  const m=c(0x8ea6ae,x,.57+asc*rise*.48,run*.5,.095,.13,Math.hypot(run,rise));
  m.rotation.x=-asc*Math.atan2(rise,run);
  for(const z of [0,run*.43,run*.86])c(0x668085,x,.27+asc*rise*z/run,z,.092,.58,.092);
 }
 for(let i=0;i<13;i++){
  const step=c(0x4c636a,0,.03,0,1.34,.11,run/13-.024);
  const light=c(0xc5b778,0,.092,0,1.27,.02,.028,true);ks.push([step,light]);
 }
 sign(rail,(p.pair?.startsWith('t2-public')?'手扶梯':'登機手扶梯')+' · '+p.toFloor,0,2.67,-.36,2.54,'#285769').rotation.y=Math.PI;
 function animate(time){
  for(let i=0;i<ks.length;i++){
   const z=((i/ks.length+(time*.23)%1)%1)*run,[step,light]=ks[i];
   step.position.z=z;step.position.y=.03+asc*rise*z/run;
   light.position.z=z-.12;light.position.y=step.position.y+.066;
  }
 }
 animate(0);return animate;
}
