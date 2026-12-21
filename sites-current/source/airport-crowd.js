import {createAirportCrowd as renderCrowd} from './engine/crowd-model.js';
import {crowdFor,crowdFloor} from './airports/taoyuan-crowd.js';
export {crowdFor,crowdFloor};
export {crowdPose,walk,wait,clerk} from './engine/crowd-model.js';
export function createAirportCrowd({T,id,g,room,reduced,cFigurine}){
 return renderCrowd({T,id,g,reduced,cFigurine,khh:!!room&&id.startsWith('khh-'),list:room?.crowd??crowdFor(id),
  floorHeight:z=>room?0:crowdFloor(id,z),renderRange:room?.crowdRange??(id==='north'?79:Infinity)});
}
