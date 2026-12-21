import {createOrderedProgress} from '../engine/ordered-progress.js';
import {khhGatePoint,gateToWing} from './kaohsiung-gates.js';
import {checkinX as cx,checkinZ as cz} from './kaohsiung-checkin-size.js';
import {tagTravelerName} from './traveler-dialogue.js';
import {advanceKhhDeparture,departureStaff} from './kaohsiung-departure.js';
// One fictional journey, with optional errands. Real-world documents,
// schedules and payments are deliberately outside this game.
export const flight=Object.freeze({number:'ER021',gate:'23',route:'高雄 → 海風島',seat:'12A'});
export const tagReward=20;
export const blankJourney=()=>({flight:'new',errand:'new'});
const flightSteps=createOrderedProgress(['new','checked-in','screened','cleared','boarded'],{checkin:['new','checked-in'],screen:['checked-in','screened'],passport:['screened','cleared'],board:['cleared','boarded']});
const errandSteps=createOrderedProgress(['new','carrying','delivered'],{'accept-tag':['new','carrying'],'return-tag':['carrying','delivered']});
export const readJourney=value=>({
 flight:flightSteps.read(value?.flight),
 errand:errandSteps.read(value?.errand),
});
export function journeyEvent(value,event){
 const old=readJourney(value),flight=flightSteps.advance(old.flight,event),errand=errandSteps.advance(old.errand,event);
 const reward=errand==='delivered'&&old.errand!=='delivered'?tagReward:0;
 return {journey:{flight,errand},reward,changed:flight!==old.flight||errand!==old.errand};
}
// Restore completed steps from the save after travel or reload. A used pass
// remains a record; a return trip must walk the simulated lanes again.
export const savedDepartureProgress=value=>({new:0,'checked-in':0,screened:1,cleared:2,boarded:0})[readJourney(value).flight];
export function advanceJourneyDeparture(value,progress,from,to){
 const {flight}=readJourney(value);
 const step=advanceKhhDeparture(progress,from,to);
 if(step===progress)return {progress,event:null,needsCheckin:false};
 if(flight==='new')return {progress,event:null,needsCheckin:true};
 return {progress:step,event:step===1?'screen':'passport',needsCheckin:false};
}
export const progressText=value=>({
 new:'先到 3F 報到大廳 A 櫃領登機證，再去出境通關',
 'checked-in':'走左或右入口，通過出境大廳的 ① 模擬安檢',
 screened:'安檢完成，繼續走過 ② 模擬證照查驗',
 cleared:'通關完成，進東翼後沿主走道，找靠窗的 23 號門',
 boarded:'已在 23 號門登機；海風島航程另有進度',
})[readJourney(value).flight];
export const passStatus=value=>({
 new:'尚未領取', 'checked-in':'待安檢', screened:'待證照查驗',cleared:'可登機',boarded:'已登機',
})[readJourney(value).flight];

export const journeyPoints=Object.freeze({
 info:Object.freeze({x:0,z:cz(-1.99)+1.38,id:'khh-help',npcFoot:Object.freeze({x:cx(-.02),z:cz(-2.16)}),h:'出境服務台 · 問路或接委託',radius:.84}),
 checkin:Object.freeze({x:cx(-7.18)+1.18,z:cz(-2.52)+2.15,id:'khh-checkin-desk',npcFoot:Object.freeze({x:cx(-6.03),z:cz(-1.27)}),h:'A 櫃 · 遊戲報到',radius:.78}),
 guard:Object.freeze({x:departureStaff.security.x,z:departureStaff.security.z+.82,id:'khh-checkpoint-info',npcFoot:departureStaff.security,h:'向安檢人員詢問',radius:.70}),
 passport:Object.freeze({x:departureStaff.passport.x,z:departureStaff.passport.z+.82,id:'khh-checkpoint-info',npcFoot:departureStaff.passport,h:'向證照查驗人員詢問',radius:.70,passport:true}),
 traveler:Object.freeze(gateToWing('khh-east',{x:-.36,z:3.72,id:'khh-npc-traveler',h:'找'+tagTravelerName+'聊天',radius:.67},23)),
 gate:Object.freeze(gateToWing('khh-east',khhGatePoint(23))),
});
