import {dressKhhCalmFloor} from './kaohsiung-calm-floor.js';
import {airsideU} from './kaohsiung-u.js';
// Original gameplay schematic, not an operational airport layout.
export const departureHub='khh-departure';
export const departureBounds=Object.freeze({minX:-11.4,maxX:11.4,minZ:-6.50,maxZ:6.70});
export const departureReturnEdge=6.52,departureExitEdge=-6.32;
export const departureEntryCenters=Object.freeze([-4.85,4.85]);
export const departureStaff=Object.freeze({security:{x:-7.35,z:2.05},passport:{x:7.35,z:-2.05}});
// A wall facing the camera from outside the room renders as a low cutaway.
export function departureWallOnCameraSide({axis,edge,dir},eye){
 return (eye[axis]-edge)*dir>-.08;
}
export const isKhhAirside=id=>id==='khh-east'||id==='khh-lounge'||id===airsideU;
export const resolveKhhDestination=(id,progress=0)=>isKhhAirside(id)&&progress!==2?departureHub:id;
export const isKhhDepartureJourney=id=>id===departureHub||isKhhAirside(id);
export const checkpointBands=Object.freeze([2.05,-2.05]);
export const screeningLanes=Object.freeze([-4.55,0,4.55]);
const passportLanes=screeningLanes;
const lanes=[screeningLanes,passportLanes],half=1.48;
export const checkpointBlocks=Object.freeze(lanes.flatMap((centers,i)=>centers.flatMap(x=>[-1,1].map(side=>Object.freeze({
 minX:x+side*1.66-.155,maxX:x+side*1.66+.155,minZ:checkpointBands[i]-.18,maxZ:checkpointBands[i]+.18
})))));
export const khhDepartureGuidance=progress=>['走任一條 ① 模擬安檢通道','安檢完成，繼續走過 ② 模擬證照查驗','已通關，往前走到中央橫廊，再往兩翼分流'][progress]??'走任一條 ① 模擬安檢通道';
export function advanceKhhDeparture(progress,from,to){
 const z=checkpointBands[progress];
 if(z===undefined||!(from.z>=z&&to.z<z))return progress;
 const t=(from.z-z)/(from.z-to.z),x=from.x+(to.x-from.x)*t;
 return lanes[progress].some(center=>Math.abs(x-center)<=half)?progress+1:progress;
}

export function dressKhhDeparture(ctx){
 const {g,box,sign,T}=ctx;
 const c=(...a)=>box(g,...a);
 dressKhhCalmFloor(ctx);
 const wall=(axis,edge,dir,x,z,w,d)=>{
  c(0x8b9b9e,x,.21,z,w,.42,d);
  const upper=new T.Group();upper.name='KHH departure · cutaway wall';upper.userData.departureCut={axis,edge,dir};g.add(upper);
  box(upper,0xc1cecc,x,1.62,z,w,2.40,d*.99);
  box(upper,0x819aa1,x,2.86,z,w,.10,d);
 };
 const depth=departureBounds.maxZ-departureBounds.minZ;
 const midZ=(departureBounds.maxZ+departureBounds.minZ)/2;
 for(const side of [-1,1]){
  const sideX=side*(departureBounds.maxX-.12);
  wall('x',sideX,side,sideX,midZ,.24,depth);
  // Low furniture outside the checkpoint lanes, leaving a clear waiting area.
  for(const z of [4.1,-4.25])for(const j of [-1,0,1]){
   c(0x628c91,side*9.55,.39,z+j*.54,.48,.16,.49);
   c(0x63858b,side*9.8,.56,z+j*.54,.12,.31,.49);
  }
 }
 for(const [i,z] of checkpointBands.entries()){
  const tint=i?0x476d8f:0x397f78,light=i?0xd3eaff:0xdbfaea;
  for(const [j,center] of lanes[i].entries()){
   c(i?0x819b9c:0x7d9a90,center,.013,z,2.40,.012,.062).name='KHH checkpoint · threshold inlay';
   for(const side of [-1,1]){
    const x=center+side*1.66;
    c(0xeaf0ed,x,1.10,z,.20,2.20,.27);
    c(tint,x,.49,z+.15,.13,.91,.034);
    c(light,x,1.57,z+.156,.081,.71,.04,true);
   }
   c(tint,center,2.25,z,3.51,.34,.34);
   const name=sign(g,i?'② 證照查驗':'① 模擬安檢 '+(j+1),center,2.26,z+.178,2.86,i?'#355779':'#285f5b');name.scale.y=.50;
  }
 }
 for(const side of [-1,1])wall('z',departureExitEdge,-1,side*6.25,departureExitEdge,10.26,.22);

}
