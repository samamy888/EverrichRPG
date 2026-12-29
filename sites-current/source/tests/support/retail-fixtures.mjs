import {liveAirportRegistry} from '../../airports/registry.js';
import {c5BrowsePoint} from '../../airports/taoyuan-c5-street.js';
import {centralRetailPoints,centralBounds} from '../../airports/taoyuan-central-layout.js';
const legacy={atrium:centralRetailPoints.filter(p=>p.shop),terminal:[],gateWalk:[c5BrowsePoint]};
export function retailFixtures(){
 const shops=[];
 for(const airport of liveAirportRegistry.values().filter(a=>a.status==='playable')){
  for(const [mode,room] of Object.entries(airport.rooms)){
   const points=legacy[mode]??(room.points??[]).filter(p=>p.shop);
   for(const point of points)shops.push({mode,room:mode==='atrium'?{...room,bounds:centralBounds}:room,point,points,key:point.shop?.key??'terminal'});
  }
 }
 return shops;
}
export const retailStoreIds=()=>[...new Set(retailFixtures().map(x=>x.key))];
