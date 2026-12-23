// Use precisely the same polygon aircraft, airport scenery, answer gates and
// renderer as the current game. A single static frame avoids lobby animation.
import {drawRunway3D} from './runway-scene.mjs?v=211';
import {freshRunway} from './runway-motion.mjs?v=211';

export function drawLobbyCover(canvas){
 const ctx=canvas?.getContext('2d');
 if(!ctx)return false;
 const motion={...freshRunway(),x:0,depth:.87,gate:.49};
 drawRunway3D(ctx,canvas.width,canvas.height,{
  motion,phase:'question',flight:{questions:[{options:['A','B','C']}],index:0},selected:-1,roadOffset:13,bank:0,
 });
 return true;
}
if(typeof document!=='undefined')drawLobbyCover(document.getElementById('runwayCover'));
