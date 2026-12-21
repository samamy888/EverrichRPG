import {airportSession} from './airports/registry.js';
import {starterDeparturePoint,starterIslandId,starterTaskGuide} from './starter-island.js';
import {starterPracticeStatus} from './starter-practice.js';

export const questSymbol=kind=>({offer:'!',turnin:'?',route:'◆'})[kind]??'';
const mark=(point,kind)=>({...point,kind});
export function questMarkersFor(zone,state){
 const out=[];
 if(zone===starterIslandId&&state.profilePhase==='training'){
  const step=starterPracticeStatus(state.starterPractice).id;
  if(step==='accept')out.push(mark(starterTaskGuide,'offer'));
  else if(step==='turnin')out.push(mark(starterDeparturePoint,'turnin'));
  else if(!step)out.push(mark(starterDeparturePoint,'route'));
  return out;
 }
 return airportSession.markers(zone,state);
}
