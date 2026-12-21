import {islandTaxiFor} from '../island-home.js';
import {wingColumnBlocks} from './kaohsiung-wing-columns.js';
import {arrivalMirror,arrivalMirrorBlock} from './khh-tidelight-realm.js';
import {journeyPoints as jp} from './khh-journey.js';
import {wingGateBounds,inlineKhhGateData,wingPerimeterBlocks} from './kaohsiung-gates.js';
import {retailBlocks,retailPoints,retailCrowd,retailHallBounds} from './kaohsiung-retail.js';
import {wingShell,wingSpan,wingX,windowBays,skywalkRails,skywalkBelts,domesticCounters} from './kaohsiung-wing-layout.js';
import {arrivalsFacilities,arrivalsMeeting,arrivalsSeats,hallPoints,hallBlocks} from './kaohsiung-halls.js';
// New KHH traveler scenes. All room sizes, door offsets and furniture
// coordinates are compressed game designs, not an operational floor plan.
import {walk,wait,clerk} from '../engine/crowd-model.js';
import {dressKaohsiungPublic} from './kaohsiung-public-art.js';
export const khhEast='khh-east', khhArrival='khh-arrival', khhLink='khh-link', khhDomestic='khh-domestic', khhPickup='khh-pickup';
const limits=(x,z)=>({minX:-x,maxX:x,minZ:-z,maxZ:z});
const block=(x,z,w,d)=>({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
const bench=(x,z,color)=>({type:'bench',x,z,color});
const counter=(x,z,label,color)=>({type:'counter',x,z,label,color});
const heading=(x,z,label,width)=>({type:'directory',x,z,label,width});
const base=(title,tag,template,bounds,spawn,style)=>({title,tag,template,bounds,spawn,style,decorate:dressKaohsiungPublic});
const westward={x:8.85,z:.28,yaw:-Math.PI/2},eastward={x:-8.85,z:.28,yaw:Math.PI/2};
const eastHallBounds=wingShell({...limits(12,5.24),maxX:wingX(khhEast,wingSpan[khhEast])});
const eastGates=inlineKhhGateData(khhEast,{gate:jp.gate,traveler:jp.traveler});
export const khhAdditionalRooms={
 [khhEast]:{
  ...base('高雄東翼候機廊','3F EAST WING','concourse',wingGateBounds(retailHallBounds(khhEast,eastHallBounds)),eastward,{floor:0xc4c4b4,frame:0x9db8b7,glass:0xaacdd9,clearHeight:5.61,baySpacing:2.6,roof:false,rearWall:false}),
  visualBounds:eastHallBounds,inlineGateWing:true,
  subtitle:'東翼 21–26 號登機門',
  objective:'沿走道逛店，搭海風島航班請到 23 號門',
  referenceNote:'從航空站現場照片取材：亮色弧頂、外露空調管、黃綠流線沙發、濕地壁畫和青色玻璃斜撐。候機角與插畫重新設計，並非各門與現場平面逐一復刻。',
  fixtures:[],
  blocks:[...eastGates.blocks,...retailBlocks(khhEast),...wingPerimeterBlocks(khhEast,eastHallBounds),...wingColumnBlocks(khhEast,eastHallBounds)],
  points:[...eastGates.points,...retailPoints(khhEast)],
  crowd:[...eastGates.crowd,walk(-8.7,.20,40.7,.20,1),walk(41.2,1.31,-8.5,1.31,2),...retailCrowd(khhEast)]
 },
 [khhArrival]:{
  ...base('國際線 1F 迎客大廳','1F ARRIVALS','terminal',limits(12.1,5.50),westward,{floor:0xc9cbc5,frame:0xa9babf,glass:0xbad7da,clearHeight:3.68,baySpacing:2.52,roof:false,rearWall:false}),
  alignDoor:true,
  subtitle:'迎客會合區、旅客服務中心、接送出口',
  objective:'直走去接送區，西側角落有一面潮光鏡',
  referenceNote:'依實拍取材：藍綠與淺黃色弧形地坪、弧形玻璃門、沿牆顧客服務與銀行。尺寸與可通行門是遊戲設計，非現場導航。',
  fixtures:arrivalsSeats,
  blocks:[arrivalMirrorBlock,...hallBlocks(arrivalsFacilities),...arrivalsSeats.map(f=>block(f.x,f.z,1.67,.73)),block(-.43,-5.49,5.45,.20)],
  points:[arrivalMirror,...hallPoints(arrivalsFacilities),
    {x:arrivalsMeeting.x,z:-1.72,id:'lounge',h:'在迎客會合區等人'},
    {x:-.86,z:-3.97,id:'notice',radius:.85,h:'看看迎客大廳',body:'沿藍綠地坪走到接送出口，等人可到兩旁坐'}],
  crowd:[walk(-9.08,.43,10.03,.43,1),walk(7.75,1.68,-8.41,1.68,2),walk(-7,2.8,3.4,2.8,1),wait(-10.10,-1.88,.42,2),wait(-8.92,-1.82,-.35),wait(-6.12,-1.83,.21,1),clerk(6.83,-4.60,'airport'),clerk(-8.8,-5.12,'airport')]
 },
 [khhPickup]:{
  ...base('國際線 1F 接送區','1F PICK-UP','terminal',limits(11.45,4.17),{x:.93,z:-2.58,yaw:0},{floor:0xa1a9ac,rearWall:false,sky:0x9cc3db}),
  alignDoor:true,
  subtitle:'小客車接送｜計程車排班',
  objective:'到右側計程車回初始之島，或原路回迎客大廳',
  referenceNote:'官圖畫出迎客大廳外的大眾接送與計程車乘車處；路幅、停靠方式和標牌均為遊戲示意。',
  blocks:[block(-6.00,2.41,4.13,1.52),block(6.0,2.41,4.13,1.52)],
  points:[{x:-5.87,z:.64,id:'notice',h:'看看小客車接送',body:'這邊是小客車接送區'},islandTaxiFor(khhPickup)],
  crowd:[walk(-9,-.82,8.92,-.82,1),walk(8.1,.3,-8.45,.3,2),wait(-5.1,.93,-.5,2),wait(8.65,.87,.46,1)]
 },
 [khhLink]:{
  ...base('國內外航廈賞機空橋','賞機空橋 · SKYWALK','concourse',{...limits(14.2,4.01),minZ:-5.17},{...westward,z:1.26},{floor:0xaf967b,frame:0x98aab0,glass:0xbad7e5,clearHeight:3.65,rearWall:false,roof:false}),
  subtitle:'賞機窗・雙向電動步道',
  objective:'走到底下樓就是國內線，也可以在窗邊集章',
  referenceNote:'取材自官網空橋照片的彩色斜面窗框、木飾板、高腳椅、圖板與旅客步道。雙向步道與窗外機坪是遊戲設計，不作實際通行指引。',
  belts:skywalkBelts,
  blocks:[...skywalkRails.map(z=>block(0,z,18.7,.16)),...windowBays.filter(x=>x!==11.03).map(x=>block(x,-4.29,.63,.70)),block(10.16,-4.50,.48,.35),block(-11.78,2.99,2.67,.64),block(-5.38,3.48,2.04,.70)],
  fixtures:[bench(-5.38,3.48,0xb18359)],
  points:[{x:10.96,z:-3.14,id:'khh-lookout',h:'賞機並蓋紀念章'},{x:-6.96,z:-3.50,id:'notice',radius:.77,h:'讀飛航小知識',body:'飛機在地面低速滑行，停下來時可留意機身和機翼輪廓。窗外動畫是原創示意。'},{x:-11.82,z:1.83,id:'notice',radius:.86,h:'看看空橋上的台灣地景',body:'看窗台的飛航知識，也能在另一側欣賞台灣地景。走到步道兩端就能換方向，不必跨越扶手。'}],
  crowd:[walk(-11.38,1.25,11.09,1.25,1),walk(10.59,2.14,-10.42,2.14,2),walk(-7,2.78,7.8,2.78,1),wait(.77,2.9,.56,2),wait(8.58,-3.52,Math.PI,1)]
 },
 [khhDomestic]:{
  ...base('國內航廈 1F 大廳','1F DOMESTIC','terminal',limits(11,4.92),westward,{floor:0xc3c4b9,frame:0xa1aca7,glass:0xc7d6cf,clearHeight:3.62,roof:false}),
  subtitle:'藍色旅客服務台・餐飲・右側國內線報到',
  objective:'服務台右邊報到，左邊可以吃飯或休息',
  referenceNote:'從國內航廈官圖及官網提供的 Google 室內街景取材：入口藍白服務台、偏低方格天花、左餐飲右報到。櫃位、店名與航班皆為遊戲示意。',
  fixtures:[bench(-4.82,-1.61,0x718491),bench(-2.77,-1.61,0x718491),bench(.24,-3.57,0x718491)],
  blocks:[block(-.76,2.87,3.62,1.33),block(-6.88,-3.90,3.57,1.29),...domesticCounters.map(x=>block(x,-3.88,1.51,.91)),block(8.62,-4.0,2.32,1.03),...[-4.82,-2.77].map(x=>block(x,-1.61,1.65,.75)),block(.24,-3.57,1.65,.75)],
  points:[{x:-.76,z:1.70,id:'notice',radius:.84,h:'國內線旅客服務台',body:'右邊報到，左邊用餐。去迎客大廳走 1F；賞機請搭電梯上空橋'},{x:-6.88,z:-2.79,id:'notice',radius:.83,h:'看看航廈餐飲區',body:'出發前可以在這裡歇一會'},{x:-3.87,z:-.76,id:'lounge',radius:.80,h:'在國內線大廳休息'},{x:4.5,z:-2.44,id:'notice',radius:.90,h:'看看島嶼航線',body:'來看看遊戲裡的離島航線'},{x:8.62,z:-2.97,id:'notice',radius:.77,h:'看看寄物櫃',body:'寄物櫃目前不能使用'}],
  crowd:[walk(-8.8,.56,8.71,.56,1),walk(8.6,1.73,1.24,1.73,2),walk(-7.91,2.68,-3.43,2.68),wait(-3.78,-2.53,Math.PI,1),wait(3.09,-2.53,Math.PI,2),wait(5.84,-2.36,Math.PI),clerk(-.80,3.20,'airport'),clerk(4.93,-4.51,'airport')]
 }
};
