import test from 'node:test';
import assert from 'node:assert/strict';
import {drawTpe3fPlan,renderTpeFloorplan,terminalPlanFor,tpe3fPosition,usesTpe3fPlan} from '../airports/taoyuan-floorplan.js';
const doc={createElement(tag){return this.createElementNS('',tag)},createElementNS(_ns,tag){
 return {tag,children:[],attrs:{},handlers:{},append(...nodes){this.children.push(...nodes);},replaceChildren(...nodes){this.children=nodes;},
  setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,v){this.handlers[k]=v;}};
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
test('opens the current terminal and floor; browsing other plans never relocates the position marker',()=>{
 assert.deepEqual(terminalPlanFor('t1a'),{terminal:'T1',floor:'3F'});
 assert.deepEqual(terminalPlanFor('tpe-arrival-2f'),{terminal:'T2',floor:'2F'});
 assert.deepEqual(terminalPlanFor('observation'),{terminal:'T2',floor:'5F'});
 assert.deepEqual(terminalPlanFor('north'),{terminal:'T3',floor:'3F'});
 const map=renderTpeFloorplan(doc,{current:'tpe-arrival-2f',title:id=>id});
 const [,terminals,floors,chart]=map.children;
 assert.equal(terminals.children[1].attrs['aria-pressed'],'true');
 assert.equal(floors.children.find(n=>n.attrs['aria-pressed']==='true').attrs['data-level'],'2F');
 const original=chart.children[0].attrs['aria-label'];
 terminals.children[0].handlers.click();
 assert.equal(terminals.children[0].attrs['aria-pressed'],'true');
 assert.notEqual(chart.children[0].attrs['aria-label'],original);
 assert.equal(all(chart,n=>n.attrs['data-player-marker']).length,0);
 terminals.children[1].handlers.click();
 assert.equal(chart.children[0].attrs['aria-label'],original);
 floors.children.find(n=>n.attrs['data-level']==='5F').handlers.click();
 assert.equal(floors.children.find(n=>n.attrs['aria-pressed']==='true').attrs['data-level'],'5F');
 assert.equal(all(chart,n=>n.attrs['data-player-marker']).length,0);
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
 const [,terminals,floors,chart]=map.children;
 assert.deepEqual(terminals.children.map(n=>n.attrs['data-terminal']),['T1','T2','T3','dual']);
 assert.ok(floors.children.some(n=>n.attrs['data-level']==='3F'));
 assert.equal(all(chart,n=>n.attrs['data-store-zone']).length,3);
 assert.equal(all(map,n=>n.attrs['data-jump']).length,0);
 assert.equal(map.children.some(n=>n.className==='tpe-travel-shortcuts'),false);
 assert.equal(map.children.length,4,'only header, terminal tabs, floor tabs and drawing');
 assert.equal(all(map,n=>n.className==='tpe3f-note').length,0);
});
