import test from 'node:test';
import assert from 'node:assert/strict';
import {loadOnboardingStage,finishOnboardingCheckin,onboardingObjective,meetNewcomerGuide,mainQuestAnchor,newcomerGuide,taoyuanNewcomerGuide,tutorialCheckinStaff} from '../onboarding.js';
import {createKaohsiungAirport} from '../airports/kaohsiung.js';
import {hudAction} from '../hud-actions.js';
import {blankJourney,journeyEvent} from '../airports/khh-journey.js';

test('legacy airport onboarding stages are normalized without altering existing saves',()=>{
 for(const x of [null,{},[],42])assert.equal(loadOnboardingStage(x),'choose');
 const legacy={appearance:'female-city',coins:94,outfit:{bag:'sand-camera-bag'}};
 const before=structuredClone(legacy);
 assert.equal(loadOnboardingStage(legacy),'complete');
 assert.deepEqual(legacy,before);
 assert.equal(loadOnboardingStage({onboardingStage:'check-in'}),'check-in');
 assert.equal(loadOnboardingStage({onboardingStage:'choose',journey:{flight:'checked'}}),'complete');

});

test('after island arrival, KHH newcomer guide leads to the A-counter mission',()=>{
 const state={onboardingStage:'guide',profilePhase:'settled',appearance:'female-trip',coins:60,wardrobeOwned:['cloud-sneakers'],journey:blankJourney()};
 assert.match(onboardingObjective(state.onboardingStage,'khh-curb'),/新人指導員/);
 assert.equal(mainQuestAnchor('khh-curb','guide','new'),newcomerGuide);
 assert.equal(meetNewcomerGuide(state),true);
 assert.equal(meetNewcomerGuide(state),false);
 assert.match(onboardingObjective(state.onboardingStage,'khh-curb'),/玻璃門/);
 assert.match(onboardingObjective(state.onboardingStage,'khh-checkin'),/A 櫃/);
 assert.equal(onboardingObjective(state.onboardingStage,'khh-west'),null);
 const next=journeyEvent(state.journey,'checkin');
 assert.ok(next.changed);
 state.journey=next.journey;
 assert.equal(finishOnboardingCheckin(state),true);
 assert.equal(finishOnboardingCheckin(state),false);
 assert.equal(loadOnboardingStage(JSON.parse(JSON.stringify(state))),'complete');
 assert.equal(onboardingObjective(state.onboardingStage,'khh-checkin'),null);
 assert.equal(state.appearance,'female-trip');assert.equal(state.coins,60);assert.deepEqual(state.wardrobeOwned,['cloud-sneakers']);
});

test('guide stands beside the spawn, and the quest marker transfers to the real A-counter staff',()=>{
 const rooms=createKaohsiungAirport().rooms;
 const curb=rooms['khh-curb'];
 assert.ok(Math.hypot(curb.spawn.x-newcomerGuide.x,curb.spawn.z-newcomerGuide.z)<1.8);
 assert.ok(curb.points.includes(newcomerGuide));
 assert.equal(newcomerGuide.name,'林小獻');
 assert.equal(newcomerGuide.h,'林小獻 · 新人指導員');
 assert.equal(taoyuanNewcomerGuide.name,'林小獻');
 assert.ok(curb.crowd.some(n=>n.role==='airport'&&n.x===newcomerGuide.x&&n.z===newcomerGuide.z));
 assert.equal(hudAction(newcomerGuide),'互動');
 assert.equal(mainQuestAnchor('khh-curb','check-in','new'),null);
 assert.equal(mainQuestAnchor('khh-checkin','check-in','new'),tutorialCheckinStaff);
 assert.ok(rooms['khh-checkin'].crowd.some(n=>n.x===tutorialCheckinStaff.x&&n.z===tutorialCheckinStaff.z));
 assert.equal(mainQuestAnchor('khh-checkin','complete','checked-in'),null);
 assert.ok(mainQuestAnchor('khh-departure','complete','checked-in'));
 assert.ok(mainQuestAnchor('khh-departure','complete','screened'));
 assert.ok(mainQuestAnchor('khh-east','complete','cleared'));
});
