import {concourseDepth,wingStoreLocation} from './kaohsiung-wing-layout.js';

// Local game coordinates. Reference categories are public storefronts,
// not a store directory, exact surveyed positions, or current tenancy.
const spaciousLayouts=Object.freeze({
 'west-liquor':{anchor:[-.28,2.1],clerk:[.92,3.32],islands:[[1.05,2.55,.58,.57],[-1.24,3.60,.40,.84]]},
 'east-jomalone':{depth:4.90,style:'open-perfume',row:'east-pilot',openSide:1,anchor:[-.72,2.35],clerk:[1.52,3.44],islands:[[.75,2.84,1.62,.77],[-1.96,3.52,.74,.98]]},
 'east-gifts':{depth:4.90,style:'open-gifts',row:'east-pilot',openSide:-1,anchor:[-.76,2.30],clerk:[1.63,3.40],islands:[[.71,2.91,1.68,.86],[-1.97,3.54,.80,.86]]},
 'west-coach':{depth:5.10,style:'deep-boutique',anchor:[-.78,2.38],clerk:[1.49,3.34],islands:[[.66,2.36,1.64,.86],[-1.68,3.72,.80,.81]]},
});
const rowPlans={
 'khh-east':[
  ['east-retail',['east-jomalone','east-gifts']],
  ['east-coach-front',['east-coach']],
  ['east-beauty',['east-beauty']],
  ['east-craft-pocket',['east-craft']],
  ['east-liquor-front',['east-liquor']],
 ],
 'khh-lounge':[
  ['west-travel',['west-care','west-tumi']],
  ['west-boutiques',['west-coach','west-tods']],
  ['west-small',['west-liquor']],
  ['west-specialties',['west-watch','west-fashion']],
  ['west-gifts-pocket',['west-gifts']],
  ['west-beauty',['west-beauty']],
 ],
};
const rowName=key=>Object.values(rowPlans).flat().find(([,keys])=>keys.includes(key))?.[0];
// Playable setbacks in game units. Keep each storefront row and its collision
// on one datum, but let neighboring rows open up in different places.
const setbacks=Object.freeze({'east-retail':.72,'east-coach-front':.72,'east-beauty':.22,'west-boutiques':.48,'west-travel':.22,'west-specialties':.20,'west-beauty':.32,'east-liquor-front':.72,'east-craft-pocket':.20,'west-gifts-pocket':.20,'west-small':.22});
export const westWaitingShift=-.42;
const boutiqueKinds=new Set(['coach','leather','luggage']);
const storefront=(key,kind,title,en,x,z,w,dir,display,source,story,items)=>{
 const row=rowName(key),setback=setbacks[row]??0;
 ({x,z,dir}=wingStoreLocation(key,x,z,dir));
 const deep=dir>0,depth=spaciousLayouts[key]?.depth??(deep?(key.startsWith('west-')?5.10:4.90):3.18-setback);
 const fallback={
  anchor:deep?[-.78,2.10]:[-.32,1.17],
  clerk:deep?[w*.25,3.39]:[w*.29,2.12],
  islands:deep?[[w*.17,2.47,Math.min(1.67,w*.31),.80],[-w*.325,3.62,.72,.86]]:
   [[w*.27,1.89,Math.min(1.31,w*.28),.62],[-w*.332,1.95,.72,.59]],
 };
 const layout=Object.freeze({...fallback,...spaciousLayouts[key],row,boutique:boutiqueKinds.has(kind)});
 return Object.freeze({key,kind,title,en,x,z:z+dir*(setback+(dir>0?concourseDepth.storefront:concourseDepth.windowRetail)),w,dir,display,source,story,items,depth,layout});
};
const verified='2019 年 10 月街景可見的名稱與門面；遊戲重建，不代表現行營業';
const operator='業者有公開此類商店；遊戲門面未以街景核實';
const entry=(key,kind,title,en,x,z,w,dir,c,story,label,detail)=>
 storefront(key,kind,title,en,x,z,w,dir,c,verified,story,[[label,detail]]);
const shops={
 'khh-lounge':[
  entry('west-beauty','beauty','西翼美妝香氛區','COSMETICS',-1.50,-2.00,7.70,-1,0xa8344f,
   '開放式白光櫃場，銀綠燈箱分隔、莓紅試妝島向走道敞開。街景裡可見 CHANEL、SK-II、Dior、Lancôme 等品牌櫃，這些是區內櫃位，不是四家獨立店。',
   '彩妝與香氛','左側是低檯試色盤，右側的透明瓶陳列和白色背牆形成對比。'),
  entry('west-tods','leather','西翼 TOD’S','SHOES & LEATHER',8.67,2.02,4.78,1,0x292825,
   '29 號候機角旁的黑色亮面門頭、暖木牆和低玻璃櫥窗按街景重建。','鞋履與提包','低檯展示圓頭鞋，後牆的分格架再放提包。'),
  entry('west-coach','coach','西翼 COACH','BAGS & ACCESSORIES',2.84,2.02,4.91,1,0x403125,
   '深色門框上方是暖白格燈，兩側直立燈箱，中段用深色展示桌與暖木分格陳列。','皮包陳列','暖木牆一格放一個包，入口保留低矮的圓形展台。'),
  entry('west-watch','watch','珠寶鐘錶區','WATCH & JEWELRY',-10.42,2.02,4.80,1,0xa18363,
   '淺灰門楣接深木飾面，入口內有圓形亮玻璃展台。街景可辨識 OMEGA 和 Longines 的區內櫃位。',
   '鐘錶展台','暖白光打在深色錶帶和金屬錶盤上，圓形展台把幾款分開陳列。'),
  entry('west-fashion','fashion','時尚大道','FASHION AVENUE',-4.88,2.02,4.61,1,0xb1b2ad,
   '亮銀色門框、白色立櫃和眼鏡架，以 2019 年街景所見的 Fashion Avenue 門面為準。','眼鏡與配件','沿窄直列掛架擺放不同鏡片顏色，和皮件店的暖木陳列區分。'),
  entry('west-gifts','gifts','西翼台灣農特產品專區','TAIWAN SPECIALTIES',-16.72,-2.00,5.75,-1,0x335758,
   '從街景取材深色細邊牌、暖光、木層架和走道旁的矮禮盒島。','台灣禮盒','前面是紅色、米色禮盒，後櫃則是茶葉與果乾陳列。'),
  entry('west-tumi','luggage','西翼 TUMI','TRAVEL LUGGAGE',-16.13,2.02,5.85,1,0xa03234,
   '白色柱面與紅色長門頭。玻璃櫥窗內一側是立式旅行箱，一側是背包。','旅行箱','矮檯上放深藍箱和銀灰箱，拉桿和輪子都可辨認。'),
  entry('west-care','care','西翼旅遊藥妝店','TRAVEL CARE',-22.21,2.02,4.85,1,0x62986c,
   'TUMI 之後是綠十字與白光層架。牌面細字不夠清楚，遊戲僅採可見店型，不猜品牌。','隨身旅行用品','白色層架分開展示旅行小瓶、收納盒與日用品。'),
  storefront('west-liquor','liquor','西翼菸酒免稅店','DUTY FREE',-26.55,2.02,3.28,1,0xa56d39,operator,
   '業者資料確認西翼有菸酒免稅店，本模型門面和位置暫為示意。',[['瓶身與盒裝陳列','遊戲展示，沒有實際交易。']]),
 ],
 'khh-east':[
  entry('east-beauty','beauty','東翼美妝香氛區','COSMETICS',.54,-2.00,5.68,-1,0xb74353,
   '靠近東翼起頭，銀綠燈箱、亮白開口、外側橘色方形展台。Lancôme、Dior 等是裡面的品牌櫃，不是獨立店。',
   '保養與香氛陳列','白色牆架擺保養瓶，靠走道一面是橘棕展示檯。'),
  entry('east-coach','coach','東翼 COACH','BAGS & ACCESSORIES',-6.68,2.02,5.26,1,0x403125,
   '東翼 22／26 指示牌一帶另有一間 COACH，暖白格燈配黑框、方格皮件牆和直立燈箱。',
   '側背包','從入口可看到木牆每格一件，保留寬開口供旅客走入。'),
  entry('east-jomalone','scent','東翼 Jo Malone','FRAGRANCE',.85,2.02,5.32,1,0xb29662,
   '金白三角燈帶下，Jo Malone 香氛櫃和相鄰美妝櫃共用開放門面。保留白柱、深色下櫃、暖金拱格與中央白色試香桌。',
   '香氛玻璃瓶','小玻璃瓶各自排開，背後冷白與暖金的對比和入口美妝大店不同。'),
  entry('east-gifts','gifts','東翼台灣農特產品專區','TAIWAN SPECIALTIES',6.96,2.02,5.67,1,0x335758,
   'Jo Malone 後方有台灣農特產品專區，藍綠邊框、偏暖的木架和堆疊禮盒取材自東翼街景。',
   '台灣產地小禮盒','正面小桌排禮盒，背牆分開陳列茶點與果乾。'),
  storefront('east-craft','craft','港都文創選物','PORT GOODS',14.87,-2.00,5.39,-1,0x397b84,operator,
   '業者確認高雄機場有文創商品專賣店，但未確認此門面及位置。',[['港灣明信片','兩色印刷的港都原創明信片。']]),
  storefront('east-liquor','liquor','東翼菸酒免稅店','DUTY FREE',19.17,2.02,5.29,1,0x3c6664,operator,
   '業者資料確認東翼有菸酒免稅店，本模型門面和位置暫為示意。',[['瓶身與盒裝陳列','遊戲展示，沒有實際交易。']]),
 ],
};
export const retailFor=id=>shops[id]??[];
// Shared scene and collision dimensions. Open bay in the center;
// all interaction points sit beyond the threshold, not in the main aisle.
const deepObstacles=s=>[
 [0,s.depth-.13,s.w-.07,.20],
 [-s.w/2+.08,(s.depth-.52)/2+.52,.16,s.depth-.52],
 [s.w/2-.08,(s.depth-.52)/2+.52,.16,s.depth-.52],
 ...s.layout.islands,[0,s.depth-.48,s.w-.32,.52],
];
const obstacles=deepObstacles;
export const retailFurniture=obstacles;
export const retailBlocks=id=>retailFor(id).flatMap(s=>obstacles(s).filter((_,i)=>!(i===1&&s.layout?.openSide===-1||i===2&&s.layout?.openSide===1)).map(([x,v,w,d])=>{
 const z=s.z+s.dir*v;return {minX:s.x+x-w/2,maxX:s.x+x+w/2,minZ:z-d/2,maxZ:z+d/2};
}));
const retailClerkFoot=s=>({x:s.x+(s.layout?.clerk[0]??s.w*.12),z:s.z+s.dir*(s.layout?.clerk[1]??2.09)});
export const retailPoints=id=>retailFor(id).map(s=>({x:s.x+(s.layout?.anchor[0]??0),z:s.z+s.dir*(s.layout?.anchor[1]??1.13),id:'khh-retail',h:'逛'+s.title,radius:.72,npcLabelFoot:retailClerkFoot(s),shop:s}));
export const retailCrowd=id=>retailFor(id).map(s=>({...retailClerkFoot(s),yaw:s.dir>0?Math.PI:0,role:'store',kind:s.kind}));

// The rectangular movement bounds include two local extensions; the
// original hall edge stays closed everywhere except inside the new shop.
export const retailHallBounds=(id,bounds)=>({
 ...bounds,maxZ:Math.max(bounds.maxZ,...retailFor(id).filter(s=>s.dir>0).map(s=>s.z+s.depth)),
});
const minOf=s=>s.x-s.w/2,maxOf=s=>s.x+s.w/2;
export function retailRowsFor(id){
 return (rowPlans[id]??[]).map(([key,keys])=>{
  const stores=keys.map(key=>retailFor(id).find(s=>s.key===key)).sort((a,b)=>a.x-b.x);
  const {z,dir,depth}=stores[0];
  const gaps=stores.slice(1).map((right,i)=>{
   const left=stores[i],minX=maxOf(left),maxX=minOf(right);
   return {minX,maxX,seam:(minX+maxX)/2,open:left.layout.openSide===1&&right.layout.openSide===-1};
  });
  return {key,stores,minX:minOf(stores[0]),maxX:maxOf(stores.at(-1)),z,dir,depth,gaps};
 });
}
export const retailRowFor=id=>retailRowsFor(id).find(r=>r.key==='east-retail')??null;

export function retailAnnexBlocks(id,bounds){
 const edge=retailHallBounds(id,bounds).maxZ+.5,blocks=[];
 const rows=retailRowsFor(id);
 const add=(minX,maxX,minZ,maxZ)=>blocks.push({minX,maxX,minZ,maxZ});
 let rest=bounds.minX-1;
 for(const row of rows.filter(r=>r.dir>0).sort((a,b)=>a.minX-b.minX)){
  add(rest,row.minX+.10,bounds.maxZ,edge);
  add(row.minX,row.maxX,row.z+row.depth-.24,edge);
  rest=row.maxX-.10;
 }
 if(rest>bounds.minX-1)add(rest,bounds.maxX+1,bounds.maxZ,edge);
 for(const {gaps,z,depth,dir} of rows)for(const gap of gaps){
  if(gap.open)continue; // continuous open floor and no pillar at this seam
  // Closed inter-store partitions are visible and never consume the concourse.
  const a=z+dir*.23,b=z+dir*(depth-.1);
  add(gap.minX-.055,gap.maxX+.055,Math.min(a,b),Math.max(a,b));
 }
 return blocks;
}
