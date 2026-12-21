import {canUseIslandHome,districtDestinations,isIslandHome} from './island-home.js';
import {liveAirportRegistry} from './airports/registry.js';
import {expeditionResume,isExpeditionZone} from './airports/sea-expedition.js';
import {khhBaggage} from './airports/kaohsiung-baggage.js';
import {khhTidelightRealm} from './airports/khh-tidelight-realm.js';
import {readTpeJourney,tpeArrivalLounge,tpeBaggageHall} from './airports/taoyuan-journey.js';
const restricted=new Set(['forest','khh-arrival-corridor',khhBaggage,khhTidelightRealm,tpeArrivalLounge,tpeBaggageHall]);
export function districtMapOptions(state,from,{guest=false}={}){
 if(!canUseIslandHome(state)||guest||restricted.has(from)||isExpeditionZone(from)||expeditionResume(state.expedition))return [];
 const local=from==='starter-island'?(isIslandHome(state)?'starter-island':null):liveAirportRegistry.owner(from)?.airport?.id;
 if(!local)return [];
 if(local==='khh'&&from==='khh-arrival'&&state.expedition?.stage==='hall')return [];
 if(local==='tpe'&&(state.tpeT1Departure==='claimed'||readTpeJourney(state.tpeJourney)==='claimed')&&from==='tpe-meet-1f')return [];
 return districtDestinations.filter(d=>d.area!==local);
}
export function mapDistrictTrip(state,from,to,context){
 if(!districtMapOptions(state,from,context).some(d=>d.id===to))return false;
 if(to==='starter-island')state.islandHome=true;else delete state.islandHome;
 return true;
}
