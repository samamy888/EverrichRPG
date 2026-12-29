// Game-local north/up is negative Z. Rotate the former horizontal room by
// +90 degrees about Y, keeping all fixtures and walks in the same frame.
export const checkpointNorth=(x,z)=>({x:z,z:-x});
export const tpeCheckpointBounds=Object.freeze({minX:-7,maxX:7,minZ:-11,maxZ:11});
export const tpeCheckpointDoors=Object.freeze({center:.25,entry:tpeCheckpointBounds.maxZ-.16,exit:tpeCheckpointBounds.minZ+.16});
export const tpeCheckpointBlocks=Object.freeze([{minX:-7,maxX:-3.4,minZ:-11,maxZ:11}]);
// Stock W/S keeps the hall-to-checkpoint world axis, independent of the diagonal camera.
export const t2NorthboundWalk=zone=>zone==='t2hall'||zone==='tpe-departure-checkpoint';
