import {checkinX as cx,checkinZ as cz} from './kaohsiung-checkin-size.js';
// Visitor-facing landmarks arranged from the aviation station's floor diagrams.
// Layout is compressed and the playable areas stop at the public hall.
export const publicBlock=(x,z,w,d)=>({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
const desk=(key,title,kind,x,z,w,palette,body,toward=1,d=.83)=>Object.freeze({key,title,kind,x,z,w,d,palette,body,toward});
const amber=[0xb98a57,0xe0c594],blue=[0x427284,0x9abdc6],mint=[0x548474,0xb6d1b8],brick=[0x9e654a,0xd6bb99],ivory=[0x7e8a8a,0xd3ddda];
export const checkinIslands=Object.freeze([-7.18,-2.42,2.42,7.18].map((x,i)=>({x:cx(x),z:cz(-2.52),w:1.6,d:3.33,label:'ABCD'[i]})));
// Paired belts create open-ended counter lanes instead of blocking the
// entrance-side crossing or using the center line as a queue.
export const checkinRails=Object.freeze(checkinIslands.flatMap(i=>[-1,1].flatMap(side=>[1.29,2.39].map(offset=>Object.freeze({
 x:i.x+side*offset,z:i.z-.10,d:3.56
})))));
export const checkinColumns=Object.freeze([-4.10,4.10].map(x=>Object.freeze({x,z:cz(-4.64),diameter:.94})));
export const checkinFlightBoard=Object.freeze({x:0,y:5.71,z:checkinColumns[0].z+.23,w:7.86,h:2.03});
export const checkinFacilities=Object.freeze([
 desk('refund','退稅服務','counter',-9.13,-4.96,2.10,blue,'這裡是遊戲版旅客退稅服務，不處理真實申請。'),
 desk('food','餐飲休息區','cafe',-11.04,-2.99,2.81,amber,'在報到前稍作休息；現場店家以機場公告為準。'),
 desk('baggage','行李打包','baggage',-10.92,2.57,2.58,brick,'旅行箱可以在這裡整理；遊戲不收取旅費。'),
 desk('gifts','伴手禮','shop',-5.02,4.81,1.96,amber,'架上陳列了遊戲版港都伴手禮。',-1),
 desk('customs-info','海關諮詢','counter',-2.81,4.81,1.60,ivory,'這裡是旅客諮詢櫃台，不是通關入口。',-1),
 desk('post','郵局','counter',-10.18,4.81,1.58,mint,'可以從旅途中寄一張明信片。這是場景導覽，不會寄送真實郵件。',-1),
 desk('bank','台灣銀行','bank',4.67,4.81,2.13,blue,'參考官圖的銀行位置；這是場景，不會兌換遊戲或真實貨幣。',-1),
 desk('shop','旅人商店','shop',8.11,4.8,2.49,amber,'報到前可以逛一下遊戲版旅人商店。',-1),
 desk('exchange','兆豐銀行','bank',10.89,2.90,2.17,blue,'遊戲版外幣服務。',-1),
 desk('nurse','護理站','clinic',11.12,-3.01,2.27,mint,'遊戲版護理站；沒有醫療功能。'),
 desk('info','出境服務台','info',0,-1.99,1.37,blue,'四組報到島分列在大廳中央。往 1F 請搭入口旁的公共電梯。'),
].map(f=>Object.freeze({...f,x:cx(f.x),z:cz(f.z)})));
export const arrivalsFacilities=Object.freeze([
 desk('lost','遺失物招領','counter',-8.8,-5.02,2.13,ivory,'模型參考官圖西側的遺失物招領。遊戲不受理真實案件。'),
 desk('luggage','存關行李服務','baggage',-6.03,-5.02,2.35,brick,'這裡是公共諮詢櫃台，不是行李轉盤。'),
 desk('bank','台灣銀行','bank',10.3,-4.94,2.30,blue,'遊戲版銀行，沒有實際兌換功能。'),
 desk('sim','電信服務','counter',4.85,4.57,1.70,ivory,'需要網路時可以先看看電信服務。',-1),
 desk('tour','旅行服務','counter',7.32,4.57,1.76,amber,'旅客可以在這裡看看港都遊覽靈感。',-1),
 desk('exchange','外幣服務資訊','counter',-9.27,4.48,1.98,blue,'遊戲版外幣服務資訊。',-1),
 desk('store','便利商店','shop',9.97,4.52,2.65,mint,'到站後買瓶水，或在接機前補充小點心。',-1),
 desk('info','旅客服務中心','info',6.83,-4.94,3.74,blue,'想會合往大廳側邊的迎客會合區；想搭車前往接送出口；往國內線沿 1F 指標走。'),
]);
export const arrivalsMeeting=Object.freeze({x:-8.04,z:-2.82,label:'迎客會合區'});
export const arrivalsSeats=Object.freeze([-10.72,-8.94,-7.16,-5.38].map(x=>({type:'bench',x,z:arrivalsMeeting.z,color:0x698698})));
export const hallPoints=rows=>rows.map(f=>({x:f.x,z:f.z+f.toward*(f.kind==='info'?1.38:1.44),id:'notice',h:f.title,body:f.body,radius:.84}));
export const hallBlocks=rows=>rows.map(f=>publicBlock(f.x,f.z,f.w+.12,f.kind==='info'?1.53:f.d+.15));
