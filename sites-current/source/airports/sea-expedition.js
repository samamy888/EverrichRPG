import {dressExpeditionCabin,cabinBlocks} from './expedition-cabin-art.js';
import {dressSeaBreezeIsland,islandBlocks} from './expedition-island-art.js';
export const expeditionCabin='sea-expedition-cabin',expeditionIsland='sea-breeze-island';
export const isExpeditionZone=id=>id===expeditionCabin||id===expeditionIsland;
export const islandBossName='潮汐守衛';
export const expeditionPrize='tide-satchel';
export const expeditionCoins=40;
const transitions=Object.freeze({
 ready:{board:'cabin-out'},
 'cabin-out':{landIsland:'island'},
 island:{defeat:'won'},
 won:{boardReturn:'cabin-back'},
 'cabin-back':{landKhh:'arrived'},
 arrived:{descend:'reclaim'},
 reclaim:{exitClaim:'hall'},
 hall:{redeem:'ready'},
});
export const expeditionStages=Object.freeze(Object.keys(transitions));
export function readExpedition(record){
 const stage=Object.hasOwn(transitions,record?.stage)?record.stage:'ready';
 return {stage,runs:Number.isSafeInteger(record?.runs)&&record.runs>=0&&record.runs<1e6?record.runs:0};
}
export function expeditionEvent(record,event){
 const e=readExpedition(record), options=transitions[e.stage], stage=Object.hasOwn(options,event)?options[event]:e.stage;
 const changed=e.stage!==stage,redeemed=changed&&event==='redeem';
 return {value:{stage,runs:Math.min(999999,e.runs+Number(redeemed))},changed,coins:redeemed?expeditionCoins:0,prize:redeemed&&e.runs===0?expeditionPrize:null};
}
export const expeditionResume=record=>({
 'cabin-out':expeditionCabin,'cabin-back':expeditionCabin,island:expeditionIsland,won:expeditionIsland,
 arrived:'khh-arrival-corridor',reclaim:'khh-baggage-claim',hall:'khh-arrival',
})[readExpedition(record).stage]??null;
export const playExpeditionAtGate=(progress,journey,expedition)=>progress===2&&['cleared','boarded'].includes(journey?.flight)&&readExpedition(expedition).stage==='ready';
export const expeditionInstruction=value=>({
 ready:'到高雄東翼 23 號門，搭 ER021 前往海風島',
 'cabin-out':'沿走道走到 12A，靠近時互動起飛',
 island:'沿海灘往前找潮汐守衛。圈內亮起時先退開，再靠近反擊',
 won:'帶著潮紋石沿原路返回木棧橋，找接駁員登上返程航班',
 'cabin-back':'到 12A 就座，搭 ER022 返回高雄',
 arrived:'沿 2F 入境走廊下樓，前往 1F 行李提領區',
 reclaim:'走出行李提領區，到公共迎客大廳找委託櫃台',
 hall:'到大廳中央的海風島委託櫃台交付潮紋石',
})[readExpedition(value).stage];
export const expeditionDesk=Object.freeze({x:1.86,z:2.13,h:'海風島委託 · 交付潮紋石',id:'expedition-redeem',radius:1.10});
export const expeditionRooms=Object.freeze({
 [expeditionCabin]:{
  title:'海風航班・飛機客艙',tag:'AIRCRAFT / CABIN',template:'terminal',bareFloor:true,style:{roof:false,rearWall:false,sky:0xaed5e5},
  bounds:{minX:-3.2,maxX:3.2,minZ:-8,maxZ:8},spawn:{x:0,z:6.8,yaw:Math.PI},blocks:cabinBlocks,crowd:[],decorate:dressExpeditionCabin,
  subtitle:'海風航空｜8–15 排・中央走道',
  referenceNote:'原創虛構客艙與航班。',
  points:[{x:0,z:-.8,id:'expedition-seat',h:'12A・入座',radius:1.02}],
 },
 [expeditionIsland]:{
  title:'海風島・潮汐神殿',tag:'SEA BREEZE ISLAND',template:'terminal',bareFloor:true,style:{rearWall:false,roof:false,sky:0x90d7e6},
  bounds:{minX:-17,maxX:17,minZ:-17,maxZ:12},spawn:{x:0,z:8.7,yaw:Math.PI},blocks:islandBlocks,crowd:[],decorate:dressSeaBreezeIsland,
  subtitle:'海岸棧橋｜潮汐神殿',
  referenceNote:'海風島、潮汐神殿和怪物都是原創幻想場景。',
  points:[{x:2.9,z:8.5,id:'expedition-return',name:'林海青',npcFoot:Object.freeze({x:2.9,z:8.03}),h:'林海青・返程接駁員',radius:1.38},
   {x:0,z:4.6,id:'notice',h:'看潮汐石碑',radius:.90,body:'守衛會先在沙上亮出一圈潮光，離開範圍就不會受傷。等浪停了再靠近。電腦空白鍵劈砍、Q 放魔法；手機有「劈砍」與「魔法」按鈕。'}],
 }
});
