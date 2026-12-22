import {canUseIslandHome,districtDestinations,isIslandHome} from './island-home.js';
import {liveAirportRegistry} from './airports/registry.js';
import {isExpeditionZone} from './airports/sea-expedition.js';
import {khhTidelightRealm} from './airports/khh-tidelight-realm.js';

export function districtMapOptions(state,from,{guest=false}={}){
 if(!canUseIslandHome(state)||guest||from==='forest'||from===khhTidelightRealm||isExpeditionZone(from))return [];
 const airport=liveAirportRegistry.owner(from)?.airport;
 const local=from==='starter-island'?(isIslandHome(state)?'starter-island':null):airport?.status==='playable'?airport.id:null;
 if(!local)return [];
 return districtDestinations.filter(d=>d.area!==local);
}
export function mapDistrictTrip(state,from,to,context){
 if(!districtMapOptions(state,from,context).some(d=>d.id===to))return false;
 if(to==='starter-island')state.islandHome=true;else delete state.islandHome;
 return true;
}
