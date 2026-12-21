import test from 'node:test';
import assert from 'node:assert/strict';
import {khhFloors,floorOfKhh,khhPlayerPin,renderKhhFloorplan,khhWingStores} from '../airports/kaohsiung-floorplan.js';
import {canMapTravel} from '../world-map.js';
import {liveAirportRegistry} from '../airports/registry.js';
const make=tag=>({tag,attrs:{},kids:[],handlers:{},append(...c){this.kids.push(...c)},replaceChildren(...c){this.kids=c},insertBefore(node,anchor){this.kids=this.kids.filter(n=>n!==node);this.kids.splice(this.kids.indexOf(anchor),0,node)},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,fn){this.handlers[k]=fn}});
const doc={createElement:make,createElementNS:(_,t)=>make(t)};
function all(n,p){return [...(p(n)?[n]:[]),...n.kids.flatMap(c=>all(c,p))];}
test('all twelve KHH scenes have one selectable floor and match playable map destinations',()=>{
 const furnished=Object.values(khhFloors).flatMap(f=>f.areas.map(a=>a.id));
 const stations=liveAirportRegistry.airport('khh').map.stations.map(s=>s[0]).filter(id=>!liveAirportRegistry.airport('khh').map.hiddenStations.includes(id));
 assert.equal(new Set(furnished).size,12);
 assert.deepEqual([...furnished].sort(),[...stations].sort());
 assert.equal(floorOfKhh('khh-arrival-corridor'),'2F');
 assert.equal(floorOfKhh('khh-link'),'3F');
 assert.ok(!furnished.includes('khh-east-gates')&&!furnished.includes('khh-west-gates'));assert.equal(floorOfKhh('khh-domestic'),'1F');
});
test('the pin moves with play coordinates and points away from the lobby on either wing',()=>{
 for(const zone of ['khh-east','khh-lounge']){
  const loc=khhFloors['3F'].areas.find(a=>a.id===zone),b=liveAirportRegistry.owner(zone).room.bounds;
  const z=(b.minZ+b.maxZ)/2;
  const near=khhPlayerPin(loc,{x:zone==='khh-east'?b.minX:b.maxX,z},b);
  const far=khhPlayerPin(loc,{x:zone==='khh-east'?b.maxX:b.minX,z},b);
  assert.ok(near.y>far.y+25);
  assert.equal(near.x,far.x);
 }
});
test('automatic floor, accurate marker state, keyboard and cross-floor fast travel',()=>{
 const hit=[],root=renderKhhFloorplan(doc,{current:'khh-arrival',position:{x:1,z:0},bounds:liveAirportRegistry.owner('khh-arrival').room.bounds,onTravel:id=>hit.push(id),onZoomOut:()=>hit.push('zoom')});
 const get=(p)=>all(root,p)[0],floor=id=>get(n=>n.attrs['data-floor']===id);
 assert.equal(floor('1F').attrs['aria-pressed'],'true');
 assert.ok(get(n=>n.attrs.class==='khhm-pin'));
 assert.match(get(n=>n.className==='khhm-legend').textContent,/迎客大廳/);
 floor('3F').handlers.click();
 assert.equal(floor('3F').attrs['aria-pressed'],'true');assert.equal(floor('1F').attrs['aria-pressed'],'false');
 assert.equal(all(root,n=>n.attrs.class==='khhm-pin').length,0);
 assert.match(get(n=>n.className==='khhm-legend').textContent,/1F 公共迎客大廳/);
 get(n=>n.tag==='g'&&n.attrs['data-zone']==='khh-east').handlers.keydown({key:'Enter',preventDefault(){},stopPropagation(){}});
 get(n=>n.tag==='button'&&n.attrs['data-zone']==='khh-lounge').handlers.click();
 get(n=>n.className==='wm-zoom-out').handlers.click();
 assert.deepEqual(hit,['khh-east','khh-lounge','zoom']);
 floor('1F').handlers.click();assert.ok(get(n=>n.attrs.class==='khhm-pin'));
 assert.equal(get(n=>n.tag==='button'&&n.attrs['data-zone']==='khh-arrival').disabled,true);
});

test('1F arrival and domestic pins approach the common connection from their actual game door sides',()=>{
 const stops=khhFloors['1F'].areas;
 const arrival=stops.find(a=>a.id==='khh-arrival'),domestic=stops.find(a=>a.id==='khh-domestic');
 assert.ok(arrival.labelAt[0]>domestic.labelAt[0],'1F schematic places domestic to the left');
 for(const [id,toward,sign] of [[arrival,domestic,-1],[domestic,arrival,1]]){
  const room=liveAirportRegistry.owner(id.id).room;
  const passage=liveAirportRegistry.airport('khh').doors[id.id].find(p=>p.to===toward.id);
  const middle=khhPlayerPin(id,{x:0,z:passage.center},room.bounds);
  const near=khhPlayerPin(id,{x:passage.edge-passage.dir*.6,z:passage.center},room.bounds);
  assert.ok((near.x-middle.x)*sign>20);
 }
});

test('map shows floor-appropriate lifts and color-coded arrival bays without adding clickable hotspots',()=>{
 const current='khh-checkin',r=liveAirportRegistry.owner(current).room,hit=[];
 const root=renderKhhFloorplan(doc,{current,position:r.spawn,bounds:r.bounds,onTravel:id=>hit.push(id),onZoomOut(){}});
 const query=p=>all(root,p);
 assert.equal(query(n=>n.attrs.class==='khhm-transfer-label'&&n.textContent==='電梯下 1F').length,1);
 assert.equal(query(n=>n.attrs.class==='khhm-island-letter').map(n=>n.textContent).join(''),'ABCD');
 assert.equal(query(n=>n.attrs.class==='khhm-transfer-layer')[0].attrs['aria-hidden'],'true');
 query(n=>n.attrs['data-floor']==='1F')[0].handlers.click();
 assert.equal(query(n=>n.attrs.class==='khhm-transfer-label'&&n.textContent==='電梯上 3F').length,1);
 assert.equal(query(n=>n.attrs.class==='khhm-pickup-bays khhm-taxi-bay').length,1);
 assert.deepEqual(hit,[]);
});

test('expanded departure floor shows names inside both wings and no bottom explanatory block',()=>{
 const root=renderKhhFloorplan(doc,{current:'khh-curb',onTravel(){},onZoomOut(){}});
 const svg=all(root,n=>n.tag==='svg')[0];
 assert.equal(svg.attrs.viewBox,'0 0 620 573');
 assert.equal(all(root,n=>n.className==='khhm-note').length,0);
 assert.equal(all(root,n=>n.className==='khhm-list')[0].attrs['data-layout'],'shortcuts');
 assert.equal(all(root,n=>n.tag==='small').length,0);
 assert.equal(all(root,n=>n.attrs.class==='khhm-central-store').map(n=>n.textContent).join('、'),'好饗廚房、港都旅途選物');
 for(const [id,count,x] of [['khh-lounge',9,107],['khh-east',6,521]]){
  const rows=khhWingStores(id);
  const wing=all(svg,n=>n.tag==='g'&&n.attrs['data-zone']===id)[0];
  const labels=all(wing,n=>n.attrs.class==='khhm-store-label');
  assert.equal(labels.length,count);
  assert.deepEqual(labels.map(l=>l.textContent),rows.map(r=>r.name));
  assert.ok(labels.every(l=>l.attrs.x===x&&l.attrs.y>=79&&l.attrs.y<=319));
  assert.ok(rows.every((r,i)=>i===0||r.y-rows[i-1].y>=20));
  assert.ok(rows.every((r,i)=>i===0||r.markerY>=rows[i-1].markerY));
  const gates=all(wing,n=>n.attrs['data-gate']).sort((a,b)=>a.attrs.y-b.attrs.y);
  assert.deepEqual(gates.map(g=>g.attrs['data-gate']),id==='khh-east'?[24,21,25,22,26,23]:[30,27,31,28,32,29]);
  assert.equal(new Set(gates.map(g=>g.attrs.x)).size,2);
  assert.ok(gates.every((g,i)=>i===0||g.attrs.x!==gates[i-1].attrs.x));
  assert.equal(wing.attrs.role,'button');
 }
 all(root,n=>n.attrs['data-floor']==='1F')[0].handlers.click();
 assert.equal(all(root,n=>n.tag==='svg')[0].attrs.viewBox,'0 0 620 355');
 assert.equal(all(root,n=>n.attrs.class==='khhm-store-label').length,0);
});

test('2F arrivals retains map shortcuts and indicates the physical descent',()=>{
 const id='khh-arrival-corridor',airport=liveAirportRegistry.airport('khh');
 assert.deepEqual(airport.doors[id].map(d=>[d.kind,d.to]),[['stairs','khh-baggage-claim']]);
 assert.ok(Object.values(airport.doors).flat().every(d=>d.to!==id));
 const room=liveAirportRegistry.owner(id).room;
 assert.match(room.referenceNote,/遊戲縮編/);
 assert.equal(canMapTravel(id,{current:'khh-arrival',layout:airport.map}),true);
 assert.equal(canMapTravel('khh-arrival',{current:id,layout:airport.map}),true);
 assert.equal(canMapTravel('khh-checkin',{current:id,layout:airport.map}),true);
 assert.equal(canMapTravel(id,{current:id,layout:airport.map}),false);
 const hit=[];
 const render=current=>renderKhhFloorplan(doc,{current,position:room.spawn,bounds:room.bounds,onTravel:a=>hit.push(a),onZoomOut(){}});
 const tab=(root,id)=>all(root,n=>n.attrs['data-floor']===id)[0];
 const button=(root,id)=>all(root,n=>n.tag==='button'&&n.attrs['data-zone']===id)[0];
 const ground=render('khh-arrival');
 tab(ground,'2F').handlers.click();
 button(ground,id).handlers.click();
 const here=render(id);
 assert.equal(tab(here,'2F').attrs['aria-pressed'],'true');
 assert.equal(button(here,id).disabled,true);
 assert.equal(all(here,n=>n.attrs.class==='khhm-pin').length,1);
 assert.equal(all(here,n=>n.attrs.class==='khhm-lift-icon').length,0);
 assert.equal(all(here,n=>n.attrs.class==='khhm-route').length,1);
 assert.equal(all(here,n=>n.textContent?.includes('下樓至 1F')).length,1);
 assert.equal(all(here,n=>n.attrs.class==='khhm-store-label'&&n.textContent==='入境免稅小舖').length,1);
 tab(here,'1F').handlers.click();button(here,'khh-arrival').handlers.click();
 tab(here,'3F').handlers.click();button(here,'khh-checkin').handlers.click();
 assert.deepEqual(hit,[id,'khh-arrival','khh-checkin']);
});

test('all floor tabs are in one consistent order and 2F puts its travel action above the chart',()=>{
 for(const current of ['khh-arrival','khh-curb','khh-checkin']){
  const hit=[];
  const root=renderKhhFloorplan(doc,{current,onTravel:id=>hit.push(id),onZoomOut(){}});
  const tabs=all(root,n=>n.className==='khhm-tabs')[0];
  assert.deepEqual(tabs.kids.map(n=>n.attrs['data-floor']),['1F','2F','3F']);
  tabs.kids[1].handlers.click();
  const list=root.kids.find(n=>n.className==='khhm-list'),chart=root.kids.find(n=>n.className==='khhm-chart');
  assert.ok(root.kids.indexOf(list)<root.kids.indexOf(chart));
  assert.equal(list.kids[0].kids[0].textContent,'前往 2F 入境走廊');
  list.kids[0].handlers.click();
  assert.deepEqual(hit,['khh-arrival-corridor']);
 }
});

test('six gate badges are inside each existing wing, not standalone map destinations',()=>{
 const root=renderKhhFloorplan(doc,{current:'khh-checkin',onTravel(){},onZoomOut(){}});
 for(const [id,from] of [['khh-lounge',27],['khh-east',21]]){
  const region=all(root,n=>n.tag==='g'&&n.attrs['data-zone']===id)[0];
  assert.deepEqual(all(region,n=>n.attrs.class==='khhm-gate-number').map(n=>Number(n.textContent)),Array.from({length:6},(_,i)=>from+i));
 }
 assert.equal(all(root,n=>/khh-(east|west)-gates/.test(n.attrs['data-zone']??'')).length,0);
});

test('3F check-in and departure share map edges; the cross-hall is longer than a wing',()=>{
 const areas=khhFloors['3F'].areas;
 const dep=areas.find(a=>a.label==='出境通關'),checkin=areas.find(a=>a.id==='khh-checkin');
 const h=a=>a.d.match(/^M([0-9]+) [0-9]+H([0-9]+)/).slice(1).map(Number);
 assert.deepEqual(h(dep),h(checkin));
 const u=areas.find(a=>a.id==='khh-airside-u'),left=areas.find(a=>a.id==='khh-lounge'),right=areas.find(a=>a.id==='khh-east');
 const span=right.labelAt[0]-left.labelAt[0];
 assert.ok(span/(h(checkin)[1]-h(checkin)[0])>2);
 assert.ok(u.plot[0]<left.labelAt[0]&&u.plot[2]>right.labelAt[0]);
 assert.ok(span/269>1.45&&span/269<1.65);
});
