import {dressT1DepartureControl} from './taoyuan-t1-control-art.js';
import {t1ControlSpace,t1ControlBounds} from './taoyuan-t1-control-space.js';
import {walk,wait,clerk} from '../engine/crowd-model.js';
export {t1ControlBounds};
const [screen,passport,retail]=t1ControlSpace.fixtures;
export const t1ControlRoom=Object.freeze({
 template:'terminal',title:'一航出境安檢大廳',tag:'T1 / 3F DEPARTURE CONTROL',
 subtitle:'遊戲安檢 → 證照查驗 → 北往 A 區、南往 B 區',
 bounds:t1ControlBounds,spawn:{x:-11.50,z:3.4,yaw:Math.PI/2},points:[retail],bareFloor:true,
 blocks:t1ControlSpace.blocks,
 style:{floor:0xdfded7,sky:0xc0cdd1,roof:false,rearWall:false,clearHeight:4.8},
 crowd:[
  {...clerk(screen.npcFoot.x,screen.npcFoot.z,'security'),name:'陳以琳'},
  {...clerk(passport.npcFoot.x,passport.npcFoot.z,'passport'),name:'許昀晴'},
  {...clerk(retail.npcFoot.x,retail.npcFoot.z,'airport'),name:'呂映晨'},
  ...t1ControlSpace.paths.map(({x,z,toX,toZ},i)=>walk(x,z,toX,toZ,i%2?1:2)),
  wait(2.85,5.1,.45),
 ],
 decorate:dressT1DepartureControl
});
