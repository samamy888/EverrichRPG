import test from 'node:test';
import assert from 'node:assert/strict';
import {hudAction,interactionButtonText,interactionFeedbackVisible} from '../hud-actions.js';
test('mobile labels mirror the actual interaction, not walking gates',()=>{
 assert.equal(hudAction(null),null);
 assert.equal(hudAction({id:'passage'}),null);
 assert.equal(hudAction({id:'shop'}),'逛店');
 assert.equal(hudAction({id:'portal'},{mirrorOpen:true}),'看鏡子');
 assert.equal(hudAction({id:'portal'},{mirrorOpen:false}),'試香');
 assert.equal(hudAction({id:'escalator',target:'atriumDeck'}),'搭電扶梯上樓');
 assert.equal(hudAction({id:'escalator',target:'atrium'}),'搭電扶梯下樓');
 assert.equal(hudAction({id:'train'}),'搭機捷');
 assert.equal(hudAction({id:'khh-lookout'}),'賞機集章');
});
test('characters never put their names in the interaction button; tutorial and travel labels remain',()=>{
 const longName='非常非常非常長的玩家名字';
 assert.equal(hudAction({id:'traveler-talk',traveler:{name:longName}}),'互動');
 assert.equal(hudAction({id:'online-player-card',peer:{name:longName}}),'互動');
 assert.equal(hudAction({id:'khh-newcomer-guide',npcFoot:true,h:longName}),'互動');
 assert.equal(hudAction({id:'khh-help',npcFoot:{x:0,z:0},h:longName}),'互動');
 assert.equal(hudAction({id:'starter-task-guide'}),'接任務');
 assert.equal(hudAction({id:'starter-departure',npcFoot:true,boardReady:false}),'回報任務');
 assert.equal(hudAction({id:'starter-departure',npcFoot:true,boardReady:true}),'搭接駁車');
});

test('only actionable targets earn a compact prompt; lesson and MRT wording stay distinct',()=>{
 for(const point of [{id:'pillar',h:'花崗岩立柱'},{id:'constructor'},{id:'shop',interactive:false}]){
  assert.equal(hudAction(point),null);
 }
 const custom={id:'new-shop',shop:{key:'a'}};
 assert.equal(hudAction(custom),'逛店');
 assert.equal(hudAction({id:'new-task'},{scripted:true}),'互動');
 for(const id of ['fixture-seat','shop','online-player-card','tpe-game-screen']){
  const point={id};
  assert.equal(interactionButtonText(point,hudAction(point)),'互動');
 }
 assert.equal(interactionButtonText({id:'train'},'搭機捷'),'搭機捷');
 assert.equal(interactionButtonText({id:'starter-task-guide'},'接任務'),'接任務');
 assert.equal(interactionFeedbackVisible(),true);
 for(const status of ['dialog','coach','passage','ride','flightCut'])assert.equal(interactionFeedbackVisible({[status]:true}),false);
});
