// Names belong on the head label, not in the mobile button or world prompt.
export const personInteraction=point=>!!point&&point.id!=='starter-departure'&&(
 !!(point.traveler||point.peer||point.npcFoot)||['traveler-talk','online-player-card','khh-npc-traveler','expedition-redeem'].includes(point.id)
);
// Compact HUD names the available action without changing the game trigger.
export function hudAction(point,{mirrorOpen=false,scripted=false}={}){
 if(!point||point.interactive===false||point.id==='passage')return null;
 if(point.id?.startsWith('tpe-t1-checkin-'))return '領登機證';
 if(personInteraction(point))return '互動';
 const short={
  shop:'逛店','tpe-retail':'點餐',beauty:point.shop?'逛美妝':'看美妝',lounge:'休息','fixture-seat':'坐下','fixture-stand':'起身','fixture-view':'看景','fixture-public-info':'查看導覽','fixture-tpe-gate':'查看登機門','fixture-hq-directory':'樓層導覽',train:'搭機捷','tpe-terminal-transfer':'航廈轉乘',cinema:'看展覽',stamp:'領紀念章',
  service:'問路',future:'查看',board:'看航班',look:'看飛機','khh-lookout':'賞機集章',return:'返回',
  'khh-newcomer-guide':'和新人指導員交談','traveler-talk':'聊天','online-player-card':'查看名片','khh-help':'問路／委託','khh-checkin-desk':'辦理報到','khh-checkpoint-info':'詢問','khh-npc-traveler':'聊天','khh-boarding':'掃登機證','khh-retail':'逛店',
  'tpe-t1-checkin':'領登機證','tpe-game-checkin':'領登機證','tpe-game-screen':'安檢','tpe-game-passport':'證照查驗','tpe-game-board':'登機','tpe-game-admit':'辦理入境','tpe-game-bag':'領行李','tpe-game-meet':'回報',
  'khh-mirror-entry':'看潮光鏡','khh-mirror-return':'回迎客大廳',
  'hq-elevator':'使用電梯','tpe-public-level':'搭電梯','tpe-hall-info':'看航廈資訊','notice':'查看','hq-street-in':'進大廳','hq-street-out':'到室外','island-home-taxi':'搭計程車','island-butler':'和管家聊天','social-return-home':'搭計程車離島','starter-task-guide':'接任務','starter-departure':point.boardReady?'搭接駁車':'回報任務','expedition-seat':'到 12A 入座','expedition-return':'搭返程航班','expedition-redeem':'交付潮紋石',walk:'往候機廊',shops:'回免稅街',travel:'前往'
 };
 if(point.id==='portal')return mirrorOpen?'看鏡子':'試香';
 if(point.id==='escalator')return point.target==='atriumDeck'?'搭電扶梯上樓':'搭電扶梯下樓';
 return (Object.hasOwn(short,point.id)?short[point.id]:null)??(point.shop?'逛店':scripted?'互動':null);
}

// Keep the action's specific name for assistive technology, but show one short
// verb in the normal interaction slot. Transit and lesson cues are intentional.
export function interactionButtonText(point,action){
 if(!action)return '互動';
 return ['starter-task-guide','starter-departure','train','tpe-terminal-transfer','escalator'].includes(point.id)?action:'互動';
}
export function interactionFeedbackVisible({dialog=false,flightCut=false,ride=false,passage=false,coach=false}={}){
 return !dialog&&!flightCut&&!ride&&!passage&&!coach;
}
