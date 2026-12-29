// Game-only names and coordinates sourced from the actual store point definitions.
import {centralRetailPoints} from './taoyuan-central-layout.js';
import {wingIds,extensionPoints} from './taoyuan-long-wings.js';
import {c5BrowsePoint} from './taoyuan-c5-street.js';
import {t1Control,t1ControlSpace} from './taoyuan-t1-control-space.js';
import {tpePublicDining,t2PublicB2,tpeDiningShopPoints,tpeB2DiningShopPoint} from './taoyuan-public-upper.js';
const rows=(zone,points)=>points.filter(p=>p.shop||p.mapStoreName).map(p=>Object.freeze({zone,id:p.id,name:p.mapStoreName??p.shop.title,x:p.x,z:p.z}));
export const tpeShopDirectory=Object.freeze([
 ...rows(t1Control,t1ControlSpace.fixtures.filter(p=>p.shop)),...rows('atrium',centralRetailPoints.filter(p=>p.shop)),...rows('gateWalk',[c5BrowsePoint]),
 ...wingIds.flatMap(id=>rows(id,extensionPoints(id))),...rows(tpePublicDining,tpeDiningShopPoints),...rows(t2PublicB2,[tpeB2DiningShopPoint])
]);
const normalized=value=>String(value??'').normalize('NFKC').trim().toLocaleLowerCase('zh-Hant').replace(/\s+/g,'');
export function searchTpeStores(query){
 const q=normalized(query);return q?tpeShopDirectory.filter(p=>normalized(p.name).includes(q)):[];
}
