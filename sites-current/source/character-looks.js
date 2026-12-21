const look=(gender,label,detail,shirt,hair,pants,accent,cut,style)=>Object.freeze({
 gender,label,detail,shirt,hair,pants,accent,cut,style
});
export const looks=Object.freeze({
 male:look('male','牛仔旅人','捲邊牛仔褲・球鞋',0x3f8d98,0x603c36,0x365d85,0xdeb785,'denim','classic'),
 'male-city':look('male','都會通勤','深色西裝・細框眼鏡',0x43556d,0x292631,0x374359,0xdce1d4,'slacks','city'),
 'male-trail':look('male','山系旅人','橄欖綠外套・工裝褲',0x647650,0x493b32,0x9b7c52,0xe0be8b,'cargo','trail'),
 'male-sport':look('male','運動旅人','酒紅外套・運動短褲',0xb55b55,0x474253,0x435d78,0xffe7cf,'shorts','sport'),
 female:look('female','長裙旅人','玫瑰長裙・披背長髮・側邊髮夾',0x697eae,0x41343d,0xad6c70,0xdeb785,'long-skirt','classic'),
 'female-campus':look('female','學院短裙','奶油開襟衫・深藍百褶裙',0xe3be91,0x513a35,0x415571,0xb1c5b9,'pleats','campus'),
 'female-city':look('female','都會褲裝','燕麥外套・高腰寬褲',0xd1b3a0,0x302b38,0x554e69,0xf0dfc7,'wide','office'),
 'female-trip':look('female','輕裝旅行','湖綠外套・卡其短褲',0x44998b,0x6b4b37,0xc1a584,0xe8a273,'shorts','trip'),
});
export const normalizeLook=id=>typeof id==='string'&&Object.hasOwn(looks,id)?id:'male';
export const profileGroups=Object.freeze([
 {id:'male',label:'男生'},{id:'female',label:'女生'},
].map(Object.freeze));
