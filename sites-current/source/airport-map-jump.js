import {canonicalTpeZone} from './airports/taoyuan-central-layout.js';
import {liveAirportRegistry} from './airports/registry.js';
import {isExpeditionZone} from './airports/sea-expedition.js';
import {khhTidelightRealm} from './airports/khh-tidelight-realm.js';

const instance=id=>id==='forest'||id===khhTidelightRealm||isExpeditionZone(id);
const playable=id=>liveAirportRegistry.owner(id)?.airport.status==='playable';

// Map travel only changes the player's location. Story actions, physical
// thresholds, and private or scripted instances keep their own entry rules.
export function airportMapJump({from,to}){
 from=canonicalTpeZone(from);to=canonicalTpeZone(to);
 const source=liveAirportRegistry.owner(from)?.airport,target=liveAirportRegistry.owner(to)?.airport;
 if(!target||!playable(to))return {allowed:false,notice:'這個區域尚未開放'};
 if(!source||!playable(from)||source.id!==target.id)return {allowed:false,notice:'跨據點請使用台灣機場地圖'};
 if(from===to)return {allowed:false,notice:'你已經在這裡'};
 if(instance(to)||instance(from))return {allowed:false,notice:'秘境請使用原本入口或出口'};
 return {destination:to,allowed:true,notice:null};
}

export function mapResumeDestination(savedZone,mapZone){
 savedZone=canonicalTpeZone(savedZone);mapZone=canonicalTpeZone(mapZone);
 return typeof savedZone==='string'&&savedZone===mapZone&&playable(savedZone)&&!instance(savedZone)
  ?savedZone:null;
}
