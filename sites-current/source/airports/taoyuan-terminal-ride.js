import {tpeMrtStops,tpeA12,tpeA13,tpeMrtOrigin,tpeMrtLanding} from './taoyuan-transport.js';
export const isTpeBoardingPoint=point=>point?.id==='train'||point?.id===tpeTransferFixture;
export const tpeTransferFixture='tpe-terminal-transfer';
export const tpeTransferSources=Object.freeze(tpeMrtStops.flatMap(s=>[s.hall,s.target]));
export const tpeTransferPointLabels=Object.freeze({t1hall:'搭機捷往 A13 二航',t2hall:'搭機捷往 A12 一航'});
// Game-side entry points are kept in the public halls and clear of queues.
const point=(id,x,z,h,radius)=>Object.freeze({id,x,z,h,radius});
export const tpeTerminalTransferPoints=Object.freeze({
 t1hall:Object.freeze([point(tpeTransferFixture,1.40,7.52,tpeTransferPointLabels.t1hall,2.20),
  point(tpeTransferFixture,-14.65,-6.10,tpeTransferPointLabels.t1hall,2.05)]),
 t2hall:Object.freeze([point(tpeTransferFixture,1.40,3.94,tpeTransferPointLabels.t2hall,2.25),
  point(tpeTransferFixture,-14.65,1.36,tpeTransferPointLabels.t2hall,2.05)]),
 [tpeA12]:Object.freeze([-4.78,0,4.78].map(x=>point('train',x,-1.06,'搭機捷往 A13',2.30))),
 [tpeA13]:Object.freeze([-4.78,0,4.78].map(x=>point('train',x,-1.06,'搭機捷往 A12',2.30)))
});

export function nearbyTpeBoarding(points,position,blocked=()=>false){
 let closest=null,limit=Infinity;
 for(const point of points){
  if(!isTpeBoardingPoint(point))continue;
  const dx=point.x-position.x,dz=point.z-position.z,d=Math.hypot(dx,dz);
  if(d>=point.radius||d>=limit)continue;
  const n=Math.max(1,Math.ceil(d/.16));
  let clear=true;
  for(let i=1;i<=n;i++){
   if(blocked(position.x+dx*i/n,position.z+dz*i/n)){clear=false;break;}
  }
  if(clear){closest=point;limit=d;}
 }
 return closest;
}
export const tpeBoardingAnchor=point=>isTpeBoardingPoint(point)?point:null;
export function tpeBoardingOptions(zone){
 const origin=tpeMrtOrigin(zone);
 return origin?tpeMrtStops.filter(s=>s!==origin):[];
}
export function tpeTransferRide(from,destination,reduced=false){
 const origin=tpeMrtOrigin(from),stop=tpeBoardingOptions(from).find(s=>s.target===destination);
 if(!stop)return null;
 return {edge:{source:from,to:destination,kind:'mrt'},landing:{...tpeMrtLanding},elapsed:0,
  swap:reduced?.28:1.11,finish:reduced?.51:1.55,swapped:false,
  label:origin.station+' → '+stop.station,arrival:'抵達 '+stop.station+' '+stop.name+'月台'};
}
