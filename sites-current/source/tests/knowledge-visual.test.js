import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {warmupRevision} from '../public/portal/lobby-warmup.mjs';
import {runway,nextGate,freshRunway} from '../public/portal/runway-motion.mjs';
import {drawLobbyCover} from '../public/portal/lobby-cover.mjs';
import {aircraftPolygonCount,worldPosition,projectWorld,gateGeometry,gateOpening,aircraftWingspan,gatePassOpacity,sceneryTiles,roadScrollCycle,clipRunwayNear,drawRunway3D} from '../public/portal/runway-scene.mjs';

test('polygon aircraft has real 3D mesh and gates share crossing world coordinates',()=>{
 assert.ok(aircraftPolygonCount>200);
 const pos=worldPosition({x:.5,depth:.77,gate:.77});assert.equal(pos.x,4.5);assert.equal(pos.z,pos.gateZ);
 for(const [w,h] of [[940,600],[375,575]]){
  const near=projectWorld([0,1,0],w,h),far=projectWorld([0,1,-25],w,h),upper=projectWorld([0,3,0],w,h);
  assert.ok(near.depth<far.depth);assert.ok(near.y>upper.y);assert.ok(near.x===w/2);
  assert.ok(projectWorld([3,1,0],w,h).x>near.x);
 }
});

test('fixed runway camera: S brings plane toward screen without translating world landmarks',()=>{
 const imageSize=[1363,936],initial=freshRunway();
 let rear=initial;for(let i=0;i<50;i++)rear=nextGate(rear,{y:1,dt:.01,speed:100,count:3});
 const a=worldPosition(initial),b=worldPosition(rear);
 assert.ok(b.z>a.z);
 // Aircraft center moves downward and grows nearer after S.
 const before=projectWorld([a.x,1,a.z],...imageSize),after=projectWorld([b.x,1,b.z],...imageSize);
 assert.ok(after.y>before.y+30);assert.ok(after.depth<before.depth);
 const scene=readFileSync(new URL('../public/portal/runway-scene.mjs',import.meta.url),'utf8');
 assert.match(scene,/const proj=p=>projectWorld\(p,width,height\)/);
 assert.doesNotMatch(scene,/cameraFollow/);
 // At the rear and either side, the outer wing remains in the viewport.
 for(const [w,h] of [[1363,936],[940,600],[375,575]])for(const side of [-1,1]){
  const wing=projectWorld([side*(runway.maxX*9+2.85),.8,b.z+.61],w,h);
  assert.ok(wing.x>=0&&wing.x<=w&&wing.y>=0&&wing.y<=h,JSON.stringify({w,h,wing}));
 }
});

test('all answer gates have a clear aperture wider than the aircraft and fade before nose contact',()=>{
 for(const count of [2,3])assert.ok(gateOpening(count)>aircraftWingspan+.2);
 assert.equal(gatePassOpacity(10,'question'),1);
 assert.ok(gatePassOpacity(5,'question')>0&&gatePassOpacity(5,'question')<1);
 assert.equal(gatePassOpacity(gateGeometry.nose+gateGeometry.gateThickness,'question'),0);
 assert.equal(gatePassOpacity(-1,'feedback'),0);
 const scene=readFileSync(new URL('../public/portal/runway-scene.mjs',import.meta.url),'utf8');
 assert.doesNotMatch(scene,/c\+'35'/);
});

test('side model types and positions are continuous across both scroll wraps, with soft visibility edges',()=>{
 for(const boundary of [25,50,100,175,350,roadScrollCycle]){
  const old=sceneryTiles(boundary-.001),next=sceneryTiles(boundary+.001);
  // Mid-range (fully visible) models must have an identical type at
  // essentially the same world coordinate on the following frame.
  for(const tile of old.filter(t=>t.opacity>.99)){
   assert.ok(next.some(n=>n.kind===tile.kind&&Math.abs(n.z-tile.z)<.01),JSON.stringify({boundary,tile,next}));
  }
 }
 assert.equal(roadScrollCycle%7,0);assert.equal((roadScrollCycle*.5)%50,0);
 assert.ok(sceneryTiles(0).some(t=>t.opacity>0&&t.opacity<1));
});

test('a partly near-clipped wall is clipped instead of flashing away',()=>{
 const face=[[-12,0,14],[-12,0,24],[-12,4,24],[-12,4,14]];
 const clipped=clipRunwayNear(face);assert.ok(clipped.length>=3);
 for(const p of clipped)assert.ok(projectWorld(p,940,600).depth>=.35-1e-8);
 assert.equal(clipRunwayNear([[0,0,40],[1,0,40],[1,1,40]]).length,0);
});

test('successive frames around scenery wrap draw finite points and bounded opacity',()=>{
 const ctx={globalAlpha:1,createLinearGradient:()=>({addColorStop(){}}),fillRect(){},beginPath(){},lineTo(x,y){assert.ok(Number.isFinite(x)&&Number.isFinite(y))},moveTo(x,y){this.lineTo(x,y)},closePath(){},fill(){assert.ok(this.globalAlpha>=0&&this.globalAlpha<=1)},stroke(){},fillText(){}};
 for(const offset of [0,99.95,99.99,100.01,100.05,699.99,700.01]){
  drawRunway3D(ctx,940,600,{motion:freshRunway(),phase:'intro',flight:null,roadOffset:offset});assert.equal(ctx.globalAlpha,1);
 }
});

test('new lobby thumbnail renders actual polygon runway scene using same game renderer',()=>{
 const home=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(home,/canvas id="runwayCover"/);
 assert.match(home,new RegExp(String.raw`lobby-cover\.mjs\?v=${warmupRevision}(?![0-9])`));
 assert.doesNotMatch(home,/夕陽跑道|<svg/);
 assert.doesNotMatch(home,/class="traveler|characters\/full/);
 let faces=0;const ctx={globalAlpha:1,createLinearGradient:()=>({addColorStop(){}}),fillRect(){},beginPath(){},lineTo(){},moveTo(){},closePath(){},fill(){faces++},stroke(){},fillText(){}};
 assert.equal(drawLobbyCover({width:1200,height:720,getContext:()=>ctx}),true);
 assert.ok(faces>100);
});
