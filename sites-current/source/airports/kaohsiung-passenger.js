import {mainQuestAnchor} from '../onboarding.js';
import {khhGameplayModeChange,resolveKhhMainlineDestination} from './khh-gameplay-mode.js';
import {readJourney,journeyPoints,savedDepartureProgress} from './khh-journey.js';
import {expeditionDesk,expeditionResume,readExpedition} from './sea-expedition.js';

export const kaohsiungPassenger=Object.freeze({
 normalize:state=>({journey:readJourney(state.journey),expedition:readExpedition(state.expedition)}),
 route:({to,mode,state,context})=>resolveKhhMainlineDestination(to,mode,context.khhDepartureProgress??savedDepartureProgress(state.journey),readJourney(state.journey).flight),
 relocate:({zone,current,gameplayMode,state,context})=>khhGameplayModeChange(zone,current,gameplayMode,context.khhDepartureProgress??savedDepartureProgress(state.journey)).relocateTo,
 resume(state){const zone=expeditionResume(state.expedition);return zone?{zone,priority:20}:null;},
 points(zone,state,base){return zone==='khh-arrival'&&state.expedition?.stage==='hall'?[...base,expeditionDesk]:base;},
 markers(zone,state){
  const marks=[],j=state.journey,main=mainQuestAnchor(zone,state.onboardingStage,j?.flight);
  if(main){
   const kind=main.id==='khh-newcomer-guide'?'offer':zone==='khh-checkin'?(state.onboardingStage==='check-in'?'turnin':'offer'):'route';
   marks.push({...main,kind});
  }
  if(zone==='khh-checkin'&&j?.errand==='new')marks.push({...journeyPoints.info,kind:'offer'});
  if(zone==='khh-east'&&j?.errand==='carrying')marks.push({...journeyPoints.traveler,kind:'turnin'});
  if(zone==='khh-arrival'&&state.expedition?.stage==='hall')marks.push({...expeditionDesk,kind:'turnin'});
  return marks;
 },
});
