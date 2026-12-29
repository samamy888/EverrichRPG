import {checkpointNorth} from './taoyuan-checkpoint-layout.js';
import {tpeHallSecurityDoor} from '../tpe-hall-layout.js';
import {createOrderedProgress} from '../engine/ordered-progress.js';
// Fictional passenger loop; no real checkpoint or staff procedure is modeled.
export const tpeStates=['new','pass','screened','cleared','boarded','arrived','admitted','claimed','complete'];
const next=Object.freeze({checkin:['new','pass'],screen:['pass','screened'],passport:['screened','cleared'],board:['cleared','boarded'],return:['boarded','arrived'],admit:['arrived','admitted'],bag:['admitted','claimed'],meet:['claimed','complete']});
const tpeProgress=createOrderedProgress(tpeStates,next);
export const readTpeJourney=tpeProgress.read;
const rank=tpeProgress.rank;
export const advanceTpeJourney=tpeProgress.advance;
export const tpePassHeld=value=>rank(value)>0;
export const tpeCheckpoint='tpe-departure-checkpoint';
export const tpeArrivalLounge='tpe-arrival-2f',tpeBaggageHall='tpe-baggage-1f',tpeMeetingHall='tpe-meet-1f';
export const t1Arrival='tpe-t1-arrival',t1Bag='tpe-t1-baggage',t1Meet='tpe-t1-meet';
// The original save format stored T1 returns under T2 room IDs.
export const t1Rooms=Object.freeze({[tpeArrivalLounge]:t1Arrival,[tpeBaggageHall]:t1Bag,[tpeMeetingHall]:t1Meet});
const templates=new Map(Object.entries(t1Rooms).map(([template,id])=>[id,template]));
export const t1Template=id=>templates.get(id);
export const tpeArrivalZone=id=>[tpeArrivalLounge,tpeBaggageHall,tpeMeetingHall].includes(id);
const tpeDepartureAirside=new Set(['atrium','atriumDeck','terminal','gateWalk','dPier','north','garden','forest']);
export function tpeDestination(id,mode,value){
 if(id===tpeCheckpoint&&mode==='formal'&&rank(value)<1)return 't2hall';
 if(id===tpeArrivalLounge&&rank(value)<5)return tpeMeetingHall;
 if(id===tpeBaggageHall&&rank(value)<6)return rank(value)===5?tpeArrivalLounge:tpeMeetingHall;
 if(mode==='formal'&&tpeDepartureAirside.has(id)&&rank(value)<3)return 't2hall';
 return id;
}
export function tpeJourneyHint(value){
 return ({
  new:'到二航報到櫃台拿登機證',pass:'拿著登機證，從報到大廳上方左右任一出境安檢大門進入',screened:'往前走到證照查驗區',cleared:'從中央免稅中庭往右側 C 區遊戲登機門',boarded:'在 C 區遊戲登機門選擇返抵桃園',arrived:'沿 2F 入境走廊去證照查驗',admitted:'下到 1F 行李轉盤領行李',claimed:'帶行李走到公共接機大廳回報',complete:'這趟旅程完成了，可以繼續逛航廈'
 })[readTpeJourney(value)];
}
const point=(id,x,z,h,npcFoot=true,name)=>Object.freeze({id,x,z,h,radius:1.5,npcFoot,...(name?{name}:{})});
export const tpePoints=Object.freeze({
 checkin:point('tpe-game-checkin',-4,-5.90,'遊戲報到櫃台',Object.freeze({x:-4,z:-7.97})),
 screen:point('tpe-game-screen',.25,3.9,'遊戲安檢',Object.freeze(checkpointNorth(-3.9,-1.43)),'周品妍'),
 passport:point('tpe-game-passport',.25,-3.8,'遊戲證照查驗',Object.freeze(checkpointNorth(3.8,-1.43)),'吳怡安'),
 gate:point('tpe-game-board',9.34,-1.83,'C 區遊戲登機門',true,'許郁婷'),
 admit:point('tpe-game-admit',1.53,-7.15,'入境證照查驗'),
 bag:point('tpe-game-bag',-3.82,.53,'領取遊戲行李',false),
 meet:point('tpe-game-meet',-7.15,-1.43,'接機大廳服務台'),
});
export function tpeJourneyMarker(id,value){
 const current=readTpeJourney(value);
 const route={new:['t2hall',tpePoints.checkin,'offer'],pass:[tpeCheckpoint,tpePoints.screen,'route'],screened:[tpeCheckpoint,tpePoints.passport,'route'],cleared:['gateWalk',tpePoints.gate,'route'],boarded:['gateWalk',tpePoints.gate,'route'],arrived:[tpeArrivalLounge,tpePoints.admit,'route'],admitted:[tpeBaggageHall,tpePoints.bag,'route'],claimed:[tpeMeetingHall,tpePoints.meet,'turnin']}[current];
 if(id==='t2hall'&&['pass','screened'].includes(current))return {x:tpeHallSecurityDoor.x,z:tpeHallSecurityDoor.z+.90,kind:'route'};
 return route?.[0]===id?{...route[1],kind:route[2]}:null;
}
