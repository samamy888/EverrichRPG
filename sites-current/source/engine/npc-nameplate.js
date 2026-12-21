import {npcRingAnchor} from './npc-focus-ring.js';
import {travelerCanTalk} from './npc-interaction.js';

const nameAbove=(anchor,name)=>({...anchor,name,y:anchor.y??(anchor.floorY??0)+1.48});
export function npcNameAnchor(target,{crowd,position,blocked=()=>false,questTraveler,guestButler}={}){
 const anchor=npcRingAnchor(target,questTraveler);
 if(anchor?.name||anchor&&target?.name)return nameAbove(anchor,anchor.name??target.name);
 const staffFoot=target?.npcLabelFoot??anchor;
 if(staffFoot){
  const staff=crowd?.staffNear(staffFoot,{radius:target?.npcLabelRange??.28});
  if(staff)return staff;
 }
 if(!position)return null;
 if(guestButler&&Math.hypot(guestButler.x-position.x,guestButler.z-position.z)<guestButler.radius&&travelerCanTalk(position,guestButler,blocked))return nameAbove(guestButler,guestButler.name);
 // Decorative staff have names too. This does not create a talk target or
 // redirect an interaction away from a counter, door, or task.
 return crowd?.staffNear(position,{radius:1.92,canTalk:staff=>travelerCanTalk(position,staff,blocked)})??null;
}
