import test from 'node:test';
import assert from 'node:assert/strict';
import {liveAirportRegistry} from '../airports/registry.js';
import {extraBounds} from '../airport-world.js';
import {bounds as routeBounds} from '../route.js';
import {drawTpe3fPlan,drawTpeTerminalLevel,tpeHeadingVector,tpeMapAxes,renderTpeFloorplan,terminalPlanFor,tpe3fPosition,usesTpe3fPlan,projectTpePosition} from '../airports/taoyuan-floorplan.js';
const doc={createElement(tag){return this.createElementNS('',tag)},createElementNS(_ns,tag){
 return {tag,children:[],attrs:{},handlers:{},classList:{add(){}},append(...nodes){this.children.push(...nodes);},replaceChildren(...nodes){this.children=nodes;},
  getAttribute(k){return this.attrs[k];},querySelector(sel){const m=sel.match(/^\[([^=]+)="([^"]+)"\]$/);return m?all(this,n=>n.attrs[m[1]]===m[2])[0]:null;},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,v){this.handlers[k]=v;}};
}};
const all=(n,p)=>[...(p(n)?[n]:[]),...n.children.flatMap(c=>all(c,p))];
test('3F depicts the road, check-in and separate gate wings, without false roof or arrivals areas',()=>{
 const svg=drawTpe3fPlan(doc,{current:'t2hall',position:{x:1,z:2},bounds:{minX:0,maxX:2,minZ:0,maxZ:4}});
 const sections=all(svg,n=>n.attrs['data-area']);
 assert.equal(sections.length,7);
 assert.ok(!sections.some(x=>x.attrs['data-area']==='terminal'));
 assert.deepEqual(all(svg,n=>n.attrs['data-wing-link']).map(n=>n.attrs['data-wing-link']),['dPier','gateWalk']);
 assert.ok(sections.every(n=>n.tag==='path'&&n.attrs.d.endsWith('Z')));
 const dimensions={minX:-10,maxX:10,minZ:-5,maxZ:5};
 assert.ok(tpe3fPosition('gateWalk',{x:10,z:0},dimensions).y-tpe3fPosition('gateWalk',{x:-10,z:0},dimensions).y>90);
 assert.ok(tpe3fPosition('dPier',{x:0,z:0}).x<tpe3fPosition('atrium',{x:0,z:0}).x);
 assert.ok(tpe3fPosition('gateWalk',{x:0,z:0}).x>tpe3fPosition('atrium',{x:0,z:0}).x);
 assert.equal(sections.find(n=>n.attrs['aria-current'])?.attrs['data-area'],'t2hall');
 for(const text of ['安檢／證照查驗','報到櫃台島','C 區候機','D 區候機','計程車'])assert.equal(all(svg,n=>n.textContent===text).length,1);
 assert.equal(all(svg,n=>n.attrs['data-player-marker']).length,1);
 assert.deepEqual(all(svg,n=>n.attrs['data-security-entrance']).map(n=>n.attrs['data-security-entrance']),['t2-security-left','t2-security-right']);
 assert.equal(all(svg,n=>n.attrs['data-checkpoint-row']==='screen').length,3);
 assert.equal(all(svg,n=>n.attrs['data-checkpoint-row']==='passport').length,3);
 assert.equal(all(svg,n=>n.attrs.role==='button'||n.handlers.click).length,0);
 assert.ok(!usesTpe3fPlan('tpe-arrival-2f')&&!usesTpe3fPlan('atriumDeck'));
 assert.equal(tpe3fPosition('north',{},{}),null);
 assert.notEqual(tpe3fPosition('plaza',{x:0},{minX:0,maxX:10}).x,tpe3fPosition('plaza',{x:10},{minX:0,maxX:10}).x);
});

test('T2 departure plan names existing storefronts in their own sections',()=>{
 const svg=drawTpe3fPlan(doc,{});
 const stores=all(svg,n=>n.attrs['data-store-zone']);
 assert.deepEqual(stores.map(n=>[n.attrs['data-store-zone'],n.textContent]),[
  ['atrium','二航精品櫃'],['atrium','香氛・雨後森林'],['gateWalk','美妝選物']
 ]);
 assert.ok(stores.every(n=>n.attrs['pointer-events']==='none'));
});

test('Taoyuan map does not render a traffic tab or duplicate buttons below the diagram',()=>{
 const map=renderTpeFloorplan(doc,{current:'terminal',title:id=>id,onTravel:()=>{}});
 const [,terminals,floors,,chart]=map.children;
 assert.deepEqual(terminals.children.map(n=>n.attrs['data-terminal']),['T1','T2','T3']);
 assert.ok(floors.children.some(n=>n.attrs['data-level']==='3F'));
 assert.equal(all(chart,n=>n.attrs['data-store-zone']).length,3);
 assert.equal(all(map,n=>n.attrs['data-jump']).length,0);
 assert.equal(map.children.some(n=>n.className==='tpe-travel-shortcuts'),false);
 assert.equal(map.children.length,5,'header, terminal tabs, floor tabs, search toolbar and drawing');
 assert.equal(all(map,n=>n.className==='tpe3f-note').length,0);
});

test('the live and review 5F draw the same vertically separated observation areas',()=>{
 const review=drawTpeTerminalLevel(doc,'T2','5F');
 const live=renderTpeFloorplan(doc,{current:'observation',title:id=>id}).children[4].children[0];
 const paths=svg=>all(svg,n=>n.attrs['data-area']).map(n=>[n.attrs['data-area'],n.attrs.d]);
 assert.deepEqual(paths(live),paths(review));
 const [north,south]=paths(review);assert.equal(north[0],'tpe-observation-north-5f');assert.equal(south[0],'observation');
 const y=shape=>Number(shape[1].match(/^M[^ ]+ ([^h]+)/)[1]);assert.ok(y(north)<y(south));
});
test('3D yaw is projected through the actual floor orientation for both wings and arrivals',()=>{
 for(const [id,sign] of [['dPier',-1],['gateWalk',1],['t1a',1],['t1gates',1]]){
  const heading=tpeHeadingVector(id,{x:0,z:.25},Math.PI/2);
  assert.ok(Math.abs(heading.x)<.001&&heading.y*sign>.999,id);
 }
 const arrival=tpeHeadingVector('tpe-arrival-2f',{x:0,z:0},0);
 assert.ok(arrival.y<-.99,'arrival diagrams reverse Z');
});

test('the map marker arrow is drawn only on the player floor and derives its basis for the local map',()=>{
 const base={minX:-25,maxX:25,minZ:-18,maxZ:18};
 const map=renderTpeFloorplan(doc,{current:'tpe-arrival-2f',title:id=>id,position:{x:0,z:0},bounds:base,yaw:0});
 assert.ok(all(map,n=>n.attrs.class==='tpe3f-heading-arrow').length===1);
 map.children[1].children[0].handlers.click();
 assert.equal(all(map,n=>n.attrs.class==='tpe3f-heading-arrow').length,0);
 assert.deepEqual(tpeMapAxes('tpe-arrival-2f',base),{xx:1,xz:0,zx:0,zz:-1});
 assert.deepEqual(tpeMapAxes('t1hall',base),{xx:0,xz:1,zx:-1,zz:0});
 assert.equal(tpeMapAxes('khh-checkin',base),0);
});

test('store directory finds actual cross-floor and terminal stores without teleporting the player',async()=>{
 const {searchTpeStores,tpeShopDirectory}=await import('../airports/taoyuan-shop-directory.js');
 const {terminalPlanFor}=await import('../airports/taoyuan-floorplan.js');
 assert.ok(tpeShopDirectory.length>12);
 assert.ok(searchTpeStores('咖啡').some(p=>p.zone==='tpe-public-dining-4f'));
 assert.ok(searchTpeStores('一航旅行').some(p=>terminalPlanFor(p.zone).terminal==='T1'));
 assert.deepEqual(searchTpeStores('不存在的商店'),[]);
 let moved=false;
 const map=renderTpeFloorplan(doc,{current:'plaza',title:id=>id,position:{x:0,z:0},onTravel:()=>moved=true});
 const [,terms,floors,bar,chart]=map.children;
 const [search,filter,results]=bar.children;
 search.value='一航旅行';search.handlers.input();assert.ok(!results.hidden&&results.children.length===1);
 results.children[0].handlers.click();
 assert.equal(terms.children.find(p=>p.attrs['aria-pressed']==='true').attrs['data-terminal'],'T1');
 assert.equal(floors.children.find(p=>p.attrs['aria-pressed']==='true').attrs['data-level'],'3F');
 assert.ok(all(chart,n=>n.attrs.class==='tpe-map-found').length===1&&!moved);
 assert.equal(chart.attrs['data-map-category'],'shops');
 filter.value='exhibits';filter.handlers.change();assert.equal(chart.attrs['data-map-category'],'exhibits');
});

// One live map contract replaces separate per-floor point snapshots and
// catches newly registered rooms without needing another test file.
test('every playable Taoyuan floor opens on itself, shows one current marker, and never moves it while browsing',()=>{
 const airport=liveAirportRegistry.airport('tpe');
 const meeting='tpe-meet-1f',base={minX:-10,maxX:10,minZ:-5,maxZ:5};
 const a=projectTpePosition(meeting,{x:-20,z:-10},base),b=projectTpePosition(meeting,{x:20,z:10},base);
 assert.ok(a.x>=30&&b.x<=198&&a.y>=52&&b.y<=236&&a.x<b.x&&a.y<b.y);
 const byTerminal={T1:['B2','B1','1F','2F','3F','4F','A12'],T2:['B2','B1','1F','2F','3F','4F','5F'],T3:['3F']};
 assert.deepEqual(terminalPlanFor('t1a'),{terminal:'T1',floor:'3F'});
 assert.deepEqual(terminalPlanFor('t1gates'),{terminal:'T1',floor:'3F'});
 for(const current of ['t1hall','tpe-t1-curb','tpe-t1-meet','tpe-t1-baggage'])assert.deepEqual(terminalPlanFor(current),{terminal:'T1',floor:'1F'});
 for(const current of ['dPier','gateWalk'])assert.deepEqual(terminalPlanFor(current),{terminal:'T2',floor:'3F'});
 assert.deepEqual(terminalPlanFor('tpe-arrival-2f'),{terminal:'T2',floor:'2F'});
 assert.deepEqual(terminalPlanFor('observation'),{terminal:'T2',floor:'5F'});
 assert.deepEqual(terminalPlanFor('north'),{terminal:'T3',floor:'3F'});
 for(const [current,room] of Object.entries(airport.rooms)){
  if(current==='forest'||current==='terminal')continue;
  const {terminal,floor}=terminalPlanFor(current);
  assert.ok(byTerminal[terminal]?.includes(floor),current);
  const bounds=room.bounds??extraBounds[current]??routeBounds[current];
  const position=room.spawn??{x:0,z:0};
  const map=renderTpeFloorplan(doc,{current,title:id=>id,position,bounds});
  const [,terms,floors,,chart]=map.children;
  const active=(nodes,key)=>nodes.find(n=>n.attrs['aria-pressed']==='true')?.attrs[key];
  assert.deepEqual(terms.children.map(n=>n.attrs['data-terminal']),['T1','T2','T3'],current);
  assert.equal(active(terms.children,'data-terminal'),terminal,current);
  assert.equal(active(floors.children,'data-level'),floor,current);
  const pins=all(chart,n=>n.attrs['data-player-marker']);
  assert.equal(pins.length,1,current);
  const svg=chart.children[0],view=svg.attrs.viewBox.split(' ').map(Number),[x,y,w,h]=view;
  const px=Number(pins[0].attrs.cx),py=Number(pins[0].attrs.cy);
  assert.ok(Number.isFinite(px)&&Number.isFinite(py)&&px>=x&&px<=x+w&&py>=y&&py<=y+h,current);
  if(terminal==='T1'&&floor==='1F'){
   assert.deepEqual(all(chart,n=>n.attrs['data-area']).map(n=>n.attrs['data-area']),['t1hall','tpe-t1-curb','tpe-t1-meet','tpe-t1-baggage']);
   assert.ok(!floors.children.some(n=>n.attrs['data-level']==='claim'));
  }
  const other=terms.children.find(n=>n.attrs['data-terminal']!==terminal);
  other.handlers.click();
  assert.equal(all(chart,n=>n.attrs['data-player-marker']).length,0,current+' selected other terminal');
  terms.children.find(n=>n.attrs['data-terminal']===terminal).handlers.click();
  assert.equal(all(chart,n=>n.attrs['data-player-marker']).length,1,current+' returned');
  const otherFloor=floors.children.find(n=>n.attrs['data-level']!==floor);
  if(otherFloor){otherFloor.handlers.click();assert.equal(all(chart,n=>n.attrs['data-player-marker']).length,0,current+' other floor');}
 }
});
