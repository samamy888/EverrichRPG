import {islandTaxiStopsFor} from '../island-home.js';
import {newcomerGuide,tutorialCheckinStaff} from '../onboarding.js';
import {wingColumnBlocks} from './kaohsiung-wing-columns.js';
import {khhTidelightRealm,khhTidelightRoom} from './khh-tidelight-realm.js';
import {wingShell,wingX,wingSpan} from './kaohsiung-wing-layout.js';
import {expeditionRooms,expeditionCabin,expeditionIsland} from './sea-expedition.js';
import {khhBaggage,khhBaggageRoom,khhBaggageExit} from './kaohsiung-baggage.js';
import {wingGateBounds,inlineKhhGateData,wingPerimeterBlocks} from './kaohsiung-gates.js';
import {khh2fShopPoint} from './kaohsiung-2f-shop.js';
import {khh2fBounds,khh2fSpawn,khh2fBlocks,khh2fStairs,khh2fWalkingHeight,dressKhh2fCorridor} from './kaohsiung-2f-corridor.js';
import {checkinServiceReviewBlocks} from './kaohsiung-checkin-services.js';
import {checkinExtrasBlocks} from './kaohsiung-checkin-extras.js';
import {checkinX as cx,checkinZ as cz,checkinBounds,checkinBackDoor,checkinFrontDoor,checkinGateX,checkinHeight} from './kaohsiung-checkin-size.js';
import {journeyPoints as jp} from './khh-journey.js';
import {airsideU,uBounds,uBlocks,uBranchX,uShopPoints,uShops,dressKhhU} from './kaohsiung-u.js';
import {departureHub,dressKhhDeparture,checkpointBlocks,departureBounds,departureReturnEdge,departureExitEdge,departureEntryCenters,departureStaff} from './kaohsiung-departure.js';
import {retailBlocks,retailPoints,retailCrowd,retailHallBounds} from './kaohsiung-retail.js';
import {checkinIslands,checkinRails,checkinColumns,checkinFacilities,hallPoints,hallBlocks,publicBlock} from './kaohsiung-halls.js';
import {khhAdditionalRooms,khhEast,khhArrival,khhLink,khhDomestic,khhPickup} from './kaohsiung-public.js';
// First playable slice of KHH. Photos inform the look, not scaled geometry.
import {door} from '../engine/passages.js';
import {walk,wait,clerk} from '../engine/crowd-model.js';
import {dressKaohsiung} from './kaohsiung-art.js';
import {khhReferences} from './kaohsiung-references.js';

const westHallBounds=wingShell({minX:wingX('khh-lounge',wingSpan['khh-lounge']),maxX:12,minZ:-5.21,maxZ:5.21});
export const khhEntry='khh-curb', khhCheckin='khh-checkin', khhLounge='khh-lounge';
const left=khhEntry,mid=khhCheckin,west=khhLounge,east=khhEast,arrival=khhArrival,link=khhLink,domestic=khhDomestic,pickup=khhPickup;
export const khhArrivalCorridor='khh-arrival-corridor';
const lane=.28,doorX=.55, westGates=inlineKhhGateData(west);
// Only public connections, compressed for play. Lift headings name the
// destination floor, rather than pretending that the two rooms are level.
const lift=(from,to,edge,dir,axis,center,fromFloor,toFloor,label)=>Object.freeze({
 ...door(from,to,edge,dir,axis,center,'lift'),fromFloor,toFloor,label
});
const route=(from,to,edge,dir,axis,center,label)=>Object.freeze({
 ...door(from,to,edge,dir,axis,center),label
});
// These are fictional entrances, independent of the real airport dimensions.
const departureDoors=[-1,1].map(side=>{
 const pair=side<0?'left':'right',label=side<0?'左':'右';
 const wide=(from,to,edge,dir,x,caption)=>Object.freeze({...route(from,to,edge,dir,'z',x,caption),width:1.68,pair,integrated:true});
 return [wide(mid,departureHub,checkinBackDoor,-1,side*checkinGateX,'出境通關 · '+label),
  wide(departureHub,mid,departureReturnEdge,1,departureEntryCenters[side<0?0:1],'返回報到大廳 · '+label)];
});
const arrivalFrame=p=>Object.freeze({...p,authoredFrame:true});
const join=(...args)=>Object.freeze({...route(...args),seam:true});
export function createKaohsiungAirport(){
 return {
  id:'khh',code:'KHH',label:'高雄機場',status:'playable',entryZone:left,x:88,y:193,
  references:khhReferences,
  rooms:{
   ...khhAdditionalRooms,
   [khhTidelightRealm]:khhTidelightRoom,
   ...expeditionRooms,
   [khhBaggage]:khhBaggageRoom,
   [khhArrivalCorridor]:{
    title:'高雄 2F 入境走廊',tag:'2F ARRIVALS CONCOURSE',template:'terminal',
    bounds:khh2fBounds,spawn:khh2fSpawn,bareFloor:true,style:{floor:0xb3bcbf,roof:false,rearWall:false,clearHeight:2.85,sky:0xdbe9ef},
    decorate:dressKhh2fCorridor,blocks:khh2fBlocks,walkHeight:pos=>khh2fWalkingHeight(pos.z),alignDoor:true,
    points:[
     {id:'notice',x:-3.16,z:-5.45,h:'看看高雄港灣壁畫',body:'沿著青色長牆，找找渡輪、港邊倉庫和高雄的天際線。再往前，右側是入境免稅小舖。'},
     khh2fShopPoint,
     {id:'notice',x:2.65,z:-25.2,h:'1F 入境大廳方向',body:'繼續走到長廊盡頭，從前方樓梯下到一樓的行李提領區。'},
    ],
    crowd:[walk(-1.5,0,-1.5,-14,1),walk(1.5,-23.5,1.5,-10,2),wait(2.95,-2.2,-Math.PI/2,1),wait(-2.85,-18.8,Math.PI/2,2),clerk(6.42,-13.65,'shop',-Math.PI/2)],
    subtitle:'高雄港灣壁畫 · 入境免稅小舖 · 1F 行李提領',
    objective:'直走到底，下樓到 1F 領行李',
    referenceNote:'依 2019 年 10 月街景補上交錯的藍斜撐玻璃窗，也保留先前依影片規劃的燈箱和末端下樓；樓梯、距離與接入 1F 行李提領區均為遊戲縮編，不供實地導覽。',
   },
   [left]:{
    title:'高雄國際線下車區',tag:'3F DEPARTURES CURB',template:'terminal',
    bounds:{minX:-11.5,maxX:11.5,minZ:-4.19,maxZ:2.05},spawn:{x:doorX,z:1.13,yaw:Math.PI},
    style:{floor:0x89969b,rearWall:false,sky:0x99c5e4},decorate:dressKaohsiung,alignDoor:true,
    subtitle:'3F 報到入口・賞機空橋',
    objective:'玻璃門進報到大廳，也可在外面搭計程車回島',
    referenceNote:'參考 2025 年出境路緣實景照及航空公司航廈外觀照，重畫銀灰雨棚、弧形支撐與玻璃門。車道比例為遊戲設計。',
    points:[newcomerGuide,...islandTaxiStopsFor(left),{x:-5.95,z:-1.68,id:'notice',h:'看看出發資訊',body:'玻璃門進報到大廳，左轉去賞機空橋。要到 1F，進大廳搭電梯'}],
    crowd:[{...clerk(newcomerGuide.x,newcomerGuide.z,'airport',newcomerGuide.yaw),name:newcomerGuide.name},walk(-8.8,-.45,-2.8,-.45,1),walk(3.42,-1.23,8.8,-1.23,2),walk(-8.9,.93,-3.85,.93),wait(-6.6,-2.14,.35,1),wait(5.54,-2.33,-.55,1),wait(8.87,.93,-2.0,2)]
   },
   [mid]:{
    title:'高雄國際線報到大廳',tag:'3F CHECK-IN HALL',template:'terminal',
    bounds:checkinBounds,
    spawn:{x:doorX,z:checkinFrontDoor-1.25,yaw:Math.PI},
    style:{floor:0xa9abab,glass:0xaacbdf,frame:0xb3b9b6,clearHeight:checkinHeight,baySpacing:2.55,roof:false,rearWall:false},decorate:dressKaohsiung,alignDoor:true,
    subtitle:'A–D 報到櫃台・公用電梯',
    objective:'兩側都能去通關。要到 1F，請搭電梯',
    referenceNote:'採官方 3F 公開區相對位置：四個中央報到島、旅客服務與左右櫃位。銀柱、高棚和報到區取材自實景；尺寸與動線為遊戲縮編。',
    fixtures:[],
    blocks:[...checkinIslands.map(i=>publicBlock(i.x,i.z,i.w+.11,i.d+.12)),...checkinRails.map(r=>publicBlock(r.x,r.z,.135,r.d)),...hallBlocks(checkinFacilities),...checkinServiceReviewBlocks,...checkinExtrasBlocks,publicBlock(-19.55,-9.36,2.95,.68),
      ...checkinColumns.map(p=>publicBlock(p.x,p.z,p.diameter,p.diameter))],
    points:[...hallPoints(checkinFacilities.filter(f=>f.key!=='info')),jp.info,jp.checkin,{x:.35,z:cz(-4.09),id:'notice',radius:.99,h:'看航班牌',body:'遊戲航班時刻表'}],
    crowd:[
      walk(cx(-11.52),cz(.27),cx(10.75),cz(.27),1),walk(cx(10.38),cz(1.56),cx(-8.68),cz(1.56),1),walk(cx(-5),cz(2.68),cx(6.51),cz(2.68),2),
      walk(cx(-9.63),cz(-.65),cx(-9.63),cz(-4.10),1),walk(cx(9.35),cz(-4.08),cx(9.35),cz(-.58),2),
      wait(cx(-6.01),cz(-2.67),-Math.PI/2,1),wait(cx(-3.58),cz(-2.35),Math.PI/2,2),wait(cx(3.65),cz(-2.75),-Math.PI/2,1),wait(cx(8.46),cz(-2.08),-Math.PI/2,2),
      clerk(cx(-.02),cz(-2.16),'airport'),clerk(cx(-11.1),cz(-4.89),'airport'),clerk(tutorialCheckinStaff.x,tutorialCheckinStaff.z,'airport')
    ]
   },
   [departureHub]:{
    title:'出境通關大廳',tag:'3F DEPARTURE CONTROL',template:'terminal',alignDoor:true,
    bounds:departureBounds,
    spawn:{x:0,z:5.23,yaw:Math.PI},
    style:{floor:0xaeb9b7,sky:0xabc4d1,rearWall:false},
    subtitle:'模擬安檢・證照查驗',
    referenceNote:'依高雄機場公開的旅客出境順序設計；房間、標示和尺寸是原創遊戲配置，不需任何真實證件或資料。',
    decorate:dressKhhDeparture,points:[jp.guard,jp.passport],blocks:[...checkpointBlocks,...[-1,1].flatMap(side=>[4.1,-4.25].map(z=>publicBlock(side*9.63,z,.77,1.61)))],
    crowd:[clerk(departureStaff.security.x,departureStaff.security.z,"security"),clerk(departureStaff.passport.x,departureStaff.passport.z,"passport"),wait(-4.63,-4.61,.25,1),wait(4.65,-4.65,-.3,2)]
   },
   [airsideU]:{
    title:'高雄 3F 中央橫廊',tag:'3F AIRSIDE CONNECTOR',template:'terminal',alignDoor:true,
    bounds:uBounds,spawn:{x:0,z:1.95,yaw:Math.PI},
    style:{floor:0xc5beaa,sky:0xaac6d5,rearWall:false},bareFloor:true,decorate:dressKhhU,
    subtitle:'免稅店・窗邊座位',
    objective:'左轉去西翼，右轉去東翼',
    referenceNote:'依 2019 年 10 月旅客可見的 3F 室內街景取材。拱頂、大窗、植栽與轉角取材自街景；好饗廚房西側據點依航空站設施頁。店面外觀、東側選物與尺寸是遊戲設計。',
    points:[...uShopPoints,{id:'notice',x:0,z:.98,h:'看看兩翼方向',body:'面向展示牆，左邊是西翼，右邊是東翼'}],
    blocks:uBlocks,crowd:[...uShops.map(s=>clerk(s.clerk,-5.35,'shop')),walk(-36,-2.02,36,-2.02,2),wait(-15.7,3.1,Math.PI,1),wait(24,3.1,Math.PI,2),walk(-35,1.45,35,1.45,1),walk(34,2.63,-35.2,2.63,2),walk(-uBranchX,-.59,-uBranchX,-9.2,2),walk(uBranchX,-8.9,uBranchX,-.61,1)]
   },
   [west]:{
    title:'高雄西翼・城市印象候機廊',tag:'3F WEST WING',template:'concourse',
    bounds:wingGateBounds(retailHallBounds(west,westHallBounds)),visualBounds:westHallBounds,inlineGateWing:true,spawn:{x:9.35,z:lane,yaw:-Math.PI/2},
    style:{floor:0xb7bfbc,frame:0xb4c7cc,glass:0xb1ddeb,clearHeight:5.18,baySpacing:2.7,roof:false,rearWall:false},decorate:dressKaohsiung,
    subtitle:'西翼 27–32 號登機門',
    objective:'沿走道逛店，或找 27–32 號門',
    referenceNote:'參照航空站公開的高雄城市印象候機室照片。拱頂、紅黃座椅和窗景是取材重點。港都插畫、裝置與候機廊為原創縮編，不是第 29 門或現場動線的精確重製。',
    fixtures:[],
    blocks:[...westGates.blocks,...retailBlocks(west),...wingPerimeterBlocks(west,westHallBounds),...wingColumnBlocks(west,westHallBounds)],
    points:[...westGates.points,...retailPoints(west)],
    crowd:[...westGates.crowd,walk(-39.8,.42,8.67,.42,1),walk(9.43,1.48,-39.2,1.48,2),...retailCrowd(west)]
   }
  },
  doors:{
   [khhArrivalCorridor]:[Object.freeze({...door(khhArrivalCorridor,khhBaggage,khh2fStairs.exit,-1,'z',0,'stairs',khhBaggageRoom.spawn),width:2.45,authoredFrame:true,label:'1F 行李提領'})],
   [khhBaggage]:[Object.freeze({...door(khhBaggage,arrival,khhBaggageExit,-1,'z',.25,'door',{x:0,z:3.15,yaw:Math.PI}),width:1.68,authoredFrame:true,label:'公共迎客大廳'})],
   [left]:[door(left,mid,-3.99,-1,'z',doorX),route(left,link,-11.32,-1,'x',-.59,'3F 賞機空橋')],
   [mid]:[door(mid,left,checkinFrontDoor,1,'z',doorX),...departureDoors.map(p=>p[0]),
    lift(mid,arrival,checkinFrontDoor,1,'z',cx(-7.46),'3F','1F','1F 迎客大廳')],
   [departureHub]:[...departureDoors.map(p=>p[1]),route(departureHub,airsideU,departureExitEdge,-1,'z',0,'中央橫廊')],
   [airsideU]:[route(airsideU,departureHub,4.33,1,'z',0,'出境通關大廳'),
    join(airsideU,west,-11.62,-1,'z',-uBranchX,'往西翼 27–32'),
    join(airsideU,east,-11.62,-1,'z',uBranchX,'往東翼 21–26')],
   [west]:[join(west,airsideU,11.83,1,'x',lane,'西側轉角')],
   [east]:[join(east,airsideU,-11.83,-1,'x',lane,'東側轉角')],
   [arrival]:[arrivalFrame(lift(arrival,mid,-5.33,-1,'z',3.55,'1F','3F','3F 出境報到')),
    arrivalFrame(route(arrival,domestic,11.92,1,'x',lane,'1F 往國內航廈')),arrivalFrame(route(arrival,pickup,5.33,1,'z',.93,'1F 接送出口'))],
   [pickup]:[route(pickup,arrival,-3.99,-1,'z',.93,'1F 迎客大廳')],
   [link]:[route(link,left,14.02,1,'x',lane,'3F 往國際航廈'),
    lift(link,domestic,-14.02,-1,'x',lane,'空橋','1F','1F 國內航廈')],
   [domestic]:[lift(domestic,link,10.82,1,'x',lane,'1F','空橋','賞機空橋'),
    route(domestic,arrival,-10.82,-1,'x',lane,'1F 往國際迎客')]
  },
  map:{
   viewBox:'0 0 420 444',walkOnly:[khhBaggage,expeditionCabin,expeditionIsland,khhTidelightRealm],hiddenStations:[expeditionCabin,expeditionIsland,khhTidelightRealm],mapLabel:'動線縮編 · 非現場導覽圖',
   stations:[[airsideU,210,38,'3F 中央橫廊','khh'],[departureHub,210,61,'出境通關','khh'],[west,72,75,'西翼 27–32','khh-west'],[mid,210,110,'3F 報到大廳','khh'],[east,348,75,'東翼 21–26','khh-east'],
    [left,72,151,'3F 下車區','khh'],[link,72,226,'賞機空橋','khh-bridge'],[arrival,210,309,'1F 迎客大廳','khh-arrival'],[pickup,72,329,'1F 接送區','khh-arrival'],[domestic,348,309,'1F 國內航廈','khh-domestic'],
    [khhBaggage,210,347,'1F 行李提領','khh-arrival'],[khhArrivalCorridor,210,415,'2F 入境走廊','khh'],[expeditionCabin,0,0,'海風航班','khh'],[expeditionIsland,0,0,'海風島','khh'],[khhTidelightRealm,0,0,'潮光秘境','khh']],
   districts:[[13,15,394,158,'wm-khh'],[13,186,394,65,'wm-khh-bridge'],[13,266,394,92,'wm-khh-lower'],[13,372,394,65,'wm-khh-bridge']],
   labels:[[27,38,'國際線 3F · 出境層'],[135,206,'架高連通空橋'],[27,288,'1F · 公共地面層'],[224,240,'大廳電梯'],[337,244,'電梯下樓', 'end'],[27,392,'2F · 入境層']],
   edgePath:{
    'khh-checkin:khh-curb':'M164 110H110Q72 110 72 131',
    'khh-domestic:khh-link':'M118 226H201 M219 226H335Q348 226 348 239V291',
    'khh-arrival:khh-domestic':'M256 309H302','khh-arrival:khh-pickup':'M164 309H141Q125 309 125 329H118'},
   edgeTone:{'khh-arrival:khh-checkin':'lift','khh-domestic:khh-link':'bridge','khh-arrival:khh-domestic':'ground'},
   routeLegend:'虛線：電梯換樓　｜　藍線：賞機空橋',
  }
 };
}
