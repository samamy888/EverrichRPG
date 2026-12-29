import {isWingTransfer} from './taoyuan-long-wings.js';
import {canonicalTpeZone} from './taoyuan-central-layout.js';
import {tpeHallSecurityDoors} from '../tpe-hall-layout.js';
import {tpeMrtPlatform,tpeMrtOrigin,tpeLegacyMrtZone} from './taoyuan-transport.js';
import {tpeBoardingOptions} from './taoyuan-terminal-ride.js';
import {t2PublicB2} from './taoyuan-public-upper.js';
import {t1PublicB2} from './taoyuan-t1-public-levels.js';
import {t1Curb} from './taoyuan-t1-curb.js';
import {t1Hall} from './taoyuan-t1-hall.js';
import {t1Control,t1Checkins,t1DepartPoints,t1DepartureDestination,t1DepartureInteraction,t1DepartureMarker,t1DepartHint,readT1Departure,advanceT1Departure,t1ArrivalPending} from './tpe-t1-journey.js';
import {tpeCheckpointPoints,tpeCheckpoint} from './taoyuan-checkpoint.js';
import {mainQuestAnchor} from '../onboarding.js';
import {t1Arrival,t1Bag,t1Meet,t1Rooms,t1Template,advanceTpeJourney,readTpeJourney,tpeArrivalLounge,tpeArrivalZone,tpeBaggageHall,tpeMeetingHall,tpeJourneyHint,tpeJourneyMarker,tpeDestination,tpePoints} from './taoyuan-journey.js';

const questActions=new Map(Object.entries({
 [tpePoints.checkin.id]:['checkin','領取遊戲登機證'],
 [tpePoints.screen.id]:['screen','完成遊戲安檢'],
 [tpePoints.passport.id]:['passport','完成遊戲查驗'],
 [tpePoints.admit.id]:['admit','完成遊戲入境查驗'],
 [tpePoints.bag.id]:['bag','領取遊戲行李'],
 [tpePoints.meet.id]:['meet','回報本趟航程'],
}));
const arrivalZones=Object.freeze({admit:tpeArrivalLounge,bag:tpeBaggageHall,meet:tpeMeetingHall});
const arrivalIsT1=state=>t1ArrivalPending(state.tpeT1Departure);
const t1ArrivalDestination=(zone,mode,state)=>t1Rooms[tpeDestination(t1Template(zone),mode,state.tpeT1Departure)];
const arrivalStage=state=>arrivalIsT1(state)?state.tpeT1Departure:state.tpeJourney;
function interaction(zone,point,state){
 const task=t1DepartureInteraction(zone,point,state);if(task)return task;
 if(tpeCheckpointPoints.some(p=>p.id===point.id)&&zone!==tpeCheckpoint)return null;
 const isT1=!!t1Template(zone);
 const old=readTpeJourney(isT1?state.tpeT1Departure:state.tpeJourney);
 const entry=point.id===tpePoints.gate.id?old==='boarded'?['return','返抵桃園']:['board','模擬登機']:questActions.get(point.id);
 if(!entry)return null;
 const [key,label]=entry;
 if(arrivalZones[key]&&arrivalZones[key]!==(t1Template(zone)??zone))return null;
 const busy=key==='return'&&arrivalIsT1(state);
 const next=busy?old:(isT1?advanceT1Departure:advanceTpeJourney)(old,key);
 const hint=isT1?t1DepartHint:tpeJourneyHint;
 return {
  tag:isT1?'桃園一航出發 · 遊戲返程':'桃園二航 · 遊戲航程',title:point.h,
  body:busy?'請先完成進行中的一航入境航程。':key==='checkin'&&next!==old?'領證後會放進背包，不用填寫真實資料。':hint(old),
  action:next===old?null:{key,label,patch:isT1?{tpeT1Departure:next}:{tpeJourney:next},refresh:key==='board',destination:key==='return'?tpeArrivalLounge:null,notice:hint(next)},
 };
}
export const taoyuanPassenger=Object.freeze({
 interaction,
 normalize:state=>({...(state.lastGameZone==='terminal'?{lastGameZone:'atrium'}:{}),...(state.mapResumeZone==='terminal'?{mapResumeZone:'atrium'}:{}),...(arrivalIsT1(state)&&Object.hasOwn(t1Rooms,state.lastGameZone)?{lastGameZone:t1Rooms[state.lastGameZone]}:{}),...(state.lastGameZone==='transfer'?{lastGameZone:tpeLegacyMrtZone(state.lastGameZone)}:{}),tpeJourney:readTpeJourney(state.tpeJourney),tpeT1Departure:readT1Departure(state.tpeT1Departure)}),
 route({from,to,mode,state,via}){
  if(from===t1Bag&&to===t1Meet&&state.tpeT1Departure==='admitted')return {destination:null,notice:t1DepartHint('admitted')};
  if(from===t1Meet&&to===t1Curb&&state.tpeT1Departure==='claimed')return {destination:null,notice:t1DepartHint('claimed')};
  if(t1Template(to))return t1ArrivalDestination(to,mode,state);
  const platform=tpeMrtPlatform(to);
  if(via==='mrt'){
   if(!tpeBoardingOptions(from).some(s=>s.target===to))return {destination:null,notice:'這裡沒有往該站的列車'};
  }else if(platform&&via!=='url'){
   const origin=tpeMrtOrigin(from);
   if(origin!==platform&&!(from==='plaza'&&platform.hall==='t2hall')&&!(from===t1PublicB2&&platform.station==='A12')&&!(from===t2PublicB2&&platform.station==='A13'))
    return {destination:null,notice:'請到該航廈的機捷入口，或搭機捷前往'};
  }
  // Walking between terminal wings never advances either independent quest.
  // In formal mode keep the avatar at the passage until the destination game
  // route is valid; debug mode remains entirely open for exploration.
  if(via==='walk'&&isWingTransfer(from,to)&&mode==='formal'&&
   (t1DepartureDestination(to,mode,state)!==to||tpeDestination(to,mode,state.tpeJourney)!==to))
   return {destination:null,notice:'請先完成目的航廈的遊戲出境任務，或使用 Debug 模式探索'};
  const t1=t1DepartureDestination(to,mode,state);
  if(t1!==to)return {destination:t1,notice:t1DepartHint(state.tpeT1Departure)};
  if(from===tpeBaggageHall&&to===tpeMeetingHall&&readTpeJourney(state.tpeJourney)==='admitted'){
   return {destination:null,notice:tpeJourneyHint(state.tpeJourney)};
  }
  const destination=tpeDestination(canonicalTpeZone(to),mode,state.tpeJourney);
  return destination===to?to:{destination,notice:tpeJourneyHint(state.tpeJourney)};
 },
 relocate:({zone,gameplayMode,state})=>t1Template(zone)?t1ArrivalDestination(zone,gameplayMode,state):t1DepartureDestination(tpeDestination(zone,gameplayMode,state.tpeJourney),gameplayMode,state),
 resume(state,requested){
  if(requested||(state.startAirport!=='tpe'&&!arrivalIsT1(state)))return null;
  const zone=({arrived:tpeArrivalLounge,admitted:tpeBaggageHall,claimed:tpeMeetingHall})[readTpeJourney(arrivalStage(state))];
  return zone?{zone:arrivalIsT1(state)?t1Rooms[zone]:zone,priority:10}:null;
 },
 points(zone,_state,base){
  if(zone==='t1hall')return [...base,...t1Checkins];
  if(zone==='t1a'||zone==='t1gates')return [...base,zone==='t1a'?t1DepartPoints.gateA:t1DepartPoints.gateB];
  if(zone===t1Control)return [...base,t1DepartPoints.screen,t1DepartPoints.passport];
  if(zone==='t2hall')return [...base,tpePoints.checkin];
  if(zone===tpeCheckpoint)return [...base,...tpeCheckpointPoints];
  if(zone==='gateWalk')return [...base,tpePoints.gate];
  return base;
 },
 markers(zone,state){
  const marks=[],guide=mainQuestAnchor(zone,state.onboardingStage,state.journey?.flight),quest=tpeJourneyMarker(t1Template(zone)??zone,t1Template(zone)?state.tpeT1Departure:state.tpeJourney);
  if(guide)marks.push({...guide,kind:'offer'});
  if(quest&&zone==='t2hall'&&quest.kind==='route'){for(const d of tpeHallSecurityDoors)marks.push({...quest,x:d.x,z:d.z+.90});}
  else if(quest)marks.push(quest);
  const t1=t1DepartureMarker(zone,state.tpeT1Departure);if(zone==='t1hall'&&t1?.kind==='offer'){
   for(const desk of t1Checkins)marks.push({...desk,kind:'offer'});
  }else if(zone==='t1hall'&&t1?.kind==='route'){
   for(const x of t1Hall.boardingX)marks.push({...t1,x});
  }else if(t1)marks.push(t1);
  return marks;
 },
 mapLinks:(zone,base)=>({[t1Arrival]:[t1Bag],[t1Bag]:[t1Meet],[t1Meet]:[t1Curb],[tpeArrivalLounge]:[tpeBaggageHall],[tpeBaggageHall]:[tpeMeetingHall],[tpeMeetingHall]:['plaza'],t2hall:base.map(id=>id==='atrium'?tpeCheckpoint:id),[t1Curb]:['t1hall'],[tpeCheckpoint]:['t2hall','atrium'],plaza:[...base,tpeMeetingHall]})[zone]??base,
 hint:(zone,state)=>(t1Template(zone)||['t1hall',t1Control,'t1a','t1gates'].includes(zone))?t1DepartHint(state.tpeT1Departure,zone):tpeArrivalZone(zone)?tpeJourneyHint(state.tpeJourney):zone==='t2hall'||zone===tpeCheckpoint||zone==='gateWalk'?tpeJourneyHint(state.tpeJourney):null,
});
