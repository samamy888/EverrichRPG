import {extensionPoints,longWing} from '../../airports/taoyuan-long-wings.js';
import {aBounds} from '../../a-layout.js';
import {bBounds} from '../../b-concourse.js';
import {bounds} from '../../route.js';
import {extraBounds} from '../../airport-world.js';
import {liveAirportRegistry} from '../../airports/registry.js';
import {c5BrowsePoint} from '../../airports/taoyuan-c5-street.js';
import {centralRetailPoints,centralBounds} from '../../airports/taoyuan-central-layout.js';
const legacy={atrium:centralRetailPoints.filter(p=>p.shop),terminal:[],gateWalk:[c5BrowsePoint]};
export function retailFixtures(){
 const shops=[];
 for(const airport of liveAirportRegistry.values().filter(a=>a.status==='playable')){
  for(const [mode,room] of Object.entries(airport.rooms)){
   const points=[...(legacy[mode]??(room.points??[]).filter(p=>p.shop)),...extensionPoints(mode)];
   const roomBounds=mode==='t1a'?aBounds:mode==='t1gates'?bBounds:bounds[mode]??extraBounds[mode];
   for(const point of points)shops.push({mode,room:mode==='atrium'?{...room,bounds:centralBounds}:longWing[mode]?{...room,bounds:roomBounds}:room,point,points,key:point.shop?.key??'terminal'});
  }
 }
 return shops;
}
export const retailStoreIds=()=>[...new Set(retailFixtures().map(x=>x.key))];
