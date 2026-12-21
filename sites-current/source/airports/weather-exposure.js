// Fixture-relative, fictional scene coordinates, not real airport geometry.
// Indoor is the safe default for new airport packs. Roof:false can just be
// cutaway art, so exposing a roof does not imply precipitation.
import {curb} from '../curb-layout.js';
const exposure=(sky,ambient,rain=null,ground=0,skyBlend=1,shelters=[])=>Object.freeze({sky,ambient,rain,ground,skyBlend,shelters:Object.freeze(shelters)});
const terrace=(minX,maxX,minZ,maxZ)=>Object.freeze({minX,maxX,minZ,maxZ});
export const indoorWeather=exposure(false,.13);
export const windowWeather=exposure(true,.23);
export const enclosedWeather=exposure(false,.035);
export const openWeather=(rain,strength=1,ground=0,skyBlend=1,shelters=[])=>exposure(true,strength,rain,ground,skyBlend,shelters);
export const starterIslandWeather=openWeather(terrace(-12.8,12.8,-9,8.8),1,0,1,[terrace(-7.24,-2.40,-3.27,-1.51),terrace(.86,6.18,-3.25,-1.45)]);
export const taoyuanWeather=Object.freeze({
 plaza:openWeather(terrace(-12.75,12.75,curb.facadeZ+3.15,8.6)),
 garden:windowWeather, 'tpe-public-dining-4f':indoorWeather,
 'tpe-observation-north-5f':openWeather(terrace(-13,13,-6.65,6)),
 observation:openWeather(terrace(-13,13,-6.65,6)),
 forest:openWeather(terrace(-8.5,8.5,-6.6,6.6),.45,0,.52),
 t1hall:windowWeather,'tpe-t1-curb':openWeather(terrace(-12,12,-2.35,4.1)),'tpe-t1-departure-control':indoorWeather,t1a:windowWeather,t1gates:windowWeather,t2hall:windowWeather,'tpe-departure-checkpoint':indoorWeather,
 atrium:windowWeather,atriumDeck:windowWeather,gateWalk:windowWeather,dPier:windowWeather,north:windowWeather,
 'tpe-meet-1f':windowWeather
});
export const kaohsiungWeather=Object.freeze({
 'khh-curb':openWeather(terrace(-12.4,12.4,.46,5.4)),
 'khh-pickup':openWeather(terrace(-11.6,11.6,.40,4.45)),
 'khh-checkin':windowWeather,'khh-lounge':windowWeather,'khh-east':windowWeather,
 'khh-link':windowWeather,'khh-arrival':windowWeather,
 'sea-expedition-cabin':windowWeather,'sea-breeze-island':openWeather(terrace(-17.5,17.5,-17.5,12.5)),
 'khh-tidelight-realm':enclosedWeather
});
export function exposureFor(room,airport,zone){return room?.weather??airport?.weather?.[zone]??indoorWeather;}
