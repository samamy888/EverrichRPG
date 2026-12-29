import {markSeat} from '../engine/seat-interaction.js';
import {tpeCheckpointBounds as b,tpeCheckpointDoors,tpeCheckpointEntries,tpeCheckpointRows,tpeCheckpointPosts,tpeCheckpointSeats} from './taoyuan-checkpoint-layout.js';
import {departureWallOnCameraSide} from './kaohsiung-departure.js';

// Original, stylized RPG layout: two doors, a large open hall and two rows
// of decorative mission arches. This does not model actual airport operations.
export function dressTpeCheckpoint({T,g,box,sign}){
 const room=new T.Group();room.name='T2 · northbound game checkpoint';g.add(room);
 const c=(...args)=>box(room,...args);
 const depth=b.maxZ-b.minZ, width=b.maxX-b.minX;
 c(0xaeb9b7,0,.002,0,width,.010,depth);
 for(let x=b.minX+1;x<b.maxX;x+=2)c(0xc3d0cd,x,.013,0,.027,.009,depth-.12);
 for(let z=b.minZ+1;z<b.maxZ;z+=2)c(0xc3d0cd,0,.014,z,width-.12,.009,.027);
 const walls=[];
 function wall(axis,edge,dir,x,z,w,d){
  c(0x8b9b9e,x,.21,z,w,.42,d);
  const upper=new T.Group();upper.name='T2 checkpoint · cutaway wall';room.add(upper);
  box(upper,0xc1cecc,x,1.63,z,w,2.4,d*.99);
  box(upper,0x819aa1,x,2.86,z,w,.10,d);
  walls.push({upper,axis,edge,dir});
 }
 for(const side of [-1,1]){
  const x=side*(b.maxX-.12);wall('x',x,side,x,0,.24,depth);
 }
 function endWall(z,dir,openings){
  let start=b.minX;
  for(const {x,openingHalfWidth:half} of openings){
   const end=x-half;
   wall('z',z,dir,(start+end)/2,z,end-start,.22);
   start=x+half;
  }
  wall('z',z,dir,(start+b.maxX)/2,z,b.maxX-start,.22);
 }
 endWall(b.maxZ-.02,1,tpeCheckpointEntries);
 endWall(b.minZ+.02,-1,[{x:tpeCheckpointDoors.center,openingHalfWidth:2.15}]);
 // Like the KHH game set: each row has open, contrasting archways and
 // spacious waiting areas; all solid posts and seats come from the room data.
 for(const [i,row] of tpeCheckpointRows.entries()){
  const tint=i?0x476d8f:0x397f78,light=i?0xd3eaff:0xdbfaea;
  for(const [j,x] of row.centers.entries()){
   c(i?0x819b9c:0x7d9a90,x,.025,row.z,2.4,.012,.062).name='T2 checkpoint · threshold inlay';
   c(tint,x,2.25,row.z,3.51,.34,.36);
   const plate=sign(room,i?'② 遊戲查驗':'① 遊戲安檢',x,2.25,row.z+.20,2.9,i?'#355779':'#285f5b');plate.scale.y=.5;
  }
  for(const post of tpeCheckpointPosts.filter(p=>p.z===row.z)){
   c(0xeaf0ed,post.x,1.10,post.z,post.w,2.2,post.d).name='T2 checkpoint · lane post';
   c(tint,post.x,.49,post.z+post.d/2+.009,.13,.85,.018);
   c(light,post.x,1.57,post.z+post.d/2+.011,.08,.53,.022,true);
  }
 }
 for(const seat of tpeCheckpointSeats){
  markSeat(c(0x628c91,seat.x,.39,seat.z,seat.w,.16,seat.d),seat.yaw);
  c(0x63858b,seat.x+Math.sign(seat.x)*.29,.56,seat.z,.12,.31,seat.d);
 }
 return {view(_player,eye,_dt,_reduced,camera){
  for(const {upper,...side} of walls)upper.visible=!!camera?.isPerspectiveCamera||!departureWallOnCameraSide(side,eye);
 }};
}
