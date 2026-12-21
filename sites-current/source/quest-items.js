import {readT1Departure,t1DepartHint} from './airports/tpe-t1-journey.js';
import {tpePassHeld,readTpeJourney,tpeJourneyHint} from './airports/taoyuan-journey.js';
import {flight,passStatus,readJourney} from './airports/khh-journey.js';
import {expeditionInstruction,readExpedition} from './airports/sea-expedition.js';
export const questItemCatalog=Object.freeze({
 'quest-boarding-pass':Object.freeze({title:'ER021 遊戲登機證',icon:'證',color:'#90cbb7',description:'高雄出發的遊戲登機證。航班 '+flight.number+'，'+flight.route+'，'+flight.gate+' 號登機門，座位 '+flight.seat+'。'}),
 'quest-tpe-t1-pass':Object.freeze({title:'桃園一航遊戲登機證',icon:'證',color:'#d7c4a4',description:'一航出境的遊戲登機證，通關後可前往 A／B 候機區。'}),
 'quest-tpe-pass':Object.freeze({title:'桃園遊戲登機證',icon:'證',color:'#87bad7',description:'桃園二航遊戲航程的登機證，前往 C 區遊戲登機門。'}),
 'quest-tpe-suitcase':Object.freeze({title:'桃園遊戲行李',icon:'箱',color:'#b39a78',description:'在桃園機場行李轉盤領到的行李，帶去公共接機大廳服務台。'}),
 'quest-return-pass':Object.freeze({title:'ER022 返程登機證',icon:'證',color:'#7abcd6',description:'海風島返回高雄的遊戲登機證。航班 ER022，座位 12A。'}),
 'quest-luggage-tag':Object.freeze({title:'遺落的行李吊牌',icon:'牌',color:'#bc8d55',description:'一枚帶著皮革掛繩的行李吊牌。背面寫著旅客林映禾的名字。'}),
 'quest-tide-stone':Object.freeze({title:'潮紋石',icon:'石',color:'#62d0c5',description:'從海風島帶回的石片，表面泛著細細的潮水紋路。這是海風島委託要交付的物品。'}),
});
const stoneStages=new Set(['won','cabin-back','arrived','reclaim','hall']);
export function heldQuestItems(state){
 const items=[];
 const add=(id,hint)=>{
  const q=questItemCatalog[id];items.push({id,title:q.title,icon:q.icon,qty:1,quest:true,hint});
 };
 const t1=readT1Departure(state?.tpeT1Departure);
 if(t1!=='new')add('quest-tpe-t1-pass',t1DepartHint(t1)+'。');
 const tpe=readTpeJourney(state?.tpeJourney);
 if(tpePassHeld(tpe))add('quest-tpe-pass',tpeJourneyHint(tpe)+'。');
 if(tpe==='claimed'||t1==='claimed')add('quest-tpe-suitcase','帶到公共接機大廳回報。');
 const journey=readJourney(state?.journey);
 if(journey.flight!=='new')add('quest-boarding-pass',journey.flight==='boarded'?'已使用，可以留在背包查看。':'目前狀態：'+passStatus(journey)+'。');
 if(journey.errand==='carrying')add('quest-luggage-tag','交還給高雄機場東翼 23 號門附近靠窗的林映禾。');
 const expedition=readExpedition(state?.expedition);
 if(expedition.stage==='cabin-back'||['arrived','reclaim','hall'].includes(expedition.stage)||expedition.runs>0)add('quest-return-pass',expedition.stage==='cabin-back'?'帶著登機證到 12A 就座。':'已使用，可以留在背包查看。');
 if(stoneStages.has(expedition.stage))add('quest-tide-stone',expeditionInstruction(expedition)+'。');
 return items;
}
