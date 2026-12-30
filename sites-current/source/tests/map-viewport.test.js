import test from 'node:test';
import assert from 'node:assert/strict';
import {fitMapBounds,mapCamera,zoomMap,panMap,mapTapAllowed,attachMapViewport,mapReadingScale} from '../engine/map-viewport.js';
const base={x:0,y:0,w:660,h:596};
test('fit is identical on desktop and mobile; zoom anchors the map and pan clamps to its bounds',()=>{
 const fit=mapCamera(base);
 assert.deepEqual(fit,{...base,scale:1});
 const at={x:.65,y:.3}, zoom=zoomMap(base,fit,2,at);
 assert.equal(zoom.x+zoom.w*at.x,fit.x+fit.w*at.x);
 assert.ok(Math.abs(zoom.y+zoom.h*at.y-fit.y-fit.h*at.y)<1e-8);
 assert.deepEqual(panMap(base,zoom,9999,9999),{x:0,y:0,w:330,h:298,scale:2});
 assert.deepEqual(panMap(base,zoom,-9999,-9999),{x:330,y:298,w:330,h:298,scale:2});
 assert.deepEqual(zoomMap(base,zoom,.1),fit);
 assert.equal(zoomMap(base,fit,99).scale,5);
});
test('drag suppresses click briefly but a deliberate later map jump is still allowed',()=>{
 assert.equal(mapTapAllowed(1000,1100),false);
 assert.equal(mapTapAllowed(1000,1301),true);
});
test('zoom controls and wheel change only viewBox; reset restores the original',()=>{
 function node(tag){
  return {tag,children:[],attrs:{},handlers:{},append(...items){this.children.push(...items)},setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]},addEventListener(k,v){this.handlers[k]=v},getBoundingClientRect(){return {left:0,top:0,width:660,height:596}}};
 }
 const doc={createElement:node},chart=node('div'),svg=node('svg');
 svg.setAttribute('viewBox','0 0 660 596');chart.append(svg);
 attachMapViewport(chart,svg,doc);
 const [minus,reset,plus]=chart.children[1].children;
 assert.equal(minus.disabled,true);
 plus.handlers.click();assert.notEqual(svg.attrs.viewBox,'0 0 660 596');
 svg.handlers.wheel({deltaY:-100,clientX:330,clientY:298,preventDefault(){}});
 const after=svg.attrs.viewBox; assert.notEqual(after,'0 0 660 596');
 reset.handlers.click();assert.equal(svg.attrs.viewBox,'0 0 660 596');
});

test('portrait viewport extends the visible canvas, never distorts the actual map',()=>{
 const fit=fitMapBounds(base,390/620);
 assert.equal(fit.w,base.w);
 assert.ok(fit.h>base.h);
 assert.ok(Math.abs(fit.y+fit.h/2-base.h/2)<1e-8);
 const zoom=zoomMap(fit,mapCamera(fit),2);
 assert.ok(zoom.h<fit.h);
 assert.equal(zoom.w,base.w/2);
});

test('phone reading zoom uses CSS pixels, preserves the player coordinate and can always restore the full map',()=>{
 for(const width of [320,390,430]){
  const b=fitMapBounds(base,width/590),z=mapReadingScale(b,width,590);
  const c=mapCamera(b,z,{x:82,y:330});
  const ratio=Math.min(width/c.w,590/c.h);
  assert.ok(ratio>=1.15);
  assert.ok(c.x<=82&&c.x+c.w>=82&&c.y<=330&&c.y+c.h>=330);
  assert.deepEqual(mapCamera(b),{...b,scale:1});
 }
 const callbacks=[];
 const prior=globalThis.ResizeObserver;
 globalThis.ResizeObserver=class{constructor(cb){callbacks.push(cb)}observe(){}disconnect(){}};
 try{
  function node(tag){
   return {tag,children:[],attrs:{},handlers:{},isConnected:true,style:{values:{},setProperty(k,v){this.values[k]=v}},append(...items){this.children.push(...items)},setAttribute(k,v){this.attrs[k]=v},getAttribute(k){return this.attrs[k]},addEventListener(k,v){this.handlers[k]=v},getBoundingClientRect(){return {left:0,top:0,width:390,height:590}}};
  }
  const doc={createElement:node},chart=node('div'),svg=node('svg');
  svg.setAttribute('viewBox','0 0 660 596');chart.append(svg);
  const viewport=attachMapViewport(chart,svg,doc,{mobile:true,position:{x:82,y:330}});
  callbacks[0]();
  assert.equal(chart.attrs['data-map-density'],'readable');assert.equal(chart.attrs['data-map-detail'],'true');
  const [minus,reset,plus,read]=chart.children.at(-1).children;
  assert.equal(reset.textContent,'全圖');assert.equal(read.textContent,'閱讀');
  const [x,y,w,h]=svg.attrs.viewBox.split(' ').map(Number);
  assert.ok(x<=82&&82<=x+w&&y<=330&&330<=y+h);
  reset.handlers.click();assert.equal(chart.attrs['data-map-density'],'overview');assert.equal(minus.disabled,true);
  read.handlers.click();assert.equal(chart.attrs['data-map-density'],'readable');
  viewport.focus({x:580,y:480});const [fx,fy,fw,fh]=svg.attrs.viewBox.split(' ').map(Number);
  assert.ok(fx<=580&&580<=fx+fw&&fy<=480&&480<=fy+fh);
 }finally{globalThis.ResizeObserver=prior;}
});
