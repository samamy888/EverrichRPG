import test from 'node:test';
import assert from 'node:assert/strict';
import {heldQuestItems} from '../quest-items.js';
import {journeyEvent} from '../airports/khh-journey.js';
import {expeditionEvent} from '../airports/sea-expedition.js';
import {catalogVisual} from '../item-catalog-ui.js';
test('a quest object is only carried from pickup to handover, even after reopening a save',()=>{
 const ids=s=>heldQuestItems(JSON.parse(JSON.stringify(s))).filter(i=>!i.id.endsWith('-pass')).map(i=>i.id);
 let journey={flight:'new',errand:'new'};
 let expedition={stage:'island',runs:0};
 assert.deepEqual(ids({journey,expedition}),[]);
 journey=journeyEvent(journey,'accept-tag').journey;
 assert.deepEqual(ids({journey,expedition}),['quest-luggage-tag']);
 expedition=expeditionEvent(expedition,'defeat').value;
 assert.deepEqual(ids({journey,expedition}),['quest-luggage-tag','quest-tide-stone']);
 journey=journeyEvent(journey,'return-tag').journey;
 for(const event of ['boardReturn','landKhh','descend','exitClaim']){
  expedition=expeditionEvent(expedition,event).value;
  assert.deepEqual(ids({journey,expedition}),['quest-tide-stone']);
 }
 expedition=expeditionEvent(expedition,'redeem').value;
 assert.deepEqual(ids({journey,expedition}),[]);
 assert.match(catalogVisual('quest-tide-stone').thumb,/^data:image\/svg\+xml,/);
});

test('A-counter check-in issues the real ER021 pass; status follows the journey and remains after use',()=>{
 const original={journey:{flight:'new'}};
 assert.ok(!heldQuestItems(original).some(i=>i.id==='quest-boarding-pass'));
 let journey=journeyEvent(original.journey,'checkin').journey;
 assert.match(heldQuestItems({journey})[0].hint,/待安檢/);
 journey=journeyEvent(journey,'screen').journey;
 assert.match(heldQuestItems({journey})[0].hint,/待證照查驗/);
 journey=journeyEvent(journey,'passport').journey;
 assert.match(heldQuestItems({journey})[0].hint,/可登機/);
 journey=journeyEvent(journey,'board').journey;
 assert.match(heldQuestItems({journey})[0].hint,/已使用/);
 assert.match(catalogVisual('quest-boarding-pass').description,/23 號登機門，座位 12A/);
 const back=heldQuestItems({expedition:{stage:'cabin-back',runs:0}}).find(i=>i.id==='quest-return-pass');
 assert.match(back.hint,/12A/);
 const used=heldQuestItems({expedition:{stage:'ready',runs:1}}).find(i=>i.id==='quest-return-pass');
 assert.match(used.hint,/已使用/);
});
