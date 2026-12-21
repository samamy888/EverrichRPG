// The tutorial is separate from the flight journey: existing saves never have
// their appearance, travel money, or flight progress changed on migration.
import {looks} from './character-looks.js';
import {checkinX,checkinZ} from './airports/kaohsiung-checkin-size.js';
import {departureHub,departureStaff} from './airports/kaohsiung-departure.js';
import {gateToWing} from './airports/kaohsiung-gates.js';

const newcomerName='林小獻';
export const newcomerGuide=Object.freeze({id:'khh-newcomer-guide',name:newcomerName,npcFoot:true,x:1.94,z:.12,yaw:-.94,radius:1.50,h:newcomerName+' · 新人指導員'});
export const tutorialCheckinStaff=Object.freeze({x:checkinX(-6.03),z:checkinZ(-1.27)});
export const taoyuanNewcomerGuide=Object.freeze({id:'tpe-newcomer-guide',name:newcomerName,npcFoot:true,x:3.43,z:.73,yaw:-1.02,radius:1.45,h:newcomerName+' · 新人指導員'});
const gateStaff=gateToWing('khh-east',{x:1.58,z:-5.44},23);

export function loadOnboardingStage(saved){
 if(saved===null||typeof saved!=='object'||Array.isArray(saved)||!Object.keys(saved).length)return 'choose';
 if(saved.journey?.flight&&saved.journey.flight!=='new')return 'complete';
 return ['choose','guide','check-in','complete'].includes(saved.onboardingStage)?saved.onboardingStage:'complete';
}

export function canOfferOnboarding(stage,flags,isDefaultEntry){
 return stage==='choose'&&isDefaultEntry&&
  !['zone','airport','debug','art'].some(key=>flags.has(key));
}

export function confirmOnboardingLook(state,id){
 if(state.onboardingStage!=='choose'||!Object.hasOwn(looks,id))return false;
 state.appearance=id;state.onboardingStage='guide';
 return true;
}

export function meetNewcomerGuide(state){
 if(!['guide','complete'].includes(state.onboardingStage)||state.journey?.flight!=='new')return false;
 state.onboardingStage='check-in';return true;
}

export function finishOnboardingCheckin(state){
 if(!['guide','check-in'].includes(state.onboardingStage))return false;
 state.onboardingStage='complete';return true;
}

export function onboardingObjective(stage,zone){
 if(stage==='guide'&&(zone==='khh-curb'||zone==='plaza'))return '新手任務：找附近頭上有黃色驚嘆號的新人指導員';
 if(!['guide','check-in'].includes(stage))return null;
 if(zone==='khh-curb')return '新手任務：穿過玻璃門，前往報到大廳';
 if(zone==='khh-checkin')return '新手任務：靠近 A 櫃，領取遊戲登機證';
 return null;
}

export function mainQuestAnchor(zone,stage,flight){
 if(zone==='plaza'&&stage==='guide')return taoyuanNewcomerGuide;
 if(flight==='new'){
  if(zone==='khh-curb'&&(stage==='guide'||stage==='complete'))return newcomerGuide;
  if(zone==='khh-checkin')return tutorialCheckinStaff;
 }
 if(zone===departureHub&&flight==='checked-in')return departureStaff.security;
 if(zone===departureHub&&flight==='screened')return departureStaff.passport;
 if(zone==='khh-east'&&flight==='cleared')return gateStaff;
 return null;
}
