import test from 'node:test';
import assert from 'node:assert/strict';
import {fitMapBounds,mapCamera,zoomMap,panMap,mapTapAllowed,attachMapViewport} from '../engine/map-viewport.js';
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
