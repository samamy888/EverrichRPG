import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {rules,sampleBank,validateBank,makeFlight,answerFlight} from '../public/portal/flight-rules.mjs';
const create=()=>makeFlight(sampleBank,()=>.5);
test('correct answers increase speed and all correct flights lift off',()=>{let f=create();assert.equal(f.speed,rules.start);let old=f;f=answerFlight(f,f.questions[0].answer);assert.equal(f.speed,old.speed+rules.correct);while(!f.outcome)f=answerFlight(f,f.questions[f.index].answer);assert.equal(f.outcome,'success');assert.equal(f.answers.length,8);assert.equal(answerFlight(f,0),f)});
test('wrong answers slow the plane and repeated mistakes stop it',()=>{let f=create();const q=f.questions[0];f=answerFlight(f,(q.answer+1)%q.options.length);assert.equal(f.speed,rules.start-rules.wrong);while(!f.outcome){const q=f.questions[f.index];f=answerFlight(f,(q.answer+1)%q.options.length)}assert.equal(f.outcome,'stalled');assert.ok(f.answers.length<8)});
test('mixed answers that finish below threshold fail at runway end',()=>{let f=create();for(let i=0;i<8;i++){const q=f.questions[f.index];f=answerFlight(f,i%2===0?q.answer:(q.answer+1)%q.options.length)}assert.equal(f.outcome,'short');assert.equal(f.answers.length,8);assert.ok(f.speed<rules.takeoff)});
test('timeout counts as a mistake, invalid choice does not advance',()=>{const f=create();assert.equal(answerFlight(f,99),f);const f2=answerFlight(f,null);assert.equal(f2.speed,rules.start-rules.timeout);assert.equal(f2.answers[0].choice,null)});
test('question bank import handles separate sources, 2 or 3 answers and avoids malformed records',()=>{const q={question:'test',options:['A','B'],answer:0,explanation:'sample',source:'doc'};assert.equal(validateBank({questions:Array(8).fill(q)}).length,8);assert.throws(()=>validateBank([q]));assert.throws(()=>validateBank(Array(8).fill({...q,answer:3})));assert.throws(()=>validateBank(Array(8).fill({...q,source:''})));assert.equal(validateBank(JSON.parse(readFileSync(new URL('../public/portal/example-bank.json',import.meta.url)))).length,8)});
test('lobby offers both games while airport keeps original game entry and save key',()=>{const home=readFileSync(new URL('../index.html',import.meta.url),'utf8');assert.match(home,/href=".\/airport.html"/);assert.match(home,/href=".\/knowledge.html"/);const airport=readFileSync(new URL('../airport.html',import.meta.url),'utf8');assert.match(airport,/src=".\/game.js"/);assert.match(airport,/回遊戲大廳/);const game=readFileSync(new URL('../game.js',import.meta.url),'utf8');assert.match(game,/everrich-webgpu-demo-v1/);});

import {runway,laneCenter,gateSelection,nextGate,freshRunway,prepareNextGate,recenterRunway,advancePassedGate,gateCleared,gateTailClearance} from '../public/portal/runway-motion.mjs';
test('all two and three lane gate centers resolve to distinct answers and gaps miss',()=>{
 for(const n of [2,3])for(let i=0;i<n;i++)assert.equal(gateSelection(laneCenter(i,n),n),i);
 assert.equal(gateSelection(0,2),null);assert.equal(gateSelection(1/3,3),null);
});
test('player steers continuously, forward and back, without choosing until crossing',()=>{
 let s=freshRunway();
 for(let i=0;i<10;i++)s=nextGate(s,{x:-1,y:-1,dt:.04,speed:100,count:3});
 assert.ok(s.x<-.45);assert.ok(s.depth<runway.centerDepth);assert.equal(s.crossed,false);
 for(let i=0;i<20;i++)s=nextGate(s,{x:1,y:1,dt:.04,speed:100,count:3});
 assert.ok(s.x>.45);assert.ok(s.depth>runway.centerDepth);assert.equal(s.crossed,false);
});
test('approaching gate resolves the actual lane at crossing, not at keydown',()=>{
 for(let i=0;i<3;i++){let s={...freshRunway(),x:laneCenter(i,3)};let hit=0;
  for(let frame=0;frame<500;frame++){s=nextGate(s,{dt:.03,speed:220,count:3});if(s.crossed){assert.equal(s.choice,i);hit++}}
  assert.equal(hit,1);
 }
 let gap={...freshRunway(),x:1/3,gate:.769};
 gap=nextGate(gap,{dt:.05,speed:320,count:3});assert.equal(gap.crossed,true);assert.equal(gap.choice,null);
});
test('faster flight reaches the doors sooner and uses same rule under variable frame times',()=>{
 const count=3;
 const time=speed=>{let s=freshRunway(),elapsed=0;while(!s.crossed&&elapsed<25){s=nextGate(s,{dt:.016,speed,count});elapsed+=.016}assert.equal(s.choice,1);return elapsed};
 assert.ok(time(260)<time(100));assert.ok(time(100)>5&&time(100)<5.4);
});
test('game renders noninteractive signage; only swept crossing calls answer',()=>{
 const script=readFileSync(new URL('../public/portal/flight.mjs',import.meta.url),'utf8');
 assert.match(script,/if\(motion.crossed\)answer\(motion.choice\)/);assert.doesNotMatch(script,/addEventListener\('click',\(\)=>answer/);assert.match(script,/keydown/);assert.match(script,/pointermove/);
});

import {securityBank,securityGuide} from '../public/portal/security-bank.mjs';
test('security bank has curated unique source-linked workplace questions spanning all three themes',()=>{
 const bank=validateBank(securityBank);assert.equal(bank.length,27);assert.equal(new Set(bank.map(q=>q.question)).size,27);
 assert.deepEqual(new Set(bank.map(q=>q.category)),new Set(['帳號與權限','設備與資料','資安意識']));
 for(const q of bank){assert.ok(q.sourceUrl.startsWith(securityGuide+'#page='));assert.match(q.source,/資通安全署/);assert.ok(q.options[q.answer]);assert.ok(q.explanation)}
 for(let i=0;i<25;i++){const f=makeFlight(bank);assert.equal(f.questions.length,8);assert.equal(new Set(f.questions.map(q=>q.question)).size,8);assert.equal(new Set(f.questions.map(q=>q.category)).size,3);for(const q of f.questions)assert.equal(q.options[q.answer],bank.find(a=>a.question===q.question).options[bank.find(a=>a.question===q.question).answer]);}
});
test('optional custom source links are limited to HTTPS and original legacy imports still work',()=>{
 const unsafe=validateBank(Array(8).fill({...sampleBank[0],sourceUrl:'javascript:alert(1)'}));assert.equal(unsafe[0].sourceUrl,undefined);
 const publicSource=validateBank(Array(8).fill({...sampleBank[0],sourceUrl:'https://example.com/guide#page=4'}));assert.equal(publicSource[0].sourceUrl,'https://example.com/guide#page=4')
});

import {movementKey,tapMotion} from '../public/portal/runway-motion.mjs';
test('WASD remains usable with Chinese IME and short key taps, plus arrow fallback',()=>{
 assert.equal(movementKey({key:'Process',code:'KeyW'}),'w');
 assert.equal(movementKey({key:'Unidentified',code:'KeyD'}),'d');
 assert.equal(movementKey({key:'A',code:'KeyA'}),'a');assert.equal(movementKey({key:'ArrowLeft'}),'arrowleft');
 assert.equal(movementKey({key:'a',code:'KeyZ'}),'a');assert.equal(movementKey({key:'Enter'}),null);
 assert.ok(tapMotion(freshRunway(),'d').x>0);assert.ok(tapMotion(freshRunway(),'w').depth<runway.centerDepth);
});
test('main portal entry points use revision-pinned modules and styles; worker prevents stale cache',()=>{
 const html=readFileSync(new URL('../public/knowledge.html',import.meta.url),'utf8'),script=readFileSync(new URL('../public/portal/flight.mjs',import.meta.url),'utf8'),worker=readFileSync(new URL('../scripts/build-sites-worker.mjs',import.meta.url),'utf8');
 assert.match(html,/flight\.css\?v=212/);assert.match(html,/flight\.mjs\?v=212/);assert.match(script,/runway-motion\.mjs\?v=212/);assert.match(worker,/path\.startsWith\('\/portal\/'\)\?'no-cache, must-revalidate'/);
});
import {gateSeconds,secondsUntilGate} from '../public/portal/runway-motion.mjs';
import {aircraftPolygonCount,worldPosition,projectWorld,gateGeometry,gateOpening,aircraftWingspan,gatePassOpacity,sceneryTiles,roadScrollCycle,clipRunwayNear,drawRunway3D} from '../public/portal/runway-scene.mjs';
test('round progression shortens actual gate crossing time from five seconds to about three',()=>{
 for(const speed of [72,100,324]){
  let previous=Infinity;
  for(let index=0;index<8;index++){
   let s=freshRunway(),elapsed=0;while(!s.crossed&&elapsed<8){s=nextGate(s,{dt:.01,speed,count:3,index});elapsed+=.01}
   assert.ok(Math.abs(elapsed-gateSeconds(speed,index))<.02);assert.ok(elapsed<previous);previous=elapsed;
  }
 }
 assert.ok(gateSeconds(100,0)>=5&&gateSeconds(100,7)<3.1);assert.equal(secondsUntilGate({...freshRunway(),gate:.8},100,0),0)
});
test('polygon aircraft has real 3D mesh and gates share crossing world coordinates',()=>{
 assert.ok(aircraftPolygonCount>200);
 const pos=worldPosition({x:.5,depth:.77,gate:.77});assert.equal(pos.x,4.5);assert.equal(pos.z,pos.gateZ);
 for(const [w,h] of [[940,600],[375,575]]){
  const near=projectWorld([0,1,0],w,h),far=projectWorld([0,1,-25],w,h),upper=projectWorld([0,3,0],w,h);
  assert.ok(near.depth<far.depth);assert.ok(near.y>upper.y);assert.ok(near.x===w/2);
  assert.ok(projectWorld([3,1,0],w,h).x>near.x);
 }
});

test('W flies through an answer gate before passive crossing; no front wall on successive rounds',()=>{
 let state=freshRunway();
 for(let index=0;index<8;index++){
  state=prepareNextGate(state);state.x=laneCenter(1,3);
  let elapsed=0;
  while(!state.crossed&&elapsed<6){state=nextGate(state,{y:-1,dt:.01,speed:100,count:3,index});elapsed+=.01}
  assert.ok(state.crossed,'round '+index+' must cross');assert.equal(state.choice,1);assert.ok(elapsed<2);
  assert.ok(state.depth<.68,'aircraft passes former front wall');
  const distance=state.depth-state.gate;const moved=recenterRunway(state,.08);
  assert.ok(Math.abs((moved.depth-moved.gate)-distance)<1e-10);
  for(let i=0;i<80;i++){state=nextGate(state,{y:-1,dt:.01,speed:100,count:3,index});state=recenterRunway(state,.01)}
 }
});
test('S makes room to steer but cannot stall gate progression indefinitely; no visible countdown',()=>{
 let state=freshRunway(),elapsed=0;
 while(!state.crossed&&elapsed<10){state=nextGate(state,{y:1,dt:.01,speed:100,count:3});elapsed+=.01}
 assert.ok(state.crossed);assert.ok(elapsed>5.2&&elapsed<7);
 const html=readFileSync(new URL('../public/knowledge.html',import.meta.url),'utf8');
 assert.doesNotMatch(html,/id="timer"|id="timeFill"|距離答案門剩餘秒數/);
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
test('tail transit is monotonic even holding S immediately after scoring; next row waits for full clearance',()=>{
 let state={...freshRunway(),gate:runway.centerDepth};
 for(let i=0;i<80;i++){
  const old=state.gate-state.depth;
  state=advancePassedGate(state,{y:1,dt:.01,speed:100,count:3});
  assert.ok(state.gate-state.depth>=old);assert.equal(state.crossed,false);
  if(gateCleared(state))state=recenterRunway(state,.01);
 }
 assert.ok(gateCleared(state));assert.ok(state.gate-state.depth>=gateTailClearance);
 const next=prepareNextGate(state);assert.ok(next.depth-next.gate>.5);
 const app=readFileSync(new URL('../public/portal/flight.mjs',import.meta.url),'utf8');
 assert.match(app,/feedbackTime>=\.80&&gateCleared\(motion\)/);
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

import {drawLobbyCover} from '../public/portal/lobby-cover.mjs';
test('new lobby thumbnail renders actual polygon runway scene using same game renderer',()=>{
 const home=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(home,/canvas id="runwayCover"/);
 assert.match(home,/lobby-cover\.mjs\?v=212/);
 assert.doesNotMatch(home,/夕陽跑道|<svg/);
 assert.doesNotMatch(home,/class="traveler|characters\/full/);
 let faces=0;const ctx={globalAlpha:1,createLinearGradient:()=>({addColorStop(){}}),fillRect(){},beginPath(){},lineTo(){},moveTo(){},closePath(){},fill(){faces++},stroke(){},fillText(){}};
 assert.equal(drawLobbyCover({width:1200,height:720,getContext:()=>ctx}),true);
 assert.ok(faces>100);
});
