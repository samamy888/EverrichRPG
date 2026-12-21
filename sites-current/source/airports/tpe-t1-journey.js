import {createOrderedProgress} from '../engine/ordered-progress.js';
import {t1Arrival} from './taoyuan-journey.js';
import {t1Hall,t1Banks} from './taoyuan-t1-hall.js';
import {t1Control,t1ControlSpace} from './taoyuan-t1-control-space.js';
export {t1Control};
export const t1DepartStates=Object.freeze(['new','pass','screened','cleared','boarded','arrived','admitted','claimed','complete']);
const ordered=createOrderedProgress(t1DepartStates,{checkin:['new','pass'],screen:['pass','screened'],passport:['screened','cleared'],board:['cleared','boarded'],return:['boarded','arrived'],admit:['arrived','admitted'],bag:['admitted','claimed'],meet:['claimed','complete']});
export const readT1Departure=ordered.read;
export const advanceT1Departure=ordered.advance;
export const t1ArrivalPending=stage=>['arrived','admitted','claimed'].includes(readT1Departure(stage));
export const t1Airside=stage=>ordered.rank(stage)>=ordered.rank('cleared');
const point=(id,x,z,h,npcFoot)=>Object.freeze({id,x,z,h,npcFoot,radius:1.63});
export const t1Checkins=Object.freeze(t1Banks.map(({id,x,checkinZ,label})=>
 point(id,x,checkinZ,'一航 '+label+' 號報到櫃檯',false)));
export const t1DepartPoints=Object.freeze({
 checkin:t1Checkins.find(p=>p.id==='tpe-t1-checkin'),
 screen:t1ControlSpace.fixture('tpe-t1-screen'),
 passport:t1ControlSpace.fixture('tpe-t1-passport'),
 gateA:point('tpe-t1-board-a',11.05,9.22,'A 區遊戲登機門',{x:11.05,z:10.05}),
 gateB:point('tpe-t1-board-b',9.24,2.62,'B 區遊戲登機門',{x:9.24,z:3.48})
});
export const t1DepartHint=(stage,zone)=>({
 new:'在 1F 任一報到櫃檯領登機證',
 pass:zone===t1Control?'在 3F 完成遊戲安檢':'沿金線搭任一登機手扶梯上 3F 出境安檢',
 screened:'往前做證照查驗',
 cleared:({
  [t1Control]:'沿金線往 A（↑）或 B（↓）候機區',
  t1a:'沿藍燈廊道走到 A1–A3 樓梯，下樓後右轉登機',
  t1gates:'沿電動步道旁的走道前往 B 區遊戲登機門'
 })[zone]??'到 A 或 B 區的遊戲登機門',
 boarded:'在遊戲登機門選擇返抵桃園',
 arrived:'沿 2F 入境走廊去證照查驗',
 admitted:'下到 1F 行李轉盤領行李',
 claimed:'帶行李走到公共接機大廳回報',
 complete:'一航出發的航程已完成'
})[readT1Departure(stage)];
export function t1DepartureDestination(to,mode,state){
 const stage=readT1Departure(state.tpeT1Departure);
 if(mode==='formal'&&to===t1Control&&stage==='new')return 't1hall';
 if(mode==='formal'&&['t1a','t1gates'].includes(to)&&!t1Airside(stage))
  return stage==='new'?'t1hall':t1Control;
 return to;
}
export function t1DepartureInteraction(zone,p,state){
 const pointKey=t1Checkins.some(d=>d.id===p.id)?'checkin':Object.keys(t1DepartPoints).find(key=>t1DepartPoints[key].id===p.id);
 if(!pointKey||({checkin:'t1hall',screen:t1Control,passport:t1Control,gateA:'t1a',gateB:'t1gates'})[pointKey]!==zone)return null;
 const old=readT1Departure(state.tpeT1Departure);
 const gate=pointKey==='gateA'||pointKey==='gateB';
 const type=gate?(old==='boarded'?'return':'board'):pointKey;
 const next=ordered.advance(old,type);
 const busy=type==='return'&&['arrived','admitted','claimed'].includes(state.tpeJourney);
 return {
  tag:'桃園一航 · 出境',title:p.h,
  body:busy?'請先完成進行中的二航入境航程。':type==='checkin'&&next!==old?'領證後沿兩側金線搭登機手扶梯上 3F。遊戲中各櫃檯都可報到，實際分配依航空公司公告。':t1DepartHint(old,zone)+'。',
  action:busy||next===old?null:{key:type,label:{checkin:'領取一航登機證',screen:'完成遊戲安檢',passport:'完成遊戲證照查驗',board:'模擬登機',return:'返抵桃園'}[type],patch:{tpeT1Departure:next},refresh:type==='board',destination:type==='return'?t1Arrival:null,notice:t1DepartHint(next)}
 };
}
export function t1DepartureMarker(zone,value){
 const stage=readT1Departure(value);
 if(zone==='t1hall'){
  if(stage==='new')return {...t1DepartPoints.checkin,kind:'offer'};
  if(stage==='pass'||stage==='screened')return {x:t1Hall.boardingX[0],z:t1Hall.boardingZ+1,kind:'route'};
 }
 if(zone===t1Control&&stage==='pass')return {...t1DepartPoints.screen,kind:'route'};
 if(zone===t1Control&&stage==='screened')return {...t1DepartPoints.passport,kind:'route'};
 if((stage==='cleared'||stage==='boarded')&&(zone==='t1a'||zone==='t1gates'))return {...(zone==='t1a'?t1DepartPoints.gateA:t1DepartPoints.gateB),kind:'route'};
 return null;
}
