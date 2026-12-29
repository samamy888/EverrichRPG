// Game-local north/up is negative Z. Rotate the former horizontal room by
// +90 degrees about Y, keeping all fixtures and walks in the same frame.
export const checkpointNorth=(x,z)=>({x:z,z:-x});
import {tpeHallLayout,tpeHallSecurityDoors} from '../tpe-hall-layout.js';
export const tpeCheckpointBounds=Object.freeze({minX:tpeHallLayout.bounds.minX,maxX:tpeHallLayout.bounds.maxX,minZ:-11,maxZ:11});
export const tpeCheckpointDoors=Object.freeze({center:.25,entry:tpeCheckpointBounds.maxZ-.16,exit:tpeCheckpointBounds.minZ+.16});
export const tpeCheckpointEntries=Object.freeze(tpeHallSecurityDoors.map(d=>Object.freeze({
 x:d.x,z:tpeCheckpointDoors.entry,width:d.width,openingHalfWidth:d.openingHalfWidth,pair:d.pair
})));
export const tpeCheckpointRows=Object.freeze([1.95,-5.2].map((z,i)=>Object.freeze({
 z,stage:i?'passport':'screen',centers:Object.freeze([-8.5,.25,8.5])
})));
export const tpeCheckpointPosts=Object.freeze(tpeCheckpointRows.flatMap(row=>row.centers.flatMap(x=>[-1,1].map(side=>Object.freeze({x:x+side*1.66,z:row.z,w:.31,d:.36})))));
export const tpeCheckpointSeats=Object.freeze([-1,1].flatMap(side=>[6.8,-7.4].flatMap(z=>[-1,0,1].map(j=>Object.freeze({
 x:side*15.2,z:z+j*.62,w:.72,d:.56,yaw:-side*Math.PI/2
})))));
export const tpeCheckpointBlocks=Object.freeze([...tpeCheckpointPosts,...tpeCheckpointSeats].map(({x,z,w,d})=>Object.freeze({
 minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2
})));
// Stock W/S keeps the hall-to-checkpoint world axis, independent of the diagonal camera.
export const t2NorthboundWalk=zone=>zone==='t2hall'||zone==='tpe-departure-checkpoint';
