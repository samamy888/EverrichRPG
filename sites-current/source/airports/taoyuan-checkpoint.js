import {tpePoints,tpeCheckpoint} from './taoyuan-journey.js';
import {dressTpeCheckpoint} from './taoyuan-checkpoint-art.js';
import {checkpointNorth,tpeCheckpointBounds,tpeCheckpointBlocks,tpeCheckpointDoors} from './taoyuan-checkpoint-layout.js';
import {walk,wait,clerk} from '../engine/crowd-model.js';

// Fictional game scene, not the actual checkpoint layout or procedures.
export {tpeCheckpointBounds};
const nwalk=(x,z,toX,toZ,bag)=>{const a=checkpointNorth(x,z),b=checkpointNorth(toX,toZ);return walk(a.x,a.z,b.x,b.z,bag);};
const nwait=(x,z,yaw,bag)=>{const a=checkpointNorth(x,z);return wait(a.x,a.z,yaw+Math.PI/2,bag);};
export const tpeCheckpointRoom=Object.freeze({
 template:'terminal',title:'二航出境安檢大廳',tag:'T2 / DEPARTURE CONTROL',
 subtitle:'遊戲安檢 → 證照查驗 → 中庭',bounds:tpeCheckpointBounds,
 spawn:Object.freeze({x:tpeCheckpointDoors.center,z:8.3,yaw:Math.PI}),alignDoor:true,
 points:[],
 blocks:tpeCheckpointBlocks,
 style:Object.freeze({floor:0xd3dddf,sky:0xaec4cf,roof:false,rearWall:false,clearHeight:5.0}),
 crowd:Object.freeze([
  {...clerk(tpePoints.screen.npcFoot.x,tpePoints.screen.npcFoot.z,'security',Math.PI/2),name:'周品妍'},
  {...clerk(tpePoints.passport.npcFoot.x,tpePoints.passport.npcFoot.z,'passport',Math.PI/2),name:'吳怡安'},
  nwait(-5.47,-2.69,.53,1),nwait(4.91,-2.60,.38),
  nwalk(-8.8,2.24,-1.55,2.24,1),nwalk(8.21,3.04,-7.75,3.04,2)
 ]),
 decorate:dressTpeCheckpoint
});
export {tpeCheckpoint};
export const tpeCheckpointPoints=Object.freeze([tpePoints.screen,tpePoints.passport]);
