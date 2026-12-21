import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cameraTravel,recordStarterPractice,starterPracticeStatus,starterTurnReached,starterReview,spotlightLesson} from '../starter-practice.js';
import {readStarterProfile} from '../starter-profile.js';
import {dragShopView,baseShopView} from '../airports/kaohsiung-shop-camera.js';
import {firstPersonFromFacing,turnFirstPerson} from '../engine/first-person-camera.js';

test('island gives the next actionable hint on both input modes and remembers progress through reload',()=>{
 let state={profilePhase:'training',starterPractice:0};
 assert.match(starterPracticeStatus(state.starterPractice).text,/WASD/);
 assert.match(starterPracticeStatus(state.starterPractice,true).text,/左下搖桿/);
 assert.equal(recordStarterPractice(state,'bag'),false);
 assert.equal(recordStarterPractice(state,'bogus'),false);
 assert.equal(recordStarterPractice(state,'move'),true);
 assert.equal(recordStarterPractice(state,'move'),false);
 state=readStarterProfile(JSON.parse(JSON.stringify(state)));
 assert.equal(state.profilePhase,'training');
 assert.deepEqual(starterPracticeStatus(state.starterPractice),{id:'perspective',complete:1,total:7,text:'切到第一人稱：按 P 或點「切到第一人稱」'});
 assert.equal(recordStarterPractice(state,'perspective'),true);
 assert.equal(starterPracticeStatus(state.starterPractice).id,'camera');
 assert.equal(recordStarterPractice(state,'third'),false);
 assert.match(starterPracticeStatus(state.starterPractice,true).text,/第一人稱.*右側的鏡頭搖桿/);
 assert.equal(recordStarterPractice(state,'camera'),true);
 assert.equal(starterPracticeStatus(state.starterPractice).id,'third');
 assert.equal(recordStarterPractice(state,'third'),true);
 // v1.14 users who already switched back only need the newly placed lesson.
 const legacy={profilePhase:'training',starterPractice:19};
 assert.equal(starterPracticeStatus(legacy.starterPractice).id,'camera');
 assert.equal(recordStarterPractice(legacy,'camera'),true);
 assert.equal(starterPracticeStatus(legacy.starterPractice).id,'bag');
 assert.equal(recordStarterPractice(state,'bag'),true);
 assert.match(starterPracticeStatus(state.starterPractice,true).text,/！.*站牌/);
 assert.equal(recordStarterPractice(state,'accept'),true);
 assert.match(starterPracticeStatus(state.starterPractice,true).text,/？.*接駁車/);
 assert.equal(recordStarterPractice(state,'turnin'),true);
 assert.match(starterPracticeStatus(state.starterPractice,true).text,/接駁車.*搭接駁車/);
 assert.equal(recordStarterPractice({profilePhase:'settled'},'camera'),false);
});
test('measuring camera practice works with both cameras and across the angle seam',()=>{
 const orbit=baseShopView('starter-island'),eye=firstPersonFromFacing(0);
 assert.equal(cameraTravel(orbit,orbit),0);
 assert.ok(cameraTravel(orbit,dragShopView(orbit,0,1,.05))>0);
 assert.ok(cameraTravel(eye,turnFirstPerson(eye,1,0,.05))>0);
 assert.ok(cameraTravel(eye,turnFirstPerson(eye,0,1,.05))>0);
 assert.ok(cameraTravel({yaw:3.13},{yaw:-3.13})<.03);
});
test('runtime practice is attached to actual input effects and departure is gated by the island stop',()=>{
 const js=readFileSync(new URL('../game.js',import.meta.url),'utf8');
 assert.match(js,/starterWalk\+=walkDistance.*practice\('move'\)/);
 assert.match(js,/advanceStarterLook\(starterLookPractice,before,eyeLook,dt\)/);
 assert.match(js,/if\(starterLookPractice.ready\)practice\('camera'\)/);
 assert.match(js,/practice\(firstPerson\?'perspective':'third'\)/);
 assert.match(js,/onOpenBag:beginStarterBagVisit/);
 assert.match(js,/function beginStarterBagVisit\(\)\{[^}]*coach\.stop\(\)/);
 assert.match(js,/function finishStarterBagLesson\(\)\{[^}]*recordStarterPractice\(state,'bag'\)/);
 assert.match(js,/onFinishBagTutorial:currentStarterLesson\(\)==='bag'\?finishStarterBagLesson:null/);
 assert.match(js,/addEventListener\('close',.*endStarterBagVisit\(\)/);
 assert.doesNotMatch(js.match(/function endStarterBagVisit\(\)\{[^}]+\}/)[0],/recordStarterPractice/);
 assert.match(js,/if\(!trainingOnIsland\(\)\|\|!atStarterStop\(playerPos\)\|\|starterQuestStage\(state.starterPractice\)!=='done'\)return;/);
 assert.match(js,/departStarterProfile\(state,airport.id,starterAirports,\{atStop:atStarterStop\(playerPos\)\}\)/);
});

test('desktop target accepts only its keys; touch prompts and explanations never mention them',async()=>{
 const {coachKeyAllowed,starterCoachCopy,spotlightRect}=await import('../starter-coach.js');
 assert.equal(coachKeyAllowed('move','target',false,'W'),true);
 assert.equal(coachKeyAllowed('move','target',false,'p'),false);
 assert.equal(coachKeyAllowed('move','explain',false,'w'),false);
 assert.equal(coachKeyAllowed('perspective','target',false,'P'),true);
 assert.equal(coachKeyAllowed('perspective','target',true,'p'),false);
 assert.equal(coachKeyAllowed('camera','target',false,'r'),false);
 for(const id of ['move','perspective','third','camera','bag','accept','turnin']){
  const copy=starterCoachCopy(id,true);
  assert.doesNotMatch(copy.prompt+copy.explain,/[A-Za-z]/);
  assert.doesNotMatch(copy.prompt,/畫面換成|用來|查看|就能/);
 }
 assert.deepEqual(spotlightRect({left:3,top:4,right:89,bottom:59},90,60),{x:0,y:0,w:90,h:60,right:90,bottom:60});
});


test('camera practice measures real travel from the original view, not repeated tiny movements',()=>{
 const base=baseShopView('starter-island');
 assert.equal(starterTurnReached(base,dragShopView(base,0,0,.5)),false);
 assert.equal(starterTurnReached(base,dragShopView(base,1,0,.08)),false);
 assert.equal(starterTurnReached(base,dragShopView(base,1,0,.16)),true);
 assert.equal(starterTurnReached(base,dragShopView(base,0,1,.16)),true);
 assert.equal(starterTurnReached({...base,yaw:3.13},{...base,yaw:-3.13}),false);
});
test('only the introduction to the controls is spotlighted; review does not mutate saves',()=>{
 assert.deepEqual(['move','perspective','third','camera','bag','accept','turnin'].filter(spotlightLesson),['move','perspective','third','bag']);
 const mobile=starterReview(true),desktop=starterReview(false);
 assert.equal(desktop.length,8);assert.equal(mobile.length,8);
 assert.doesNotMatch(mobile.map(x=>x.text).join(' '),/[A-Z]/);
 assert.match(desktop.at(-1).text,/桃園或高雄/);
});

test('first-person practice stays unmasked and advances only when the player switches back',async()=>{
 const {starterCoachTarget,starterCoachExplains,starterViewHint,starterPracticeStatus,recordStarterPractice}=await import('../starter-practice.js');
 const state={profilePhase:'training',starterPractice:1};
 assert.ok(starterCoachTarget('perspective',false));
 assert.equal(starterCoachExplains('perspective'),false);
 assert.ok(recordStarterPractice(state,'perspective'));
 assert.equal(starterPracticeStatus(state.starterPractice).id,'camera');
 assert.equal(starterCoachTarget('camera',true),false);
 assert.ok(recordStarterPractice(state,'camera'));
 assert.equal(starterPracticeStatus(state.starterPractice).id,'third');
 assert.equal(starterCoachTarget('third',true),false);
 assert.match(starterViewHint('third',true,false),/準備好了再按 P/);
 assert.match(starterViewHint('third',true,true),/準備好了再點/);
 assert.equal(starterCoachTarget('third',false),true);
 assert.equal(starterCoachExplains('third'),true);
 assert.ok(recordStarterPractice(state,'third'));
 assert.equal(starterPracticeStatus(state.starterPractice).id,'bag');
});

test('the open tutorial backpack has only one instruction and lets players browse',async()=>{
 const {readFileSync}=await import('node:fs');
 const menu=readFileSync(new URL('../character-menu.js',import.meta.url),'utf8');
 assert.doesNotMatch(menu,/starter-bag-note/);
 assert.equal(menu.match(/關閉背包，繼續教學/g)?.length,1);
 const game=readFileSync(new URL('../game.js',import.meta.url),'utf8');
 assert.match(game,/if\(id!=='camera'\)clearInput\(\)/);
 assert.match(game,/if\(lesson==='third'&&!firstPerson\)syncStarterCoach\(\)/);
});

test('return button lights only once first-person practice is ready, without a spotlight',async()=>{
 const {starterReturnReady,starterCoachTarget}=await import('../starter-practice.js');
 assert.equal(starterReturnReady('camera',true),false);
 assert.equal(starterReturnReady('third',true),true);
 assert.equal(starterCoachTarget('third',true),false);
 assert.equal(starterReturnReady('third',false),false);
 assert.equal(starterReturnReady('bag',false),false);
 assert.equal(starterReturnReady(null,true),false);
});

test('the camera stick rim and knob light first; real turning switches the cue to the return button only',async()=>{
 const {applyStarterCameraCue,starterTurnGoal}=await import('../starter-practice.js');
 const attr=()=>({names:new Set(),toggleAttribute(key,on){if(on)this.names.add(key);else this.names.delete(key);}});
 const stick=attr(),knob=attr(),button=attr(),state={profilePhase:'training',starterPractice:1};
 const paint=first=>applyStarterCameraCue(starterPracticeStatus(state.starterPractice).id,first,stick,knob,button);
 assert.equal(paint(false),null);
 assert.equal(stick.names.size,0);assert.equal(knob.names.size,0);
 assert.equal(recordStarterPractice(state,'perspective'),true);
 assert.equal(paint(true),'look');
 assert.deepEqual([...stick.names],['data-tutorial-look']);assert.deepEqual([...knob.names],['data-tutorial-look']);assert.equal(button.names.size,0);
 assert.equal(starterTurnReached({yaw:0},{yaw:starterTurnGoal/2}),false);
 assert.equal(paint(true),'look');
 assert.equal(starterTurnReached({yaw:0},{yaw:starterTurnGoal+.01}),true);
 assert.equal(recordStarterPractice(state,'camera'),true);
 assert.equal(paint(true),'return');
 assert.equal(stick.names.size,0);assert.equal(knob.names.size,0);assert.deepEqual([...button.names],['data-tutorial-return']);
 assert.equal(paint(false),null);
 assert.equal(stick.names.size,0);assert.equal(knob.names.size,0);
 assert.equal(button.names.size,0);
});

test('camera return cue waits for deliberate looking, not idle time or a single movement',async()=>{
 const {advanceStarterLook}=await import('../starter-practice.js');
 const eye=firstPersonFromFacing(.3);
 let camera=eye;
 let progress=advanceStarterLook(null,eye,eye,5);
 assert.equal(progress.activeSeconds,0);
 assert.equal(progress.ready,false);
 for(let i=0;i<24;i++){
  const next=turnFirstPerson(camera,1,0,1/60);
  progress=advanceStarterLook(progress,camera,next,1/60);
  camera=next;
  assert.equal(progress.ready,false);
 }
 const next=turnFirstPerson(camera,1,0,.15);
 assert.equal(advanceStarterLook(progress,camera,next,.15).ready,true);
 const jitter=advanceStarterLook({origin:eye,activeSeconds:1},eye,{...eye,yaw:eye.yaw+.01},.025);
 assert.equal(jitter.ready,false);
});
