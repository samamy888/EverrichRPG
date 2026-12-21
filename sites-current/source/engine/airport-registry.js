// Every airport owns scene data. The shared engine may only enter airports
// that have a validated, playable pack, never a marker marked as planned.
export function createAirportRegistry(packs){
 const airports=new Map(),owners=new Map();
 const hooks=['normalize','resume','route','relocate','points','markers','mapLinks','hint','interaction'];
 for(const a of packs){
  if(!a.id||airports.has(a.id)||!['playable','planned'].includes(a.status))throw Error('Invalid airport: '+a.id);
  if(a.status==='playable'&&(!a.entryZone||!Object.hasOwn(a.rooms,a.entryZone)||!a.map))throw Error('Airport has no playable entry: '+a.id);
  if(a.status==='planned'&&a.entryZone)throw Error('Planned airport cannot expose an entry: '+a.id);
  if(a.passenger&&(typeof a.passenger!=='object'||Object.keys(a.passenger).some(key=>!hooks.includes(key)||typeof a.passenger[key]!=='function')))throw Error('Invalid passenger adapter: '+a.id);
  if(a.status==='playable'){
   const nodes=new Set(a.map.stations.map(row=>row[0]));
   if(nodes.size!==a.map.stations.length||nodes.size!==Object.keys(a.rooms).length||Object.keys(a.rooms).some(id=>!nodes.has(id)))throw Error('Map/room mismatch: '+a.id);
  }
  for(const [id,room] of Object.entries(a.rooms)){
   if(owners.has(id))throw Error('Duplicate airport room: '+id);
   if(room.template){
    const b=room.bounds,s=room.spawn;
    if(!b||!s||![b.minX,b.maxX,b.minZ,b.maxZ,s.x,s.z].every(Number.isFinite)||
      !(s.x>b.minX&&s.x<b.maxX&&s.z>b.minZ&&s.z<b.maxZ))throw Error('Invalid scene bounds/spawn: '+id);
   }
   owners.set(id,{airport:a,room});
  }
  for(const [id,doors] of Object.entries(a.doors??{})){
   if(!Object.hasOwn(a.rooms,id))throw Error('Unknown door origin: '+id);
   for(const e of doors){
    if(e.source!==id||!Object.hasOwn(a.rooms,e.to))throw Error('Door leaves its chapter: '+id);
    if(!e.landing&&!(a.doors[e.to]??[]).some(back=>back.to===id))throw Error('Door missing return: '+id);
   }
  }
  airports.set(a.id,a);
 }
 const airport=id=>airports.get(id);
 const owner=id=>owners.get(id);
 const doors=id=>owner(id)?.airport.doors?.[id]??[];
 return Object.freeze({
  airport,owner,doors,values:()=>[...airports.values()],
  links:id=>[...new Set(doors(id).map(d=>d.to))],
  resolve(id,current){
   const a=airport(id);
   if(!a||a.status!=='playable')return {kind:'locked'};
   return a.id===current?{kind:'terminal-map',airport:a.id}:{kind:'enter-airport',airport:a.id,zone:a.entryZone};
  }
 });
}
