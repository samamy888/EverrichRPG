import {starterCatalog,starterKitFor} from './starter-kit.js';
import {TRAVEL_HAT,hasTravelHat,isTravelHatEquipped,setTravelHatEquipped} from './travel-shop.js';

export const outfitSlots=Object.freeze({head:'帽子',top:'上衣',bottom:'下身',feet:'鞋子',leftHand:'左手飾',rightHand:'右手飾',bag:'背包'});
const product=(id,title,slot,price,icon,color,detail,accent)=>Object.freeze({id,title,slot,price,icon,color,detail,accent});
export const wardrobeCatalog=Object.freeze([
 Object.freeze({...TRAVEL_HAT,slot:'head',color:0xef813a,detail:'暖橘帽身，配寬帽沿和布織飾帶'}),
 product('harbor-cap','港灣棒球帽','head',18,'帽',0x496f85,'霧藍六片帽，搭一塊奶油色布標',0xffe3b1),
 product('sage-bomber','鼠尾草飛行外套','top',28,'衣',0x577d66,'短版飛行外套，袖口與下襬有深綠羅紋',0x35483f),
 product('berry-bomber','莓果飛行外套','top',28,'衣',0xad596b,'短版飛行外套，搭深莓色羅紋和銅拉鍊',0x6c344b),
 product('cloud-sneakers','雲朵旅行鞋','feet',20,'鞋',0xfff0d9,'奶油色鞋面、霧藍鞋帶與淺灰橡膠底',0x62879d),
 product('night-sneakers','夜航旅行鞋','feet',22,'鞋',0x343d58,'深藍鞋面、奶油色鞋帶與淺灰橡膠底',0xf2d4a4),
 product('sand-camera-bag','沙丘相機包','bag',24,'包',0xbe8c58,'焦糖色方形側背包，有扣環和外層口袋',0x694320),
 product('tide-satchel','海風潮紋包','bag',0,'包',0x2d908f,'海島委託紀念品，青綠包身配淺金飾扣',0xf1c983),
 product('blue-trousers','灰藍旅行褲','bottom',18,'褲',0x698298,'柔軟的灰藍直筒長褲，褲腳做了窄邊收口',0x456075),
 product('sand-trousers','沙丘旅行褲','bottom',18,'褲',0xb49876,'卡其直筒長褲，搭配深色車線',0x7e6655),
 product('jade-bracelet','青玉手環','leftHand',12,'飾',0x6dbfaf,'淡青色手環，扣在左手腕',0xb5e9d9),
 product('navy-watch','夜航腕錶','rightHand',15,'錶',0x455c78,'右手用的霧藍旅行腕錶，搭奶油色錶面',0xffe3b1),
 product('navy-camera-bag','夜藍相機包','bag',24,'包',0x426481,'墨藍色方形側背包，搭深藍背帶與銅扣',0x283b56),
 product('terminal-sandwich', '旅途三明治',null,10,'食',0xd4b26e,'夾著蔬菜和蛋的輕食三明治，方便帶著走。',0x7e9b60),
 product('terminal-milk-tea', '旅途奶茶',null,9,'飲',0xc39b70,'封好杯蓋的香濃奶茶，冰涼順口。',0xe9d0a1),
 product('terminal-coffee','旅途咖啡',null,8,'飲',0x895435,'外帶紙杯裝的焙香咖啡，附隔熱套。',0xecb983),
 product('travel-noodles','旅途拌麵',null,13,'食',0xd89a55,'一盒不怕灑湯的乾拌麵，蓋子底下有一雙木筷。',0xf5dca5),
 product('flower-scent-card','花香試香卡',null,9,'香',0xcb87a6,'裝在小信封裡的試香紙，聞起來有淡淡的花香。',0xf3cbb2),
 product('wood-scent-card','木質試香卡',null,10,'香',0x668676,'薄薄一張帶著杉木香的紙卡。',0xe9d6a1),
 product('terminal-postcard','航廈明信片',null,6,'卡',0x6da8b6,'畫著停機坪和候機窗，留作旅途紀念。',0xeee2ac),
 product('island-tea-gift','島嶼茶禮',null,12,'茶',0x6a987b,'木質小盒裡裝著兩包焙茶。',0xe8c579),
 product('fabric-sachet','織布香包',null,10,'飾',0x887ca4,'手縫布袋裝著乾燥香草，是旅途小禮物。',0xf0c9aa),
 product('travel-care-kit','旅行護理盒',null,14,'護',0x81a3ac,'裝著梳子、髮圈和護唇膏的小盒。',0xf6d5be),
 product('woven-bottle-sling','編織水壺套',null,11,'套',0xbd8b62,'棉繩編成的水壺套，附可調背帶。',0xecd4a0),
]);
const byId=new Map([...wardrobeCatalog,...starterCatalog].map(p=>[p.id,p]));
export const wardrobeItem=id=>byId.get(id);
const stocks=Object.freeze({
 'tpe-t1-travel':['navy-camera-bag','terminal-postcard','navy-watch'],
 terminal:['hat','berry-bomber','cloud-sneakers','navy-camera-bag','blue-trousers','jade-bracelet','navy-watch'],
 'arrivals-duty-free':['hat','cloud-sneakers','sand-camera-bag'],
 'central-gifts':['hat','harbor-cap','sage-bomber','sand-camera-bag','jade-bracelet','navy-watch'],
 'west-fashion':['sage-bomber','berry-bomber','harbor-cap','blue-trousers','sand-trousers'],
 'west-tods':['cloud-sneakers','night-sneakers'],
 'west-coach':['sand-camera-bag','navy-camera-bag'],
 'east-coach':['navy-camera-bag','sand-camera-bag'],
 'west-tumi':['navy-camera-bag'],
 'central-kitchen':['terminal-coffee', 'travel-noodles'],
 'east-beauty':['flower-scent-card', 'travel-care-kit'],
 'east-jomalone':['wood-scent-card', 'flower-scent-card'],
 'east-gifts':['island-tea-gift', 'terminal-postcard'],
 'east-craft':['fabric-sachet', 'terminal-postcard'],
 'east-liquor':['woven-bottle-sling', 'island-tea-gift'],
 'west-beauty':['flower-scent-card', 'travel-care-kit'],
 'west-watch':['navy-watch'],
 'west-gifts':['island-tea-gift', 'terminal-postcard'],
 'west-care':['travel-care-kit', 'fabric-sachet'],
 'west-liquor':['woven-bottle-sling', 'island-tea-gift'],
 'tpe-c5-beauty':['flower-scent-card', 'wood-scent-card', 'travel-care-kit'],
 'tpe-4f-dining':['travel-noodles', 'terminal-coffee', 'island-tea-gift'],
 'tpe-4f-coffee':['terminal-coffee','terminal-sandwich'],
 'tpe-4f-tea':['terminal-milk-tea','island-tea-gift'],
 'tpe-4f-snacks':['terminal-sandwich','terminal-milk-tea'],
});
export const wardrobeStock=store=>Object.hasOwn(stocks,store)?stocks[store].map(wardrobeItem):[];
export const ownsWardrobe=(state,id)=>byId.has(id)&&(!byId.get(id).starter||byId.get(id).look===state.appearance)&&(id==='hat'?hasTravelHat(state):Array.isArray(state.wardrobeOwned)&&state.wardrobeOwned.includes(id));
export function equippedWardrobe(state,slot){
 if(!Object.hasOwn(outfitSlots,slot))return null;
 const id=state.outfit?.[slot];
 if(wardrobeItem(id)?.slot===slot&&ownsWardrobe(state,id))return id;
 return slot==='head'&&isTravelHatEquipped(state)?'hat':null;
}
export function equippedOutfit(state){
 const result=Object.fromEntries(Object.keys(outfitSlots).map(slot=>[slot,equippedWardrobe(state,slot)]));
 if(state.starterKitIssued===true)result.starterKit=true;
 return result;
}
export function issueStarterKit(state){
 if(!['training','departing','settled'].includes(state.profilePhase)||state.starterKitIssued===true)return false;
 const kit=starterKitFor(state.appearance);
 if(!kit.length)return false;
 const outfit={...state.outfit};
 for(const piece of kit)if(!equippedWardrobe(state,piece.slot))outfit[piece.slot]=piece.id;
 state.wardrobeOwned=[...new Set([...(Array.isArray(state.wardrobeOwned)?state.wardrobeOwned:[]),...kit.map(piece=>piece.id)])];
 state.outfit=outfit;
 state.starterKitIssued=true;
 return true;
}
export function setWardrobeEquipped(state,id,on){
 const p=wardrobeItem(id);
 if(typeof on!=='boolean'||!p||!p.slot||!ownsWardrobe(state,id))return false;
 const current=equippedWardrobe(state,p.slot);
 if(on?current===id:current!==id)return false;
 if(id==='hat'){
  if(on&&current){state.outfit={...state.outfit};delete state.outfit.head;}
  setTravelHatEquipped(state,on);
 }else if(on){
  if(p.slot==='head'&&hasTravelHat(state))state.hatEquipped=false;
  state.outfit={...state.outfit,[p.slot]:id};
 }else{
  state.outfit={...state.outfit};delete state.outfit[p.slot];
 }
 return true;
}
export function buyWardrobe(state,store,id){
 const p=wardrobeStock(store).find(item=>item.id===id);
 if(!p)return 'not-sold';
 if(ownsWardrobe(state,id))return 'owned';
 if(!Number.isFinite(state.coins)||state.coins<p.price)return 'insufficient';
 state.coins-=p.price;
 if(id==='hat'){state.hat=true;state.hatEquipped=false;}
 else state.wardrobeOwned=[...new Set([...(Array.isArray(state.wardrobeOwned)?state.wardrobeOwned:[]),id])];
 if(p.slot)setWardrobeEquipped(state,id,true);
 return 'purchased';
}
