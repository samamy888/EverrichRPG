import {liveAirportRegistry} from '../../airports/registry.js';
import {c5BrowsePoint} from '../../airports/taoyuan-c5-street.js';
const legacy={terminal:[{id:'shop',x:-4,z:-2.5}],gateWalk:[c5BrowsePoint]};
export function retailFixtures(){
 const shops=[];
 for(const airport of liveAirportRegistry.values().filter(a=>a.status==='playable')){
  for(const [mode,room] of Object.entries(airport.rooms)){
   const points=legacy[mode]??(room.points??[]).filter(p=>p.shop);
   for(const point of points)shops.push({mode,room,point,points,key:point.shop?.key??'terminal'});
  }
 }
 return shops;
}
export const retailStoreIds=()=>[...new Set(retailFixtures().map(x=>x.key))];
