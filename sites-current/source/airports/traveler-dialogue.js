const zones='plaza transfer t1hall t1gates t1a t2hall atrium atriumDeck terminal gateWalk dPier north garden observation khh-curb khh-checkin khh-departure khh-airside-u khh-lounge khh-east khh-arrival khh-link khh-domestic khh-pickup khh-arrival-corridor khh-baggage-claim tpe-mrt-a12 tpe-mrt-a13'.split(' ');
const families='陳 林 黃 張 李 王 吳 劉 蔡 楊 許 鄭 謝 洪 郭 邱 曾 廖 賴 徐 周 葉 蘇 莊 江 呂 何 蕭 羅 高 潘 簡 朱 鍾 彭 游 詹 胡 施 沈 余 盧 趙 梁 顏 柯 魏 方'.split(' ');
const names={
 male:'承恩 宇廷 家宏 子維 柏翰 宗佑 彥宇 冠廷 昱成 信安 品丞 宇程 明哲 宏毅 永勳 家豪 允浩 嘉佑 子謙 浩然 智揚 建霖 冠宇 崇偉 博文 志翔 修遠 嘉瑞 立誠 靖昀 哲愷 文彬 瑞峯 明叡 彥銘 軒宇 翊翔 維傑 毅中 昭仁 泓志 杰倫 勝文 俊寧'.split(' '),
 female:'若庭 雅琪 沛珊 欣妤 婉晴 怡安 依晨 品妍 嘉宜 筱凡 芷柔 郁婷 宜芳 詠晴 宛儒 子芸 庭瑜 心妍 曉涵 書雅 予真 凱晴 媛婷 芝穎 妙如 思穎 沛甯 遇安 夏禾 采薇 映彤 曉菲 若竹 昕怡 子綺 語彤 宣妤 念慈 可欣 珮君 盈君 安妤 淑瑜 婉琳'.split(' '),
};
const profiles=[
 ['攝影旅客','我在等一架飛機轉過來。從側邊拍，尾翼比正面好看。','你最想拍什麼？','還沒亮燈的跑道。天快暗的時候，藍色最漂亮。'],
 ['第一次獨旅','我把登機證看了三遍，明明上面就只有一個登機門。','第一次一個人出門嗎？','對啊。我有點緊張，但至少不用再等別人決定要吃什麼。'],
 ['回家探親','這趟沒帶什麼，行李箱最重的是家人託我買的餅乾。','買了什麼口味？','原味。每次想帶新口味回去，最後最早吃完的還是原味。'],
 ['下班趕飛機','剛剛開會還戴著耳機，現在終於可以把通知關掉了。','還有工作嗎？','有啊，明天再說。我這趟只答應自己要看一次日出。'],
 ['轉機旅客','我有一個怪習慣：轉機一定要先找洗手間，再找咖啡。','你會去哪裡找咖啡？','最好能坐著看人走來走去。我不趕時間，就不喝外帶。'],
 ['窗邊常客','如果只能選一邊，我永遠選靠窗。就算只看到雲也好。','你常搭飛機嗎？','不常。所以每次還是會把窗戶擦一下才貼過去看。'],
 ['輕裝旅人','這次只揹一個包，能省下等行李的時間。','有什麼必帶的？','一件薄外套跟空水壺。其他真的忘了，到了再想辦法。'],
 ['小旅行計畫','我沒排景點，只在地圖上存了幾家早餐店。','怎麼決定第一站？','哪一家早上開門、看起來有人排隊，就先去那一家。'],
 ['送行的人','每次送人都說不用回頭，結果我自己會一直看。','還要等很久嗎？','等他傳說到了登機門，我就出去搭車。'],
 ['機場書迷','這本書在家翻不完，到了航廈反而一下看了半本。','你在看什麼？','一本短篇。好處是廣播響了，不用硬撐著看完一整章。'],
 ['買伴手禮的旅客','我本來只想逛逛，現在要在兩盒點心裡選一盒。','你會怎麼挑？','先拿可以分給比較多人的。這樣回去拆箱比較熱鬧。'],
 ['早到的旅客','我太早到了，逛完一圈，離登機還有一大段時間。','你都怎麼打發時間？','先找插座，再找一張看得到航班牌的椅子。'],
 ['散步的旅客','飛機上會坐很久，趁現在多走幾步。','等一下要去哪？','我想先找個安靜的地方坐坐，別一直盯著手機。'],
 ['找朋友的旅客','我們說好在這附近見，但我朋友永遠說他「快到了」。','你們一起旅行嗎？','對，我們早就講好，遲到的人付第一杯咖啡。'],
 ['行李整理派','我每次整理完行李，都會重新檢查一次拉鍊。','你怕忘了什麼？','充電線。沒電的話，存在手機裡的清單也救不了我。'],
 ['手帳旅客','我不太拍照，出發前喜歡在手帳上畫一個小小的登機門。','到哪裡都畫嗎？','只畫今天最記得的東西。有時候是一把綠色的椅子。'],
];
const tips={
 'khh-arrival-corridor':'我喜歡沿窗走，這邊幾幅風景的彩色邊燈都不一樣。',
 'khh-curb':'這裡是三樓下車區。進玻璃門就是國際線報到，賞機空橋在另一側。',
 'khh-checkin':'A 櫃可領遊戲登機證；左右兩個通關入口都會通到同一座大廳。',
 'khh-departure':'先過有綠色標示的安檢，再過藍色的證照查驗。',
 'khh-airside-u':'走到中央橫廊兩端再轉彎，才會進東翼或西翼。選物店在橫廊東側。',
 'khh-east':'23 號門就在東翼靠窗這邊，穿過主走道就能過去。',
 'khh-lounge':'西翼 27 到 32 號門和候機座椅都沿著這條長廊。',
 'khh-baggage-claim':'記得看轉盤旁的行李牌，領完再往公共迎客大廳走。',
 'khh-arrival':'這裡是一樓迎客大廳。接送區在外面，要出境可搭電梯回三樓。',
 'khh-link':'空橋能賞機；想回報到大廳，就往三樓國際航廈走。',
 'khh-domestic':'這邊是國內航廈。要去國際線一樓，跟著迎客大廳的指示。',
 'khh-pickup':'一側是小客車、另一側是排班計程車；要等人的話可以先回迎客大廳。',
 plaza:'前面是二航報到大廳。要換航廈，先找轉乘站。',
 'tpe-mrt-a12':'這裡是 A12 第一航廈站。這班遊戲接駁往 A13 第二航廈。',
 'tpe-mrt-a13':'這裡是 A13 第二航廈站。這班遊戲接駁往 A12 第一航廈。',
 t1hall:'往候機區先看 A 區、B 區的門牌，入口不是同一個。',
 t1a:'有一段階梯通往下層候機區。要換區的話，照原路上來就好。',
 t1gates:'中間有電動步道。不想搭，也可以沿著旁邊走。',
 t2hall:'看見中庭的挑高採光了嗎？往那個方向走，就能去逛免稅街。',
 terminal:'免稅街可以試帽子，也有香氛櫃。想去候機走廊就沿著門牌往前。',
 gateWalk:'美妝櫃旁有可以歇腳的候機座位，往前會接到 D 區。',
 dPier:'沿主走道可往北廊。走累了，旁邊有電動步道。',
 north:'北廊很長，先看附近的 D 區門牌，比一直往前走好找。',
 atrium:'想看上層採光，可以搭手扶梯；往免稅街則沿走道。',
 atriumDeck:'這層可以俯看中庭；要回報到大廳就搭手扶梯下樓。',
 garden:'這是四樓空中花園，和五樓觀景台是分開的區域。',
 observation:'想看飛機，窗邊位置比較清楚。回去時注意樓層標示。',
};
export const tagTravelerName='林映禾';
function generatedName(zone,index,form){
 const rank=zones.indexOf(zone);
 const tokens=names[form]??names.male;
 // A reversible permutation over 48×44 distinct names, not a random pick.
 const key=((Math.max(0,rank)*64+index)*71)%(families.length*tokens.length);
 return families[key%families.length]+tokens[Math.floor(key/families.length)];
}
export const staffProfile=(zone,index,form,person)=>person.role==='traveler'?null:{
 id:zone+':staff:'+index,name:person.name??generatedName(zone,index+1024,form)
};
export function travelerProfile(zone,index,form,person){
 if(person.role!=='traveler')return null;
 const rank=zones.indexOf(zone);
 const name=person.quest==='luggage-tag'?tagTravelerName:generatedName(zone,index,form);
 const info=profiles[(index*7+Math.max(0,rank)*3)%profiles.length];
 return {id:zone+':'+index,name,quest:person.quest,role:info[0],hello:info[1],question:info[2],answer:info[3],
  directions:tips[zone]??'我也還在找路。可以先打開機場地圖，看看最近的入口在哪邊。'};
}
export function nearestTraveler(people,position,{radius=1.28,canTalk=()=>true}={}){
 let best=null,limit=radius*radius;
 for(const p of people){
  const d=(p.x-position.x)**2+(p.z-position.z)**2;
  if(d<limit&&canTalk(p)){limit=d;best=p;}
 }
 return best;
}
