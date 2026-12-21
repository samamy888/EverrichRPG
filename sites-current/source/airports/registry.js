import {tpeMrtRooms} from './taoyuan-mrt-art.js';
import {t1Curb,t1CurbRoom} from './taoyuan-t1-curb.js';
import {taoyuanT1PublicRooms} from './taoyuan-t1-public-levels.js';
import {t1ControlRoom} from './taoyuan-t1-control.js';
import {t1Control} from './tpe-t1-journey.js';
import {tpeCheckpoint,tpeCheckpointRoom} from './taoyuan-checkpoint.js';
import {taoyuanPublicUpperRooms} from './taoyuan-public-upper.js';
import {headquartersPack} from '../headquarters.js';
import {undevelopedTaiwanAirports,playableAirportMapPlacement} from './taiwan-airports.js';
import {kaohsiungBackdrop,taoyuanBackdrop} from './backdrop-profiles.js';
import {kaohsiungWeather,taoyuanWeather} from './weather-exposure.js';
import {createAirportSession} from '../engine/airport-session.js';
import {taoyuanPassenger} from './taoyuan-passenger.js';
import {kaohsiungPassenger} from './kaohsiung-passenger.js';
import {taoyuanArrivalRooms} from './taoyuan-arrivals.js';
import {createAirportRegistry} from '../engine/airport-registry.js';
import {taoyuanMapLayout} from './taoyuan-map.js';
import {taoyuanDoors} from './taoyuan-doors.js';
import {createKaohsiungAirport} from './kaohsiung.js';

export const taoyuanAirport=Object.freeze({
 id:'tpe',code:'TPE',label:'桃園機場',status:'playable',entryZone:'plaza',x:153,y:53,...playableAirportMapPlacement.tpe,
 rooms:Object.freeze({...Object.fromEntries(taoyuanMapLayout.stations.map(([id,, ,title])=>[id,Object.freeze({title})])),...taoyuanArrivalRooms,...taoyuanT1PublicRooms,...taoyuanPublicUpperRooms,...tpeMrtRooms,[tpeCheckpoint]:tpeCheckpointRoom,[t1Control]:t1ControlRoom,[t1Curb]:t1CurbRoom}),
 map:taoyuanMapLayout,doors:taoyuanDoors,passenger:taoyuanPassenger,weather:taoyuanWeather,backdrop:taoyuanBackdrop
});
export const liveAirportRegistry=createAirportRegistry([taoyuanAirport,{...createKaohsiungAirport(),passenger:kaohsiungPassenger,weather:kaohsiungWeather,backdrop:kaohsiungBackdrop,...playableAirportMapPlacement.khh},...undevelopedTaiwanAirports,headquartersPack]);

export const airportSession=createAirportSession(liveAirportRegistry);

export const defaultAirportId='khh';
export const defaultAirportEntry=()=>liveAirportRegistry.airport(defaultAirportId).entryZone;
