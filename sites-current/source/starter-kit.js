import {looks} from './character-looks.js';

const pieces={
 male:['牛仔旅行外套','捲邊牛仔褲','牛仔旅人球鞋','帆布側背包'],
 'male-city':['深藍通勤西裝','俐落通勤長褲','通勤皮鞋','都會公事包'],
 'male-trail':['橄欖綠山系外套','山系工裝褲','山徑登山鞋','山系登山背包','山系頭帶'],
 'male-sport':['酒紅運動外套','深藍運動短褲','運動旅人球鞋','運動旅行包','酒紅運動帽'],
 female:['霧藍旅行外套','玫瑰旅行長裙','長裙旅人便鞋','長裙旅人側背包'],
 'female-campus':['奶油開襟衫','深藍百褶短裙','學院便鞋','學院旅行包'],
 'female-city':['燕麥通勤外套','高腰寬褲','都會旅人便鞋','都會側背包'],
 'female-trip':['湖綠輕裝外套','卡其旅行短褲','輕裝旅行鞋','輕裝旅行包'],
};
const slots=['top','bottom','feet','bag','head'];
const icons=['衣','褲','鞋','包','帽'];
export const starterPieceId=(look,slot)=>'starter:'+look+':'+slot;
const data=Object.fromEntries(Object.entries(pieces).map(([id,names])=>{
 const look=looks[id];
 return [id,Object.freeze(names.map((title,i)=>{
  const slot=slots[i],shape=i===1?look.cut:i===4&&id==='male-trail'?'headband':null;
  const color=[look.shirt,look.pants,id==='male-city'||id==='female-campus'?0x3d3c46:0xe4dace,id==='male-trail'?0x6c6c4a:id==='male-city'?0x343d56:0xa77b53,look.shirt][i];
  return Object.freeze({id:starterPieceId(id,slot),title,slot,price:0,icon:i===1&&['long-skirt','pleats'].includes(shape)?'裙':icons[i],color,accent:look.accent,shape,
   detail:'「'+look.label+'」的初始衣物，可在背包穿戴或卸下。',starter:true,look:id});
 }))];
}));
export const starterKitFor=look=>Object.hasOwn(data,look)?data[look]:[];
export const starterCatalog=Object.freeze(Object.values(data).flat());
