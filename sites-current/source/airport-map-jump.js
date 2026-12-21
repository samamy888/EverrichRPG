import {tpePublicUpperIds} from './airports/taoyuan-public-upper.js';
import {airportSession,liveAirportRegistry} from './airports/registry.js';
import {isExpeditionZone} from './airports/sea-expedition.js';
import {khhBaggage} from './airports/kaohsiung-baggage.js';
import {khhTidelightRealm} from './airports/khh-tidelight-realm.js';
import {t1Arrival,t1Bag,t1Meet,readTpeJourney,tpeArrivalLounge,tpeBaggageHall} from './airports/taoyuan-journey.js';
const tpeAirside=new Set(['atrium','atriumDeck','terminal','gateWalk','dPier','north','garden']);
const upperPublic=id=>tpePublicUpperIds.includes(id);
const physicalOnly=new Set(['forest',khhTidelightRealm,'khh-arrival-corridor',khhBaggage,tpeArrivalLounge,tpeBaggageHall,t1Arrival,t1Bag]);
const physical=id=>physicalOnly.has(id)||isExpeditionZone(id);

// Only map actions use this rule; taxis, walking, elevators, and story
// transitions continue using their own routes and progression events.
export function airportMapJump({from,to,state={},context={}}){
 const source=liveAirportRegistry.owner(from)?.airport,target=liveAirportRegistry.owner(to)?.airport;
 if(!target||target.status!=='playable')return {allowed:false,notice:'這個區域尚未開放'};
 if(!source||source.id!==target.id)return {allowed:false,notice:'跨據點請使用台灣機場地圖'};
 if(source.id==='tpe'&&((upperPublic(to)&&tpeAirside.has(from))||(upperPublic(from)&&tpeAirside.has(to))))return {allowed:false,notice:'請先回到 3F 公共報到大廳，再前往另一側'};
 if(from===to)return {allowed:false,notice:'你已經在這裡'};
 const tpeJourney=readTpeJourney(state.tpeJourney);
 if(from===t1Meet&&state.tpeT1Departure==='claimed')return {allowed:false,notice:'請先到一航接機大廳服務台回報'};
 if(physical(to)||(physical(from)&&!(from===tpeBaggageHall&&tpeJourney==='claimed')))
  return {allowed:false,notice:'這段航程或單向區域請照原動線走'};
 // KHH triggers arrival quest steps on the staircase / baggage doorway.
 if(source.id==='khh'&&state.expedition?.stage==='hall'&&from==='khh-arrival')
  return {allowed:false,notice:'先到迎客大廳服務台回報這趟航程'};
 const decision=airportSession.route({from,to,state,context,via:'map'});
 if(!decision.allowed)return {allowed:false,notice:decision.notice??'先完成出境通關'};
 return decision;
}
