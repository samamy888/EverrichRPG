export const mainMenuActions=({quests,friends,map,settings,close})=>[
 ['委託',quests],['好友與訪島',friends],['機場地圖',map],['設定',settings],['返回遊戲',close],
];
export const settingsMenuActions=({gameplay,controls,reset,back})=>[
 ['玩法設定',gameplay],['操作說明',controls],['重新開始',reset],['回選單',back],
];

// Save the existing airport slot before leaving the game. The browser's pagehide
// handler independently suspends presence when navigation takes place.
export function returnToLobby({save,navigate}){save();navigate();}
