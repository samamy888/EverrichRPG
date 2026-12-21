import {dressT1DepartureControl} from './taoyuan-t1-control-art.js';
import {walk,wait,clerk} from '../engine/crowd-model.js';
export const t1ControlBounds=Object.freeze({minX:-10.5,maxX:10.5,minZ:-6.4,maxZ:6.8});
export const t1ControlRoom=Object.freeze({
 template:'terminal',title:'一航出境安檢大廳',tag:'T1 / DEPARTURE CONTROL',
 subtitle:'遊戲安檢 → 證照查驗 → A／B 候機區',
 bounds:t1ControlBounds,spawn:{x:-8.25,z:.25,yaw:Math.PI/2},points:[],
 blocks:[{minX:-10.5,maxX:10.5,minZ:-6.4,maxZ:-2.85}],
 style:{floor:0xdfded7,sky:0xc0cdd1,roof:false,rearWall:false,clearHeight:4.8},
 crowd:[
  {...clerk(-4.3,-1.63,'security'),name:'陳以琳'},
  {...clerk(2.5,-1.63,'passport'),name:'許昀晴'},
  wait(-5.4,-2.28,.35,1),wait(4.67,-2.20,.45),
  walk(-7.4,2.40,8.9,2.40,1),walk(8.40,3.35,-7.80,3.35,2)
 ],
 decorate:dressT1DepartureControl
});
