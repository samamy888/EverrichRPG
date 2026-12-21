import {tpePoints,tpeCheckpoint} from './taoyuan-journey.js';
import {dressTpeCheckpoint} from './taoyuan-checkpoint-art.js';
import {walk,wait,clerk} from '../engine/crowd-model.js';

// Fictional game scene, not the actual checkpoint layout or procedures.
export const tpeCheckpointBounds=Object.freeze({minX:-11,maxX:11,minZ:-7,maxZ:7});
export const tpeCheckpointRoom=Object.freeze({
 template:'terminal',title:'二航出境安檢大廳',tag:'T2 / DEPARTURE CONTROL',
 subtitle:'遊戲安檢 → 證照查驗 → 中庭',bounds:tpeCheckpointBounds,
 spawn:Object.freeze({x:-8.3,z:.25,yaw:Math.PI/2}),
 points:[],
 blocks:Object.freeze([{minX:-11,maxX:11,minZ:-7,maxZ:-3.4}]),
 style:Object.freeze({floor:0xd3dddf,sky:0xaec4cf,roof:false,rearWall:false,clearHeight:5.0}),
 crowd:Object.freeze([
  {...clerk(-3.9,-1.43,'security'),name:'周品妍'},
  {...clerk(3.8,-1.43,'passport'),name:'吳怡安'},
  wait(-5.47,-2.69,.53,1),wait(4.91,-2.60,.38),
  walk(-8.8,2.24,-1.55,2.24,1),walk(8.21,3.04,-7.75,3.04,2)
 ]),
 decorate:dressTpeCheckpoint
});
export {tpeCheckpoint};
export const tpeCheckpointPoints=Object.freeze([tpePoints.screen,tpePoints.passport]);
