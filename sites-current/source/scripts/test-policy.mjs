// Release selection is intentionally conservative: only an unmistakably local
// change can skip the other airport's scene-specific regression. Shared /
// unknown changes run everything. Visual acceptance snapshots are separate
// from functional tests, and are mandatory for the affected design scope.
const regionOf=path=>{
 const name=path.split('/').at(-1);
 if(/^(?:taoyuan-|tpe-|t1-|t2-|atrium-boarding|north-tread-animation|airport-finish)/.test(name))return 'taoyuan';
 if(/^(?:kaohsiung-|khh-|gate23-reading|sea-expedition)/.test(name))return 'kaohsiung';
 return null;
};
export const criticalRegionFiles=new Set([
 'tests/khh-journey.test.js','tests/khh-gameplay-mode.test.js','tests/khh-departure.test.js',
 'tests/khh-tidelight-realm.test.js','tests/sea-expedition.test.js',
 'tests/taoyuan-journey.test.js','tests/tpe-t1-return.test.js','tests/tpe-t1-control.test.js',
 'tests/tpe-checkpoint.test.js','tests/tpe-northbound-departure.test.js','tests/taoyuan-discovery.test.js',
 'tests/tpe-central-h.test.js','tests/tpe-terminal-ride.test.js','tests/tpe-public-walk.test.js',
]);
// The baseline is the cross-system critical contract, not every unrelated
// presentation test. Backend / auth / economy / save / quest / release
// integration checks are always included, even for a visual-only change.
const always=/^(?:social-server\/|tests\/(?:airport-session|airport-map-jump|full-player-journey|starter-profile|starter-kit|save-address-move|menu-navigation|retail-catalog|travel-shop|quest-items|quest-progress|world-interaction-release|test-policy)\.test\.js$)/;
const knowledge=/^tests\/(?:knowledge-.*|flight-.*|excel-bank|lobby-warmup)\.test\.js$/;
const airportShared=/^tests\/(?:airport-.*|camera-.*|first-person-camera|frame-update-scope|map-viewport|minimap-stores|walk-passages|terminal-space|npc-.*|traveler-conversations|hud-actions|seat-interaction|taxi-travel|world-weather|shared-weather|zone-backdrop|game-chat|live-presence|live-player-roster|world-presence|multi-airport-foundation|island-home)\.test\.js$/;
export const isCoreRegression=file=>always.test(file)||criticalRegionFiles.has(file);
// Every release bumps the same version badge and cache revision in both
// games. A release-only string refresh is not a functional change; a
// meaningful change on the same line remains visible after normalization.
export function versionOnlyChange(path,previous,current){
 if(!/^(?:airport\.html|index\.html|public\/knowledge\.html|public\/portal\/[^/]+\.mjs)$/.test(path))return false;
 const clean=s=>s.replace(/v\d+\.\d+/g,'vVERSION').replace(/([?&]v=)\d+(?=[\s"'&]|$)/g,'$1REV').replace(/(warmupRevision=['"])\d+(['"])/g,'$1REV$2');
 return previous!==current&&clean(previous)===clean(current);
}
export function changeScope(path){
 path=path.replaceAll('\\','/');
 if(/^dist\//.test(path)||/^docs\//.test(path)||/\.md$/.test(path))return 'ignore';
 if(/^(?:public\/portal\/|public\/knowledge\.html$|index\.html$)/.test(path))return 'knowledge';
 // Two region-named modules have a real dependency in the opposite airport.
 if(/^(?:airports\/taoyuan-central-layout|airports\/kaohsiung-departure)\.js$/.test(path))return 'all';
 // Source names in the airport-specific modules and old dedicated scene modules.
 if(/^(?:airports\/)?(?:taoyuan-|tpe-|t1-|t2-|a-concourse|a-layout|b-concourse|departure-curb|curb-layout|north-concourse|north-layout|airport-finish|atrium)/.test(path))return 'taoyuan';
 if(/^airports\/(?:kaohsiung-|khh-)/.test(path))return 'kaohsiung';
 if(/^tests\/|^design-audit\//.test(path)){
  const region=regionOf(path);if(region)return region;
  if(/(?:knowledge-|flight-|excel-bank|lobby-warmup)/.test(path))return 'knowledge';
 }
 // Shared engine/scene/menu/controller, authentication, test runner and
 // new unrecognized modules must not accidentally skip other scopes.
 return 'all';
}
function designScope(file){
 const region=regionOf(file);
 if(region)return region;
 if(/knowledge-visual/.test(file))return 'knowledge';
 if(/avatar-art/.test(file))return 'avatar';
 if(/tutorial-art/.test(file))return 'tutorial';
 return 'shared';
}
export function releaseSelection(functional,design,changed){
 const scopes=new Set(changed.map(changeScope).filter(x=>x!=='ignore'));
 if(!scopes.size||scopes.has('all'))return {scopes:['all'],files:[...functional,...design]};
 const airport=scopes.has('taoyuan')||scopes.has('kaohsiung');
 const files=functional.filter(f=>isCoreRegression(f)||scopes.has(regionOf(f))||(scopes.has('knowledge')&&knowledge.test(f))||(airport&&airportShared.test(f)));
 for(const f of design)if(scopes.has(designScope(f))||(designScope(f)==='shared'&&(scopes.has('taoyuan')||scopes.has('kaohsiung'))))files.push(f);
 return {scopes:[...scopes],files};
}
