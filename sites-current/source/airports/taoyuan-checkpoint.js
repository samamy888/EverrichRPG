import {tpePoints,tpeCheckpoint} from './taoyuan-journey.js';
import {dressTpeCheckpoint} from './taoyuan-checkpoint-art.js';
import {tpeCheckpointBounds,tpeCheckpointBlocks,tpeCheckpointDoors} from './taoyuan-checkpoint-layout.js';
import {walk,wait,clerk} from '../engine/crowd-model.js';

// Fictional game scene, not the actual checkpoint layout or procedures.
export {tpeCheckpointBounds};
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
  wait(-12.15,5.5,.53,1),wait(12.15,-3,.38),
  walk(-8.5,7,-8.5,3.2,1),walk(8.5,-2.4,8.5,-8.7,2)
 ]),
 decorate:dressTpeCheckpoint
});
export {tpeCheckpoint};
export const tpeCheckpointPoints=Object.freeze([tpePoints.screen,tpePoints.passport]);
