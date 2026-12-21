import test from 'node:test';
import assert from 'node:assert/strict';
import {canMapTravel,renderWorldMap} from '../world-map.js';
import {linksFor} from '../airport-world.js';
const doc={
 createElement(tag){return this.createElementNS('',tag);},
 createElementNS(_ns,tag){return {tag,children:[],attrs:{},events:{},append(...kids){this.children.push(...kids);},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,fn){this.events[k]=fn;}}}
};
const event=(key='')=>({key,preventDefault(){},stopPropagation(){}});
test('public regions travel directly, private fiction unlocks only after discovery',()=>{
 assert.equal(canMapTravel('north',{current:'terminal'}),true);
 assert.equal(canMapTravel('t1a',{current:'terminal',previous:true}),false);
 assert.equal(canMapTravel('terminal',{current:'terminal'}),false);
 assert.equal(canMapTravel('forest',{current:'terminal'}),false);
 assert.equal(canMapTravel('forest',{current:'terminal',forestKnown:true}),true);
 assert.equal(canMapTravel('unknown',{current:'terminal'}),false);
});
test('map nodes respond once to pointer or keyboard, not repeated keypress or hidden areas',()=>{
 const calls=[], opts={current:'plaza',linksFor,title:id=>id,onTravel:id=>calls.push(id)};
 const n=renderWorldMap(doc,opts).children[0].children.filter(x=>x.attrs['data-zone']);
 const get=id=>n.find(x=>x.attrs['data-zone']===id);
 assert.equal(get('plaza').attrs['aria-current'],'location');
 assert.equal(get('forest').attrs.role,undefined);
 assert.equal(get('forest').events.click,undefined);
 assert.equal(get('north').attrs.role,'button');
 get('north').events.click(event());
 get('t1a').events.keydown(event('Enter'));
 get('garden').events.keydown(event(' '));
 get('t2hall').events.keydown({...event('Enter'),repeat:true});
 assert.deepEqual(calls,['north','t1a','garden']);
});

test('compact Taoyuan map has one location line and a working network button without teleport links',()=>{
 let zoom=0;
 const map=renderWorldMap(doc,{current:'plaza',linksFor,title:id=>id==='plaza'?'二航 3F 下車區':id,compactHeading:'桃園航廈地圖',onZoomOut:()=>zoom++});
 const [header,svg]=map.children;
 assert.equal(header.children[0].children[0].textContent,'桃園航廈地圖');
 assert.match(header.children[0].children[1].textContent,/二航 3F 下車區/);
 assert.equal(header.children[0].children[1].attrs.id,'terminalMapLocation');
 assert.equal(header.children[1].textContent,'台灣機場地圖');
 header.children[1].events.click();assert.equal(zoom,1);
 assert.equal(map.children.some(x=>x.className==='wm-caption'),false);
 assert.ok(svg.children.find(x=>x.attrs['data-zone']==='plaza').children.some(x=>x.attrs.class==='wm-pin'));
 assert.equal(svg.children.some(x=>x.attrs.role==='button'),false);
});
