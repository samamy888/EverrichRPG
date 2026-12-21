// Airports with an EVERRICH Group terminal location, including Kingfond and
// Profond: https://www.everrich-group.com/RichClub/collect-point/321
// and https://www.everrich-group.com/RichClub/collect-point/304
// Positions are for the stylized game map, not GPS.
export const everrichAirportSource='https://www.everrich-group.com/events/promotion/39799?lang=zh_TW';
const data=[
 ['tsa','TSA','臺北松山機場','本島',184,36,220,33],
 ['rmq','RMQ','臺中機場','本島',108,93,143,92],
 ['hun','HUN','花蓮機場','本島',164,111,222,112],
 ['knh','KNH','金門機場','離島',23,99,29,116],
 ['mzg','MZG','澎湖機場','離島',52,143,31,143],
];
export const undevelopedTaiwanAirports=Object.freeze(data.map(([id,code,label,group,x,y,tx,ty])=>Object.freeze({
 id,code,label,group,x,y,tx,ty,status:'planned',rooms:Object.freeze({}),
})));
export const playableAirportMapPlacement=Object.freeze({
 tpe:Object.freeze({group:'本島',tx:116,ty:56}),
 khh:Object.freeze({group:'本島',tx:74,ty:219}),
});
