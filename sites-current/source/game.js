import {tpeDiscoveryAt,readTpeDiscovery,collectTpeDiscovery,tpeDiscoveryCatalog} from './airports/taoyuan-discovery.js';
import {centralZone,canonicalTpeZone,centralForestReturn,centralRetailArrival,retailOffset,centralBounds,isTpeWing} from './airports/taoyuan-central-layout.js';
import {batchStaticFloors,disposeStaticFloorBatches,markStaticFloor} from './engine/static-floor-batch.js';
import {createRenderQuality} from './engine/render-quality.js';
import {tpeMrtOrigin} from './airports/taoyuan-transport.js';
import {t1Curb} from './airports/taoyuan-t1-curb.js';
import {districtMapOptions,mapDistrictTrip} from './district-travel.js';
import {buildSeatFixtures,markSeat,nearestSeat,seatAction,standAction,standFromSeat,setCSeatPose} from './engine/seat-interaction.js';
import {createWorldPresence} from './world-presence.js';
import {tpeStorePoint} from './airports/taoyuan-store-map.js';
import {tpeBoardingOptions,tpeTerminalTransferPoints,tpeTransferFixture,tpeTransferRide,isTpeBoardingPoint,nearbyTpeBoarding,tpeBoardingAnchor} from './airports/taoyuan-terminal-ride.js';
import {wingIds,extensionPoints,extensionPublicPoints,extensionBlocks,extensionBelts,extensionBlocked,buildLongWing,updateLongWing,disposeLongWing,rideExtension,extensionHeight} from './airports/taoyuan-long-wings.js';
import {dPierLayout} from './airports/taoyuan-d-pier.js';
import {dressCorridorExpansion,t2CorridorEdges} from './airports/taoyuan-corridor-layout.js';
import {t1DepartPoints} from './airports/tpe-t1-journey.js';
import {buildT2WingWayfinding,t2WingBlocked,t2WingSpace} from './airports/taoyuan-t2-wing-space.js';
import {buildT1WingPanels} from './airports/taoyuan-t1-wing-panels.js';
import {gateInfoPoints} from './airports/taoyuan-gate-layout.js';
import {buildJunctionGallery} from './airports/taoyuan-junction-gallery.js';
import {t1HallBlocked,t1HallBlocks} from './airports/taoyuan-t1-hall.js';
import {airportMapJump,mapResumeDestination} from './airport-map-jump.js';
import {renderPlayerCardEditor} from './player-card-editor.js';
import {renderControlsHelp} from './controls-help.js';
import {mainMenuActions,settingsMenuActions,returnToLobby} from './menu-navigation.js';
import {createGameChat} from './game-chat.js';
import {createPresencePopover,presenceBadgeText,presenceRosterState} from './live-player-roster.js';
import {preferOnlinePlayer,makePlayerCard} from './player-card.js';
import {createLivePresence,presenceRoomFor,shouldJoinPresence} from './live-presence.js';
import {createLiveAvatars} from './live-player-avatars.js';
import {headquartersStreetId,headquartersStreetLabel} from './headquarters-street.js';
import {headquartersEntry,headquartersFloors,isHeadquartersZone} from './headquarters.js';
import {renderHeadquartersDirectory} from './headquarters-ui.js';
import {backdropFor} from './airports/backdrop-profiles.js';
import {mountZoneBackdrop} from './engine/zone-backdrop.js';
import {weatherNames} from './engine/world-weather.js';
import {createSharedWeather} from './engine/shared-weather.js';
import {mountWeather} from './engine/weather-renderer.js';
import {exposureFor} from './airports/weather-exposure.js';
import {tpeHallBlocks,tpeHallBlocked} from './airports/taoyuan-checkin-street.js';
import {t2NorthboundWalk} from './airports/taoyuan-checkpoint-layout.js';
import {tpeMeetingHall,tpePoints} from './airports/taoyuan-journey.js';
import {khhTidelightRealm,khhTidelightRewardName,arrivalMirrorReturn,newKhhMirrorMob,grantKhhTidelight,buildKhhMirrorEnemy} from './airports/khh-tidelight-realm.js';
import {firstPersonFromFacing,turnFirstPerson,firstPersonPose,firstPersonFacing} from './engine/first-person-camera.js';
import {avatarRenderY,thirdPersonFrame,thirdPersonHalfHeight} from './engine/third-person-camera.js';
import {defaultGameplayMode,readGameplayMode,gameplayModeLabel} from './engine/gameplay-mode.js';
import {canEnterKhhAirside} from './airports/khh-gameplay-mode.js';
import {arrivalStairCut} from './airports/kaohsiung-2f-corridor.js';
import {buildTideGuardArt} from './engine/tide-art.js';
import {attackTiming,combatPose,newMagicBolt,advanceMagicBolt,slashArc,slashReach,slashVisual,slashTouches,combatAimYaw} from './engine/combat-motion.js';
import {expeditionCabin,expeditionIsland,isExpeditionZone,readExpedition,expeditionEvent,playExpeditionAtGate,expeditionInstruction,expeditionDesk,islandBossName} from './airports/sea-expedition.js';
import {newTideGuard,strikeTideGuard,tickTideGuard,tideRadius,tideHP} from './engine/tide-combat.js';
import {khhBaggage} from './airports/kaohsiung-baggage.js';
import {debugRequestedZone} from './airports/debug-zone.js';
import {shopDoorCrossing} from './shop-doors.js';
import {tagTravelerName} from './airports/traveler-dialogue.js';
import {wardrobeStock,issueStarterKit,ownsWardrobe,equippedWardrobe,equippedOutfit,setWardrobeEquipped,buyWardrobe} from './paper-doll.js';
import {flight,tagReward,blankJourney,readJourney,journeyEvent,passStatus,progressText,savedDepartureProgress,advanceJourneyDeparture} from './airports/khh-journey.js';
import {setCToonPlayer} from './c-toon.js';
import {cLookIds,makeCFigurine} from './c-figurine.js';
import {makeExtraWardrobe} from './chibi-wardrobe.js';
import {isShopCameraZone,isOrbitCameraAvailable,blocksOrbitSight,baseShopView,dragShopView,frontShopView,cameraRelativeInput,behindShopCamera} from './airports/kaohsiung-shop-camera.js';
import {khhCalmFloorZones} from './airports/kaohsiung-calm-floor.js';
import {dressKhhEntryWall} from './airports/kaohsiung-entry-wall.js';
import {airsideU,uWings,uBranchX,uZone,wingLocalVector} from './airports/kaohsiung-u.js';
import {departureWallOnCameraSide,departureHub,isKhhDepartureJourney,khhDepartureGuidance} from './airports/kaohsiung-departure.js';
import {loadOnboardingStage,finishOnboardingCheckin,onboardingObjective,meetNewcomerGuide,newcomerGuide,taoyuanNewcomerGuide} from './onboarding.js';
import {starterIslandId,starterIslandRoomFor,starterIslandNpcMode,starterShuttleBay,starterDeparturePoint,starterTaskGuide,atStarterStop,starterResumeSpawn,starterIntroLook,starterEyeFov} from './starter-island.js';
import {readStarterProfile,starterDestinations,startOnIsland,cleanPlayerName,prepareStarterProfile,departStarterProfile,settleStarterArrival} from './starter-profile.js';
import {createStarterLookPreview} from './starter-look-preview.js';
import {animateStarterPage,renderStarterProgress} from './starter-motion.js';
import {questMarkersFor,questSymbol} from './quest-markers.js';
import {createStarterCoach} from './starter-coach.js';
import {recordStarterPractice,starterPracticeStatus,starterQuestLesson,starterQuestStage,spotlightLesson,starterCoachTarget,starterCoachExplains,applyStarterCameraCue,starterViewHint,starterWalkGoal,advanceStarterLook,starterReview,starterNeedsFirstPerson} from './starter-practice.js';
import {renderStarterShuttle,shuttleDurationMs} from './starter-shuttle.js';
import {renderQuestLog} from './quest-log.js';
import {createSocialClient,normalizeFriendUid,validFriendUid} from './social-client.js';
import {buildFriendsPanel,friendError} from './social-ui.js';
import {canUseIslandHome,isIslandHome,islandTaxiFor,atTaxiStop,taxiChoices,taxiTrip,resolveBootDestination} from './island-home.js';
import {islandButler,hasIslandButler,islandNameFor,islandGreetingFor,islandTextFields,setIslandText} from './island-house.js';
import {createLiveDollPreview} from './live-doll-preview.js';
import {looks,normalizeLook,portraitSource,renderCharacterMenu,renderLookChoices} from './character-menu.js';
import {animateItemSelection,renderShopCards,renderShopItemDetail} from './item-catalog-ui.js';
import {approachDoorX} from './engine/passages.js';
import {liveAirportRegistry,airportSession,defaultAirportEntry} from './airports/registry.js';
import {renderAirportRoom} from './engine/terminal-room.js';
import {cameraInput,moveInRoom,insideRect,beltAt,walkBelt} from './engine/room-movement.js';
import {renderAirportNetwork} from './airport-network-map.js';
import {CHIBI,C_WALK_STRIDE,newWalkCycle,updateWalkCycle} from './chibi-rig.js';
import {crowdFor,createAirportCrowd,clerk} from './airport-crowd.js';
import {denim,denimCuff,denimSeam,longSkirt,playerShoeLift,skirtGait,skirtSway} from './airports/kaohsiung-character.js';
import {advanceDBelt,dArtBlocked,dBelt,dFurniture,dRideAt,finishAirportScene} from './airport-finish.js';
import {c5StreetBlocks,c5StreetBlocked,c5BrowsePoint} from './airports/taoyuan-c5-street.js';
import {beautyBlocked,beautyBlocks,beautyTryPoint} from './beauty-walk.js';
import {hudAction,interactionButtonText,interactionFeedbackVisible} from './hud-actions.js';
import {createNpcFocusRing,interactionRingAnchor} from './engine/npc-focus-ring.js';
import {npcNameAnchor} from './engine/npc-nameplate.js';
import {travelerTalkReach,travelerCanTalk,nearbyFixture,nearbyQuestFixture,interactionTarget} from './engine/npc-interaction.js';
import {northBounds,northArrival,northGates,northBelts,northRails,northBlocked,northBeltAt,moveNorthBelt,northWindow,northDistance} from './north-layout.js';
import {buildNorth} from './north-concourse.js';
import {aStudy,aStairEnd,aBounds,aArrival,aBlocked,aHeight,aRailBlocks,aSeatBlocks} from './a-layout.js';
import {buildA} from './a-concourse.js';
import {curb} from './curb-layout.js';
import {buildDepartureCurb,curbBounds} from './departure-curb.js';
import { bBounds, belt, bArrival, bBlocks, bPoints, bRailBlocks, onBelt, buildB } from './b-concourse.js';
import {islandBounds,t2Islands} from './t2-photo-architecture.js';
import { atriumUpper, atriumFurnishings, photoAtriumFurnishings, buildAtrium, isAtrium } from './atrium.js';
import {publicEscalatorRide,publicEscalatorPose} from './engine/escalator-motion.js';
import {upLane,riderPose,escalatorBlocked,escalatorFootprint,atriumBoardingLane,crossesAtriumBoarding,atriumBoardingSteer} from './escalators.js';
import {renderTpeFloorplan,tpeMapAxes} from './airports/taoyuan-floorplan.js';
import {renderKhhFloorplan} from './airports/kaohsiung-floorplan.js';
import { dressTerminal } from './terminal-dress.js';
import { installArt } from './art-direction.js';
import { createMinimap } from './minimap.js';
import { airportWorld, extraBounds, extraArrival, poiFor, linksFor, buildAirportZone } from './airport-world.js';
import {buildBoardingEscalator,buildLiftEntrance,buildPassageEntrance,entranceBlocked,entranceTitles} from './passage-entrance.js';
import {passagesFor,passageCrossing,passageLanding,laneVector,checkinLaneX,limitAtPassageWalls,lateral,worldAt} from './walk-passages.js';
import { bounds, arrival, endOfWalk, blockedAreas, isBlocked } from './route.js';
import * as T from 'three/webgpu';
const $=q=>document.querySelector(q);
const ui=Object.fromEntries('brandTitle brandAirport weatherLabel view passageVeil passageFloor renderer zone zoneTitle objective scaleInfo links menuButton actLabel coins hp loot travelerLabel prompt toast act hit cast stick knob shopViewControls shopViewFront shopViewSide shopViewStick shopViewKnob dialog dialogTag dialogTitle dialogBody actions loading'.split(' ').map(k=>[k,$('#'+k)]));
const mini=createMinimap(document);
const classicHud=new URLSearchParams(location.search).get('hud')==='classic';
document.body.dataset.hud=classicHud?'classic':'compact';
const scene=new T.Scene(), stage=new T.Group(), actors=new T.Group();
const worldWeather=createSharedWeather();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)void worldWeather.sync();});
const liveAvatars=createLiveAvatars(T,actors);
const liveBadge=document.getElementById('liveBadge');
const chatRoot=document.getElementById('gameChat');
const gameChat=createGameChat(document,{root:chatRoot,board:document.querySelector('.board'),joystick:ui.stick,footer:document.querySelector('footer'),
 history:(scope,room)=>social.chatHistory(scope,room),send:(scope,room,message)=>social.postChat(scope,room,message),clearInput:()=>clearInput(),onExpand:()=>onlinePopover?.close()});
const chatRoom=who=>presenceRoomFor({zone:mode,home:isIslandHome(state),host:guestIsland?.uid,uid:who?.uid,returning:state.expedition.stage==='cabin-back'});
let onlineRoster=presenceRosterState(null,[],null),onlinePopover=null;
const livePlayers=createLivePresence({exchange:data=>social.presence(data),remove:()=>social.leavePresence(),
 identify:()=>social.sync(socialProfile()),live:()=>backend!=='unavailable'&&backend!=='loading',
 snapshot:who=>{
  if(state.profilePhase==='new'||!playerPos)return null;
  const room=chatRoom(who);
  if(!room)return null;
  const {x,z}=playerPos,y=player.position.y;
  return {room,x,y,z,yaw:player.rotation.y,moving:presenceWalking,look:normalizeLook(state.appearance),
   wear:Object.values(equippedOutfit(state)).filter(id=>typeof id==='string')};
 },render:(peers,result)=>{
  if(playerPos)liveAvatars.sync(peers,playerPos);else liveAvatars.clear();
  onlineRoster=presenceRosterState(state?.playerName,peers,result);
  onlinePopover?.update();
  if(onlineRoster.kind==='online'&&livePlayers.state().enabled)worldPresence.setEnabled(true);
 }});
let presenceWalking=false,sitting=null,seatFixtures=[];
let authenticatedSocial=false;
let socialRetryTimer=null,socialRetryDelay=4000;
const social=createSocialClient({onUnauthorized:()=>{if(authenticatedSocial){authenticatedSocial=false;syncAutomaticPresence();scheduleSocialRetry();}}});
function scheduleSocialRetry(){if(socialRetryTimer!==null)return;socialRetryTimer=setTimeout(()=>{socialRetryTimer=null;void refreshSocialAuth();},socialRetryDelay);socialRetryDelay=Math.min(30000,socialRetryDelay*2);}
async function refreshSocialAuth(){
 if(socialRetryTimer!==null){clearTimeout(socialRetryTimer);socialRetryTimer=null;}
 try{const profile=await social.refresh();authenticatedSocial=!!profile?.uid;socialRetryDelay=4000;}catch{authenticatedSocial=false;scheduleSocialRetry();}
 syncAutomaticPresence();
}
function requireSocialConnection(back=openHudMenu){
 if(authenticatedSocial)return true;
 open('多人遊戲','暫時未連線','訪客也可以多人遊玩，請稍候或重新連線。',[
  ['重新連線',()=>{void refreshSocialAuth().then(()=>{if(authenticatedSocial){close();back();}else report('還未連線，請稍後重試');});}],['返回',back]]);
 dialogBack=back;return false;
}
const worldPresence=createWorldPresence({fetchRoster:()=>social.onlineRoster(),locationFor:onlineLocation,onChange:roster=>{
 if(liveBadge){
  liveBadge.title='查看全區線上玩家';
  liveBadge.textContent=presenceBadgeText(roster);
  liveBadge.setAttribute('aria-label','全區 '+presenceBadgeText(roster));
 }
 onlinePopover?.update();
}});
let guestIsland=null,guestReturnZone=null;
const homeReturnPoint=Object.freeze({...islandTaxiFor(starterIslandId),id:'social-return-home',h:'計程車 · 離開訪島'});
let weatherView=null,exteriorView=null;
function updateWeatherBadge(condition){
 if(ui.weatherLabel.dataset.weather===condition)return;
 ui.weatherLabel.dataset.weather=condition;
 ui.weatherLabel.setAttribute('aria-label','遊戲天氣：'+weatherNames[condition]);
 ui.weatherLabel.title=weatherNames[condition];
}
function questTexture(kind){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=96;
 const ctx=canvas.getContext('2d');
 ctx.font=kind==='route'?'bold 52px sans-serif':'1000 84px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.lineWidth=8;ctx.strokeStyle='#222631';ctx.fillStyle='#ffdc52';ctx.lineJoin='round';
 ctx.strokeText(questSymbol(kind),48,53);ctx.fillText(questSymbol(kind),48,53);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;return texture;
}
const questTextures=Object.fromEntries(['offer','turnin','route'].map(kind=>[kind,questTexture(kind)]));
const questSprites=Array.from({length:4},()=>{
 const mark=new T.Sprite(new T.SpriteMaterial({map:questTextures.offer,transparent:true,depthWrite:false,toneMapped:false}));
 mark.scale.set(.49,.49,1);mark.visible=false;actors.add(mark);return mark;
});
let visibleQuests=[];

const npcFocusRing=createNpcFocusRing(T);actors.add(npcFocusRing.group);
const mrtFocusRing=createNpcFocusRing(T,{name:'MRT · boarding focus',coreColor:0xe6cfff,haloColor:0xaa6dee,scale:1.55});actors.add(mrtFocusRing.group);
scene.add(stage,actors);
const camera=new T.OrthographicCamera(-10,10,7,-7,.1,100);
const eyeCamera=new T.PerspectiveCamera(68,1,.045,110);
let firstPerson=false,eyeHomeFacing=Math.PI,eyeLook=firstPersonFromFacing(eyeHomeFacing);
const eyeActive=()=>firstPerson;
const renderCamera=()=>eyeActive()?eyeCamera:camera;
const light=new T.HemisphereLight(0xfff1d8,0x526b9b,2.25);
const sun=new T.DirectionalLight(0xffe1bc,2.35);sun.position.set(-4,9,5);scene.add(light,sun);
const mat=new Map(), geo=new Map();
const artFlag=new URLSearchParams(location.search).get('art');
const legacyArt=artFlag==='legacy',previousArt=legacyArt||artFlag==='previous',refined=!previousArt&&artFlag!=='v9';
const retailRebuild=refined&&artFlag!=='v10';
const photoT2=retailRebuild&&artFlag!=='v21'&&artFlag!=='study';
const beautyArt=photoT2&&artFlag!=='v22';
const fullArt=beautyArt&&artFlag!=='v23';
const c5Street=fullArt&&artFlag!=='v124';
const c5Gray=new URLSearchParams(location.search).get('tpeReview')==='gray';
const backdropEnabled=new URLSearchParams(location.search).get('exterior')!=='before'&&!previousArt;
const populated=fullArt&&artFlag!=='v26';
const t2RetailIsland=islandBounds(t2Islands.terminal);
const centralRetailIsland={...t2RetailIsland,minX:t2RetailIsland.minX+retailOffset,maxX:t2RetailIsland.maxX+retailOffset};
const atriumObjects=photoT2?photoAtriumFurnishings:atriumFurnishings;
const contains=(b,x,z)=>x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ;
const isB=id=>id==='t1gates';
const olderB=artFlag==='v9';
const isA=id=>id==='t1a';
const isNorth=id=>id==='north'&&!previousArt;
const starterCampaign=Object.freeze({id:'starter',code:'START',label:'初始之島',status:'playable'});
const airportOf=id=>id===starterIslandId?starterCampaign:liveAirportRegistry.owner(id)?.airport??liveAirportRegistry.airport('tpe');
const selectedIslandRoom=()=>starterIslandRoomFor(isIslandHome(state),!!guestIsland);
const customRoom=id=>{const r=id===starterIslandId?selectedIslandRoom():liveAirportRegistry.owner(id)?.room;return r?.template?r:null;};
const starterAirports=starterDestinations(liveAirportRegistry);
const modernDoors=id=>!previousArt||!!customRoom(id)||id==='atrium'||isTpeWing(id)||id==='garden';
const region=id=>customRoom(id)?.bounds??(isNorth(id)?northBounds:isA(id)?aBounds:id==='plaza'&&!previousArt?curbBounds:isB(id)?bBounds:bounds[id]??extraBounds[id]);
const furnishingBlocks=(x,z)=>atriumObjects.some(b=>contains(b,x,z));
const moveBlocked=(id,x,z)=>extensionBlocked(id,x,z)||t2WingBlocked(id,x,z)||(customRoom(id)?.blocks?.some(b=>insideRect(b,x,z))??false)||(id==='t2hall'&&tpeHallBlocked(x,z))||(id==='t1hall'&&t1HallBlocked(x,z))||(fullArt&&id==='dPier'&&dArtBlocked(x,z))||(beautyArt&&id==='gateWalk'&&(c5Street?c5StreetBlocked(x,z):beautyBlocked(x,z)))||(modernDoors(id)&&entranceBlocked(id,x,z,olderB))||(isNorth(id)?northBlocked(x,z):isA(id)?aBlocked(x,z):isB(id)?bRailBlocks(x,z):isBlocked(id,x,z)||(photoT2&&((id==='terminal'&&contains(t2RetailIsland,x,z))||(id===centralZone&&contains(centralRetailIsland,x,z))))||(id==='atrium'&&(escalatorBlocked(x,z)||(refined&&furnishingBlocks(x,z)))));
let arrivalLandingLook=0;
let longWingGroups=[];
let art=null, finish=null, finishGroup=null,crowd=null,crowdGroup=null, mirrorOpen=false, ride=null, passage=null, northMapStart=null, fitCamera=null;
const shortFade=matchMedia('(prefers-reduced-motion: reduce)');
const showMirror=(show,replay=false)=>{mirrorOpen=show;art?.reveal?.(show,replay);};
function mesh(parent,kind,color,x,y,z,sx,sy,sz,glow=false){
  const key=color+':'+glow;
  if(!mat.has(key))mat.set(key,new T.MeshStandardMaterial({color,roughness:.83,emissive:glow?color:0,emissiveIntensity:glow?.6:0}));
  if(!geo.has(kind))geo.set(kind,kind==='sphere'?new T.SphereGeometry(.5,16,10):kind==='cone'?new T.ConeGeometry(.5,1,8):kind==='disc'?new T.CylinderGeometry(.5,.5,1,24):new T.BoxGeometry(1,1,1));
  const m=new T.Mesh(geo.get(kind),mat.get(key));m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;
}
const box=(g,c,x,y,z,a,b,d,e)=>mesh(g,'box',c,x,y,z,a,b,d,e);
const sphere=(g,c,x,y,z,a,b,d,e)=>mesh(g,'sphere',c,x,y,z,a,b,d,e);
const disc=(g,c,x,y,z,a,b,d,e)=>mesh(g,'disc',c,x,y,z,a,b,d,e);
const cone=(g,c,x,y,z,a,b,d,e)=>mesh(g,'cone',c,x,y,z,a,b,d,e);
function sign(g,title,x,y,z,w=3,color='#062531',{ink='#fff3cb',plain=false,aspect=4,art=null,fontSize=null}={}){
  const cv=document.createElement('canvas');cv.width=512;cv.height=Math.round(512/aspect);const c=cv.getContext('2d');
  if(color){c.fillStyle=color;c.fillRect(0,0,cv.width,cv.height);}
  if(!plain){c.fillStyle='#94edd9';c.fillRect(12,22,6,84);}
  c.fillStyle=ink;c.font=(plain?'900 ':'bold ')+(fontSize??(plain?57:47))+'px sans-serif';c.textAlign='center';c.textBaseline='middle';
  c.fillText(title,plain?256:265,fontSize?cv.height*.5:plain?cv.height*.53:65,plain?504:454);
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  if(art){
   const img=new Image();
   img.onload=()=>{
    c.clearRect(0,0,cv.width,cv.height);c.drawImage(img,0,0,cv.width,cv.height);
    // Treat the logo screenshot as a luminance mask so its black background
    // doesn't become a sticker; the shape and two lines remain unchanged.
    const pixels=c.getImageData(0,0,cv.width,cv.height),d=pixels.data;
    for(let i=0;i<d.length;i+=4){d[i+3]=Math.round(d[i+3]*Math.max(d[i],d[i+1],d[i+2])/255);d[i]=d[i+1]=d[i+2]=255;}
    c.putImageData(pixels,0,0);map.needsUpdate=true;
   };
   img.src=art;
  }
  const m=new T.Mesh(new T.PlaneGeometry(w,w/aspect),new T.MeshBasicMaterial({map,transparent:!color,depthWrite:!!color}));
  m.position.set(x,y,z);g.add(m);return m;
}
function person(g,shirt,selectable=false){
  const rig=CHIBI;
  disc(g,0x203745,0,.025,0,.93,.025,.68);
  const upper=new T.Group();upper.name='CHIBI · upper body';g.add(upper);
  const limbs=[],outfit=[],khhDenim=new T.Group(),khhSkirt=new T.Group();
  let khhLook='',gaitCut='';
  for(const side of [-1,1]){
   const leg=new T.Group();leg.name=side<0?'CHIBI · left leg':'CHIBI · right leg';
   leg.position.set(side*rig.hipX,.40,0);g.add(leg);
   const trousers=box(leg,0x273749,0,rig.leg.y-.40,0,...rig.leg.size);
   const shoe=box(leg,0x2a343e,0,-.342,.035,.259,.102,.305);
   const jeans=new T.Group(),skirtShoes=new T.Group();
   if(selectable){
    jeans.name='KHH · cuffed denim';
    box(jeans,denim,0,-.172,0,.235,.342,.268);
    box(jeans,denimSeam,.101*side,-.167,.14,.021,.310,.014);
    box(jeans,denimCuff,0,-.319,0,.249,.057,.282);
    box(jeans,0xeee7d7,0,-.373,.053,.262,.046,.325);
    box(jeans,0x63778a,0,-.321,.049,.237,.081,.300);
    box(jeans,0xdad6c6,0,-.277,.079,.117,.015,.109);
    skirtShoes.name='KHH · flats';
    box(skirtShoes,0xeab68f,0,-.254,0,.146,.196,.168);
    box(skirtShoes,0x624b4e,0,-.361,.045,.217,.071,.249);
    box(skirtShoes,0xccab84,0,-.323,.072,.128,.012,.111);
    leg.add(jeans,skirtShoes);
   }
   const arm=new T.Group();arm.name=side<0?'CHIBI · left arm':'CHIBI · right arm';
   arm.position.set(side*rig.armX,.787,0);upper.add(arm);
   outfit.push(box(arm,shirt,0,-.104,0,.139,.254,.203));
   sphere(arm,0xffc08c,0,-.251,0,.112,.124,.142);
   limbs.push({side,leg,arm,trousers,shoe,jeans,skirtShoes});
  }
  outfit.push(box(upper,shirt,0,rig.torso.y,0,...rig.torso.size));
  sphere(upper,0xffc08c,0,rig.head.y,0,...rig.head.size);
  const short=sphere(upper,0x603c36,0,rig.hair.y,rig.hairZ,...rig.hair.size);
  short.name='CHIBI · short hair';
  const bob=new T.Group();bob.name='CHIBI · bob and clip';
  const alt=looks.female.hair;
  if(selectable){
   sphere(bob,alt,0,1.13,-.10,.574,.50,.39);
   sphere(bob,alt,-.205,1.02,-.062,.145,.44,.285);
   sphere(bob,alt,.205,1.02,-.062,.145,.44,.285);
   const fringe=sphere(bob,alt,-.11,1.236,.088,.36,.19,.35);fringe.rotation.z=.19;
   box(bob,0xd3ae7a,-.216,1.155,.156,.074,.029,.025).rotation.z=.27;
   upper.add(bob);bob.visible=false;
   const skirtProfile=new T.CylinderGeometry(.32,.5,1,12);
   const makeSkirt=(color,y,h,wide,deep)=>{
    const key=color+':false';
    if(!mat.has(key))mat.set(key,new T.MeshStandardMaterial({color,roughness:.82}));
    const layer=new T.Mesh(skirtProfile,mat.get(key));
    layer.position.y=y;layer.scale.set(wide,h,deep);khhSkirt.add(layer);
   };
   const {color,y,h,wide,deep,hem}=longSkirt;
   makeSkirt(color,0,h,wide,deep);
   const lower=new T.Mesh(new T.CylinderGeometry(.49,.5,.025,12),new T.MeshStandardMaterial({color:hem,roughness:.86}));
   lower.position.y=-h/2+.013;lower.scale.set(wide+.004,1,deep+.004);khhSkirt.add(lower);
   box(khhSkirt,0x754750,0,h/2-.022,0,.57,.069,.51);
   khhSkirt.name='KHH · long skirt';khhSkirt.position.y=y;g.add(khhSkirt);khhSkirt.visible=false;
   khhDenim.name='KHH · denim jacket details';
   box(khhDenim,0x28545f,0,.617,.218,.022,.405,.017);
   box(khhDenim,0x66a7a9,.138,.685,.218,.156,.090,.018);
   upper.add(khhDenim);khhDenim.visible=false;
   for(const look of Object.values(looks)){
    const key=look.shirt+':false';
    if(!mat.has(key))mat.set(key,new T.MeshStandardMaterial({color:look.shirt,roughness:.83}));
   }
  }
  for(const side of [-1,1])box(upper,0x2e3039,side*rig.eyeX,rig.eye.y,rig.eyeZ,...rig.eye.size);
  const bag=new T.Group();bag.name='CHIBI · classic shoulder bag';upper.add(bag);
  box(bag,0xf4dbb2,-.29,.65,.215,.087,.51,.059);
  box(bag,0xf1c080,-.346,.46,.254,.265,.30,.148);
  const wardrobe=selectable?makeExtraWardrobe({T,box,disc,sphere,upper,root:g,limbs}):new Map();
  return {upper,limbs,appearance(id,khh=false){
   if(!selectable)return;
   const key=normalizeLook(id),look=looks[key];
   short.visible=key==='male';bob.visible=key==='female';bag.visible=look.style==='classic';
   khhLook=key;gaitCut=look.cut;
   khhSkirt.visible=key==='female';khhDenim.visible=key==='male';
   for(const {trousers,shoe,jeans,skirtShoes} of limbs){
    trousers.visible=shoe.visible=false;jeans.visible=key==='male';skirtShoes.visible=key==='female';
   }
   for(const [preset,parts] of wardrobe){
    const on=preset===key;parts.top.visible=on;parts.skirt.visible=on&&gaitCut==='pleats';
    parts.feet.forEach(n=>{n.visible=on;});
   }
   for(const n of outfit)n.material=mat.get(looks[key].shirt+':false');
  },pose(gait){
   upper.position.y=gait.bob;
   const inSkirt=gaitCut==='long-skirt'||gaitCut==='pleats';
   const stride=inSkirt?skirtGait(gait.leg):gait.leg;
   if(khhLook==='female'){
    const {yaw,roll}=skirtSway(stride);
    khhSkirt.rotation.y=yaw;khhSkirt.rotation.z=roll;
    khhSkirt.position.y=longSkirt.y+gait.bob*.55;
   }
   if(gaitCut==='pleats'){
    const panel=wardrobe.get(khhLook)?.skirt;if(panel){const {yaw,roll}=skirtSway(stride);panel.rotation.set(0,yaw,roll);panel.position.y=gait.bob*.55;}
   }
   for(const {side,leg,arm} of limbs){
    leg.rotation.x=side*stride;
    leg.position.y=.40+Math.max(0,side*stride)*.10+(khhLook?playerShoeLift(side*stride,gaitCut==='long-skirt'):0);
    arm.rotation.x=-side*gait.leg*.83;
   }
  }};
}
const player=new T.Group(),classicModel=new T.Group();
player.add(classicModel);actors.add(player);
const classicRig=person(classicModel,looks.male.shirt,true);
const cActive=true;
const cModels=new Map(cLookIds.map(id=>[id,makeCFigurine(T,id)]));
for(const {root} of cModels.values()){setCToonPlayer(root);root.visible=false;player.add(root);}
let visibleFigurine=null;
const playerRig={
 upper:classicRig.upper,limbs:classicRig.limbs,
 appearance(id,khh){
  setCSeatPose(T,visibleFigurine,false);
  classicRig.appearance(id,khh);
  visibleFigurine=cActive?(cModels.get(normalizeLook(id))??null):null;
  classicModel.visible=!visibleFigurine;
  for(const model of cModels.values())model.root.visible=(model===visibleFigurine);
 },
 pose(gait){classicRig.pose(gait);visibleFigurine?.pose(gait);}
};
const playerWalk=newWalkCycle();
const enemy=new T.Group();disc(enemy,0x203949,0,.026,0,1.62,.025,1.08);const slime=new T.Group();enemy.add(slime);
sphere(slime,0xb16ffb,0,.57,0,1.48,1.03,1.27);
sphere(slime,0xdb9aff,-.43,1.03,0,.24,.49,.19);
sphere(slime,0xdb9aff,.43,1.03,0,.24,.49,.19);
sphere(slime,0xffe9bd,-.22,.63,.547,.16,.22,.14,true);
sphere(slime,0xffe9bd,.22,.63,.547,.16,.22,.14,true);
actors.add(enemy);
const {body:mirrorEnemy,bob:mirrorEnemyBob}=buildKhhMirrorEnemy({T,g:actors,disc,sphere,box});
const {tideGuard,tideShell}=buildTideGuardArt({T,g:actors,disc,sphere});
const tideMarker=new T.Mesh(new T.CircleGeometry(tideRadius,48),new T.MeshBasicMaterial({color:0xf07948,side:T.DoubleSide,transparent:true,opacity:.29,depthWrite:false}));
tideMarker.rotation.x=-Math.PI/2;actors.add(tideMarker);
const tideEdge=new T.Mesh(new T.RingGeometry(tideRadius-.067,tideRadius,48),new T.MeshBasicMaterial({color:0xffad61,side:T.DoubleSide,transparent:true,opacity:.86,depthWrite:false}));
tideEdge.rotation.x=-Math.PI/2;actors.add(tideEdge);
tideGuard.visible=tideMarker.visible=tideEdge.visible=false;
let guard=null,flightCut=null,moveAttack=null,bolt=null,magicCooldown=0,hitPulse=0;
const boltArt=new T.Group();actors.add(boltArt);
sphere(boltArt,0x75efe7,0,.68,0,.31,.31,.31,true);
sphere(boltArt,0xb8ffeb,0,.68,-.19,.17,.18,.33,true);
sphere(boltArt,0x4daaa8,0,.68,-.38,.11,.10,.24,true);
const impactArt=new T.Group();actors.add(impactArt);
for(let i=0;i<6;i++){const a=i*Math.PI/3;const mote=box(impactArt,0xffcf83,Math.cos(a)*.35,.75+Math.sin(a)*.32,.12,.092,.092,.092,true);mote.rotation.z=a;}
boltArt.visible=impactArt.visible=false;
const swordRigs=new Map();
function spectralSword(arm){
 if(!swordRigs.has(arm)){
  const h=new T.Group();arm.add(h);h.position.y=-.29;h.rotation.x=-1.0;h.rotation.z=-.15;
  box(h,0x35526e,0,.020,0,.072,.18,.074);
  box(h,0xe7c888,0,.125,0,.23,.041,.085);
  box(h,0x97e6e1,0,.387,0,.106,.50,.063,true);
  const tip=box(h,0xaff4ec,0,.639,0,.076,.078,.057,true);tip.rotation.z=Math.PI/4;
  swordRigs.set(arm,h);
 }
 return swordRigs.get(arm);
}
const drop=new T.Group();const crystal=box(drop,0x8ffce4,0,.55,0,.47,.47,.47,true);crystal.rotation.z=Math.PI/4;actors.add(drop);
const shellDrop=new T.Group();shellDrop.name='潮光貝';actors.add(shellDrop);shellDrop.visible=false;
disc(shellDrop,0x3a746f,0,.018,0,.54,.023,.50);
for(let i=0;i<5;i++){
 const d=i-2,part=sphere(shellDrop,[0xf3dab1,0xb0dbcb,0x9dcabe][i%3],d*.077,.44+(.14-Math.abs(d)*.041),0,.12,.34,.14,true);
 part.rotation.z=-d*.19;
}
sphere(shellDrop,0xffe8aa,0,.38,.074,.21,.10,.11,true);
let khhDepartureProgress=0,starterWalk=0,starterLookPractice=null;
let prize=null, mode='terminal', state, playerPos, mob, t=0, crowdClock=0, safe=0, cd=0, nearby=null, timer, backend='loading';
const initial=()=>({coins:60,profilePhase:'new',playerName:'旅人',startAirport:null,onboardingStage:'choose',hat:false,crystals:0,earned:false,visited:false,stamp:false,khhStamp:false,khhMirrorReward:false,hp:5,appearance:'male',gameplayMode:defaultGameplayMode,journey:blankJourney(),expedition:readExpedition(null)});
const report=(v)=>{ui.toast.textContent=v;clearTimeout(timer);timer=setTimeout(()=>ui.toast.textContent='',2250);};
const points={
terminal:[{x:-4,z:-2.5,h:'逛精品櫃',id:'shop',npcLabelFoot:{x:-4.21,z:-4.21},npcLabelRange:.36},{x:4.7,z:-2.65,h:'試聞雨後森林',id:'portal'},{x:4.5,z:3.65,h:'坐下休息',id:'lounge'},{x:8.25,z:.25,h:'往候機走廊',id:'walk'},{x:-8.0,z:.2,h:'回二航報到大廳',id:'travel',target:'t2hall'},{x:-.75,z:-2.4,h:'上 4F 空中花園',id:'travel',target:'garden'}],
gateWalk:[...(beautyArt?[c5Street?c5BrowsePoint:beautyTryPoint]:[]),{x:-13.6,z:.25,h:'回免稅商場',id:'shops'},{x:7.95,z:-2.18,h:'在觀景窗旁休息',id:'lounge'},{x:-4.7,z:-2.33,h:'看看台灣影像角',id:'cinema'},{x:1.4,z:-1.85,h:'上 4F 空中花園',id:'travel',target:'garden'}],
forest:[{x:-5.1,z:3.25,h:'回免稅航廈',id:'return'}]};
function activePoints(id){
 let base=customRoom(id)?.points??(id==='dPier'&&fullArt?[{x:8.86,z:-2.52,h:'到候機椅休息',id:'lounge'},...dPierLayout.seats.map(x=>({x,z:5.98,h:'在候機座位休息',id:'lounge'}))]:isNorth(id)?[...northGates.map(b=>({x:b.x,z:-8.05,id:'lounge',h:`在 ${b.label} 候機區休息`})),{x:359.8,z:1.3,id:'future',h:'北廊末端：查看第三航廈範圍'}]:isA(id)?[{x:15.08,z:8.89,h:'在 A1–A3 候機室休息',id:'lounge'}]:isB(id)?bPoints:points[id]??poiFor(id,previousArt));
 base=[...base,...extensionPoints(id),...extensionPublicPoints(id),...gateInfoPoints(id)];
 if(id==='terminal'||id==='gateWalk'||id===centralZone)base=base.map(p=>tpeStorePoint(id,p));
 if(id==='observation')base=[...base,{id:'fixture-view',x:0,z:-4.55,h:'看南側機坪',viewText:'南側觀景台 · 遠端機坪'}];
 if(id==='tpe-observation-north-5f')base=[...base,{id:'fixture-view',x:0,z:-4.55,h:'看海岸與風機',viewText:'北側觀景台 · 海岸與風機'}];
 if(id==='hq-rooftop')base=[...base,{id:'fixture-view',x:2.85,z:-4.52,h:'看看城市',viewText:'屋頂庭院 · 城市景色'}];
 if(id===headquartersEntry)base=[...base,{id:'fixture-hq-directory',x:-3.75,z:-1.57,h:'查看樓層導覽'}];
 if(id==='plaza'||id===t1Curb||id===tpeMeetingHall)base=[...base,islandTaxiFor(id)];
 if(id==='plaza'&&!previousArt)base=[...base,taoyuanNewcomerGuide,{id:'tpe-public-level',x:8.52,z:-1.37,h:'搭電梯到 1F 接機大廳',target:tpeMeetingHall,radius:1.26}];
 if(id===starterIslandId){
  if(guestIsland)return [homeReturnPoint];
  if(isIslandHome(state))return [islandTaxiFor(id),...(hasIslandButler(state)?[islandButler]:[])];
  const status=starterPracticeStatus(state.starterPractice).id;
  return status==='accept'?[starterTaskGuide]:status==='turnin'||!status?[{...starterDeparturePoint,boardReady:!status}]:[];
 }
 if(!modernDoors(id))return base;
 const walks=passagesFor(id,olderB);
 base=airportSession.points(id,state,base);
 const manual=base.filter(p=>!(p.id==='travel'&&walks.some(w=>w.to===p.target))&&!(id==='terminal'&&(p.id==='walk'||p.target==='t2hall'))&&!(id==='gateWalk'&&p.id==='shops')&&!(id==='forest'&&p.id==='return'));
 return [...manual,...walks.map(w=>({...worldAt(w,-.45),h:w.label??('往'+placeTitle(w.to)),id:'passage',target:w.to,kind:w.kind,escalator:w.escalator,pair:w.pair,arch:w.kind==='arch'}))];
}
let boardingStepMotion=[],passageDecor=null,publicLiftCutaways=[];
const tpePublicLiftZones=new Set(['tpe-t1-public-b1','tpe-t1-public-b2','tpe-t1-public-4f','tpe-t2-public-b1','tpe-t2-public-b2','tpe-public-dining-4f','tpe-observation-north-5f','observation']);
function drawPassages(zone){
 const list=passagesFor(zone,olderB).filter(p=>p.kind!=='arch');
 if(!list.length)return;
 const g=new T.Group();g.name='Game doorways';stage.add(g);passageDecor=g;
 const integrated=list.filter(p=>p.integrated);
 if(integrated.length)dressKhhEntryWall({T,g,box,sign,doors:integrated,bounds:region(zone),cutaway:zone===departureHub});
 const left=list.find(p=>p.axis==='x'&&p.dir<0),right=list.find(p=>p.axis==='x'&&p.dir>0);
 if(left&&right&&left.center===right.center){
  for(const side of [-1,1])box(g,0x6c959f,(right.edge+left.edge)*.5,.03,left.center+side*.87,right.edge-left.edge,.015,.05);
 }
 const quiet=khhCalmFloorZones.includes(zone);
 for(const p of list){
  const alongX=p.axis==='x';
  const curbEntry=zone==='plaza'&&p.to==='t2hall',hallSide=zone==='t2hall'&&p.to==='plaza';
  const lead=curbEntry?5.85:hallSide?4.1:3.45;
  if(!quiet&&p.kind!=='stairs')for(const side of [-.87,.87]){
   const q=worldAt(p,-lead*.5,side);box(g,0x6c959f,q.x,.034,q.z,alongX?lead:.055,.020,alongX?.055:lead);
  }
  for(let i=0;i<(quiet?1:3);i++)for(const side of [-1,1]){
   const q=worldAt(p,-(.67+i*.62),side*(quiet?.11:.14));
   const floor=customRoom(zone)?.walkHeight?.(q)??0;
   const chevron=box(g,quiet?0x60817b:0x357a8d,q.x,floor+(quiet?.015:.045),q.z,quiet?.31:.42,quiet?.014:.024,quiet?.047:.069);
   if(quiet)chevron.name='KHH · discreet wayfinding arrow';
   chevron.rotation.y=(alongX?0:-Math.PI/2)+p.dir*side*(alongX ? .70 : -.70);
  }
  if(p.authoredFrame)continue; // Decoration already owns this opening; retain floor cues and movement.
  if(p.escalator)boardingStepMotion.push(buildBoardingEscalator({T,g,box,sign,p}));
  else if(p.kind==='lift'){const car=buildLiftEntrance({T,g,box,sign,p,cutaway:tpePublicLiftZones.has(zone)});if(car?.userData.publicLiftCutaway)publicLiftCutaways.push(car.userData.publicLiftCutaway);}
  else if(!curbEntry&&!p.seam&&!p.integrated)buildPassageEntrance({T,g,box,sign,p,label:p.label??(isB(p.to)?'一航 B 區':entranceTitles[p.to]??placeTitle(p.to))});
 }
}
function clearPassageVeil(){
 ui.passageVeil.style.opacity='0';delete ui.passageVeil.dataset.active;ui.passageFloor.textContent='';
}
function startPassage(edge){
 const decision=resolveTravel(edge.to,'walk');
 if(!decision.allowed){
  const back=worldAt(edge,-.43,lateral(edge,playerPos)-edge.center);
  Object.assign(playerPos,back);clearInput();
  report(decision.notice??departureNextText());return;
 }
 const short=shortFade.matches,lift=edge.kind==='lift',stairs=edge.kind==='stairs';
 const publicRide=edge.escalator&&edge.pair?.startsWith('t2-public')&&!short;
 passage={edge,landing:passageLanding(edge,lateral(edge,playerPos),olderB),elapsed:0,
  publicRide,swap:publicRide?publicEscalatorRide.swap:lift?(short?.32:.62):stairs?(short?.015:arrivalStairCut.swap):(short?.015:.095),
  finish:publicRide?publicEscalatorRide.finish:lift?(short?.68:1.19):stairs?(short?.035:arrivalStairCut.finish):(short?.035:.225),swapped:false};
 if(lift){
  ui.passageVeil.dataset.active='lift';
  ui.passageVeil.style.opacity=publicRide?'0':'1';
  ui.passageFloor.textContent=(edge.escalator?(edge.pair?.startsWith('t2-public')?'手扶梯 · ':'登機手扶梯 · '):'電梯 · ')+edge.fromFloor+' → '+edge.toFloor;
 }
 nearby=null;ui.prompt.hidden=true;ui.act.disabled=true;
}
function buildTerminal(g=stage){scene.background=new T.Color(0x355369);scene.fog=null;
  dressCorridorExpansion('terminal',{g,box,sign});
  box(g,0x566b77,0,-.46,0,22,.75,15);
  for(let ix=0;ix<10;ix++)for(let iz=0;iz<7;iz++){
    const tones=[0xb6c2c4,0xbcc8c8,0xb1bfc2,0xc1cacc,0xb8c4c7];const x=-9+ix*2,z=-6+iz*2;
    markStaticFloor(box(g,tones[(ix*7+iz*11)%tones.length],x,-.052,z,1.984,.104,1.984));
  }
  // The edge of the ceiling is cut away to keep the player readable.
  if(legacyArt)for(let i=0;i<32;i++){
    const x=-10+i*.63,z=-6.55+.23*Math.sin(i*.29),y=3.9+.18*Math.cos(i*.23);
    const strip=box(g,[0x72b9e0,0x9bd6e7,0xc1aceb,0x73cecb][Math.floor(i/4)%4],x,y,z,.72,.12,1.1,true);
    strip.rotation.y=.13*Math.cos(i*.29);
    box(g,0x405666,x,y+.13,z,.63,.15,1.03);
  }
  box(g,0x465763,0,.02,-8.95,24,.08,5.2);
  box(g,0xecd47c,-.1,.07,-8.4,23,.025,.10);
  for(let i=0;i<6;i++)box(g,0xdcebe9,-9.4+i*3.75,.07,-10.6,1.8,.025,.15);
  const plane=new T.Group();plane.position.set(-1,.12,-9.7);plane.rotation.y=1.25;g.add(plane);
  sphere(plane,0xe1edf0,0,.44,0,.77,.67,5.4);
  sphere(plane,0x4d697e,0,.59,1.96,.59,.25,.65);
  const wing=box(plane,0xc9d8de,0,.3,-.14,4.7,.13,.84);wing.rotation.y=.09;
  for(const x of [-1.2,1.2])sphere(plane,0x9eb6c6,x,.24,.11,.49,.46,.81);
  box(plane,0xc9d8de,0,.53,-2.05,1.9,.085,.52);
  const tail=box(plane,0x528d8b,0,.93,-2.05,.14,1.1,.70);tail.rotation.x=-.24;
  if(!mat.has('glass'))mat.set('glass',new T.MeshPhysicalMaterial({color:0x7ab6c7,transparent:true,opacity:.20,roughness:.42,depthWrite:false}));
  for(let x=-10;x<=10;x+=2){
    box(g,0x677e89,x,1.71,-6.48,.11,3.45,.18);
    if(x===10)continue;
    const glass=new T.Mesh(new T.PlaneGeometry(1.89,3.33),mat.get('glass'));
    glass.position.set(x+1,1.71,-6.46);g.add(glass);
  }
  box(g,0x8eaeb3,0,3.46,-6.46,20.1,.13,.20);
  box(g,0x718f99,0,.16,-6.46,20.1,.13,.17);
  for(const x of [-8.7,-.8,8.6])box(g,0xa5b5b8,x,1.85,-5.98,.33,3.71,.33);
  // Boutique: open frontage, backlit shelving and a display island.
  box(g,0x393c46,-4,1.22,-5.22,5.7,2.5,.19);
  box(g,0xc49d77,-4,2.45,-4.87,6,.19,1.65);
  box(g,0xffdbad,-4,2.36,-4.72,5.65,.055,1.24,true);
  sign(g,'精品選物',-4,2.44,-4.00,3.95,'#302933');
  for(let i=0;i<3;i++){
    const y=.65+i*.53;box(g,0xd0af93,-4,y,-4.98,5.0,.06,.35);
    for(let k=0;k<7;k++){
      const x=-6.22+k*.74;box(g,[0x99afbd,0xd8aa9c,0x967983,0x6f9c95][(i+k)%4],x,y+.13,-4.96,.29,.22,.2);
    }
  }
  if(!populated&&!cActive){const vendor=new T.Group();person(vendor,0x875e78);vendor.position.set(-4,0,-4.37);g.add(vendor);}
  box(g,0x68594f,-4,.43,-3.7,3.7,.82,.58);box(g,0xf2dcc2,-4,.87,-3.7,3.93,.14,.77);
  for(let k=0;k<4;k++){
    const x=-5.44+k*.96;disc(g,0xb19379,x,1.07,-3.67,.62,.09,.55);
    sphere(g,[0xe18e69,0xeff0db,0x68778b,0xab84a1][k],x,1.19,-3.72,.49,.28,.47);
  }
  // C5's botanical and apothecary themes inspire this original shop fixture.
  box(g,0x513a31,4.7,1.10,-5.64,4.8,2.13,.22);
  for(let j=0;j<3;j++)for(let i=0;i<7;i++){
   const x=2.77+i*.64,y=.37+j*.39;
   box(g,[0x956846,0x9c6b4e,0x855a43][(i+j)%3],x,y,-5.49,.60,.34,.13);
   box(g,0xe5c784,x,y,-5.404,.155,.035,.054,true);
  }
  for(const x of [2.51,6.79]){
   disc(g,0x9da793,x,1.63,-5.31,.4,.48,.46);
   for(let j=0;j<3;j++)cone(g,[0x4b8a66,0x8eaa6b,0x6e9970][j],x+(j-1)*.20,2.03+j*.11,-5.32,.48,.67,.46);
  }
  // Perfume island: glass bottles around the fictional mirror.

  box(g,0xebdeda,4.7,.39,-4.67,4.76,.76,2.03);
  box(g,0xc6aea8,4.7,.82,-4.67,4.87,.11,2.15);
  box(g,0xfcf2d5,4.7,.14,-3.58,4.8,.058,.055,true);
  for(let i=0;i<8;i++){
    if(i===3||i===4)continue;
    const x=2.82+i*.53,z=-3.90+(i%2)*.18;
    box(g,[0xbbe3d8,0xf0bfaa,0x8cb6bc,0xba98c8][i%4],x,1.08,z,.21,.39,.19,true);
    box(g,0xb7a58a,x,1.32,z,.11,.1,.1);
  }
  if(legacyArt){
  box(g,0xa48e7c,4.7,1.59,-4.4,1.59,1.76,.14);
  box(g,0x7cc7c5,4.7,1.61,-4.31,1.35,1.52,.09,true);
  for(let i=0;i<7;i++){
    const x=4.15+i*.183;
    const stripe=box(g,[0x7fbec2,0x459ba9,0x53789a][i%3],x,1.34+Math.cos(i)*.1,-4.25,.075,.66,.022,true);
    stripe.rotation.z=-.21;
  }
  }
  sign(g,'香氛・雨後森林',4.7,legacyArt?2.75:3.10,-4.13,3.78,'#18344a');
  // Lounge: wood base, deep green seat backs, window-facing rest area.
  box(g,0x9d8068,4.55,.058,4.65,5.15,.092,2.7);
  for(let k=0;k<4;k++){
    const x=2.96+k*.99;markSeat(box(g,0x3e695c,x,.44,4.70,.91,.35,.85),Math.PI);box(g,0x4f7b6e,x,.80,5.02,.91,.58,.19);
    box(g,0x8e7562,x,.18,4.70,.76,.27,.73);
  }
  sign(g,'觀景休息區',4.5,1.42,5.06,2.9,'#2c4e47');
  for(const x of [-7.7,8.0]){
    box(g,0x727f82,x,.28,3.68,1.15,.54,1.1);sphere(g,0x5c9e7b,x,.9,3.68,1.1,1.25,.99);sphere(g,0x91ba79,x+.31,.99,3.85,.69,.76,.65);
  }
  const guide=sign(g,'免稅商場  ✦  候機區',-7.0,2.6,-5.91,3.8,'#203b52');guide.rotation.y=.08;
  // Above the retail frontage: a visual cue for the separate upper floor.
  box(g,0x9caeac,-7.3,3.34,-5.38,5.9,.20,1.54);
  box(g,0x608779,-7.3,3.63,-4.73,5.92,.38,.12);
  for(let i=0;i<6;i++){
    const x=-9.68+i*.91;
    box(g,0x768581,x,3.60,-5.19,.51,.28,.57);
    sphere(g,[0x4b8a65,0x73a875,0x99b67f][i%3],x,3.98,-5.24,.64,.62,.64);
  }
  sign(g,'4F 空中花園',-7.15,3.50,-4.55,3.22,'#295149');
  if(previousArt)sign(g,'4F 空中花園入口',-.75,1.86,-2.87,2.7,'#26493f');if(previousArt)sign(g,'往報到大廳',-8,1.86,-.48,2.45);
  if(previousArt){const entry=sign(g,'往候機走廊',8.57,2.39,-1.25,3.12,'#203b52');entry.rotation.y=.11;}
  for(let i=0;i<5;i++)box(g,0xc6a56c,7.35+i*.42,.006,.25,.22,.022,.09,true);
}

function buildGateWalk(){
  const g=stage;scene.background=new T.Color(0x3b6075);scene.fog=null;
  dressCorridorExpansion('gateWalk',{g,box,sign});
  box(g,0x58707a,0,-.42,0,30,.74,11);
  for(let ix=0;ix<15;ix++)for(let iz=0;iz<5;iz++){
    const tones=ix>=10?[0xd9b871,0xe2c383,0xd7b579]:[0xbfc9cc,0xc6cfd0,0xb7c3c7];
    markStaticFloor(box(g,tones[(ix*4+iz*5)%3],-14+ix*2,-.052,-4+iz*2,1.985,.104,1.985));
  }
  const gmat=mat.get('glass')||new T.MeshPhysicalMaterial({color:0x8cbbc8,transparent:true,opacity:.19,roughness:.42,depthWrite:false});
  mat.set('glass',gmat);
  for(let x=-14;x<=14;x+=2){
    box(g,0x657e89,x,1.71,-4.82,.12,3.42,.19);
    if(x<14){
      const glass=new T.Mesh(new T.PlaneGeometry(1.90,3.29),gmat);
      glass.position.set(x+1,1.71,-4.8);
      g.add(glass);
    }
    box(g,0x839da4,x,3.53,-4.79,1.94,.14,.32);
    box(g,0xaad7e5,x,3.66,-4.64,1.92,.06,.14,true);
  }
  const apron=box(g,0x4f6068,0,-.1,-7.9,34,.1,6);
  box(g,0xe3cd87,0,-.038,-7.3,32,.02,.08);
  for(let i=0;i<7;i++)box(g,0xe4ebdc,i*4.8-14,-.036,-9.1,1.5,.02,.08);
  for(let k=0;k<7;k++){
    const x=3.2+k*1.24;
    markSeat(box(g,0x6c8983,x,.42,-3.4,1.09,.3,.8));
    box(g,0x487065,x,.75,-3.7,1.09,.56,.17);
    box(g,0x404c51,x,.18,-3.41,.86,.28,.61);
  }
  const room=new T.Group();g.add(room);
  box(room,0x826246,7.95,.027,-3.0,11.2,.045,3.1);
  box(room,0x966f50,7.95,1.45,-4.68,11.2,2.9,.13);
  for(let k=0;k<43;k++)box(room,k%2?0xab8060:0x987454,k*.25+2.7,1.44,-4.59,.05,2.86,.09);
  box(room,0x474e49,3.02,.37,-2.84,1.1,.68,1.11);
  sphere(room,0x79a688,3.02,1.08,-2.84,.94,1.24,.8);
  sign(room,'候機室・觀景窗',8.0,2.40,-4.45,4.52,'#264b46');
  if(previousArt)sign(g,'免稅商場',-12.9,2.21,-1.45,3.15,'#203b52');
  sign(g,'候機室 →',-.1,2.23,-2.27,3.15,'#203b52');if(previousArt){sign(g,'4F 空中花園',1.4,1.84,-2.14,2.43,'#294d41');sign(g,'往中央免稅中庭',13.15,1.94,-.34,3.08);}
  // An original movie alcove, inspired by theme only, without copying film assets.
  box(g,0x353d51,-4.7,1.42,-4.48,4.45,2.83,.21);
  box(g,0x4a3042,-4.7,1.45,-4.31,3.35,1.57,.16);
  box(g,0xeeb995,-4.7,1.47,-4.19,2.84,1.18,.11,true);
  for(let i=0;i<10;i++)box(g,0xd58e79,-5.95+i*.28,1.16,-4.117,.14,.09,.016);
  sign(g,'台灣影像角',-4.7,2.58,-4.11,3.05,'#452946');
  if(!previousArt){
   // Original small projector silhouette: nod to the C8 design, not an
   // exact sculpture or signage recreation.
   box(g,0x394854,-6.48,.80,-3.42,.49,.33,.37);
   for(const x of [-6.62,-6.27]){
    const reel=disc(g,0x70828a,x,1.13,-3.40,.33,.08,.33);reel.rotation.x=Math.PI/2;
    const cap=disc(g,0x384650,x,1.13,-3.35,.095,.06,.095);cap.rotation.x=Math.PI/2;
   }
   for(const [dx,dz,lean] of [[-.15,-.04,-.33],[.15,-.04,.33],[0,.13,.0]]){
    const leg=box(g,0x73868b,-6.48+dx,.39,-3.42+dz,.044,.64,.044);leg.rotation.z=lean;
   }
  }
  for(let i=0;i<3;i++){
    const x=-5.50+i*.8;box(g,previousArt?0x663545:0xa84545,x,.44,-3.02,.68,.28,.64);
    box(g,previousArt?0xa76473:0xba5450,x,.69,-3.27,.68,.49,.18);
  }
}


function buildForest(){
  const g=stage;scene.background=new T.Color(0x305b68);scene.fog=new T.Fog(0x366575,14,32);
  box(g,0x334f51,0,-.45,0,22,.8,15);
  box(g,0x58806d,0,-.012,0,20,.06,13);
  for(let k=0;k<18;k++){
    const x=Math.cos(k*2.43)*(6.2+k%4),z=Math.sin(k*2.43)*(5.1+k%2),h=2.3+(k%4)*.28;
    box(g,legacyArt?0x604e53:0x3e3049,x,.82,z,.36,1.65,.37);
    cone(g,legacyArt?(k%2?0x357d70:0x386b64):(k%2?0x3e365b:0x312b51),x,1.69,z,1.88,h,1.9);
    cone(g,legacyArt?0x60a891:0x545078,x,2.32,z,1.42,h*.82,1.44);
  }
  for(let k=0;k<22;k++){
    const x=Math.sin(k*6.17)*9,z=Math.cos(k*4.9)*6;
    const s=.15+(k%4)*.08;sphere(g,legacyArt?(k%2?0x90d7a9:0xbdf6c1):(k%2?0xc7a7e8:0xffdeb5),x,s*.6,z,s,s,s*.8,true);
  }
  for(let k=0;k<6;k++){const x=-5.9+k*1.25,z=3.9-k*.62;disc(g,legacyArt?0x829b98:0x8f82a2,x,.04,z,1.2,.11,.92)}
  sign(g,'← 回免稅航廈',-6.3,1.1,3.1,3.2);
}
const dist=(x,z)=>Math.hypot(playerPos.x-x,playerPos.z-z);
const refreshIslandSign=()=>art?.setIslandName?.(placeTitle(starterIslandId));
let dialogBack=null;
function close(){dialogBack=null;clearPresenceRoster();ui.dialog.querySelector('.character-panel')?.dispose?.();ui.dialog.querySelector('.item-flying-thumbnail')?.remove();if(ui.dialog.open)ui.dialog.close();ui.dialog.classList.remove('map-open','network-open','hud-menu','shop-appearance','shop-catalog','shop-detail-view','onboarding-look','onboarding-task','starter-setup','starter-transit','quest-log-open','settings-menu','player-card-editor-open','controls-help-open');clearInput();}
function open(tag,title,body,buttons){
 dialogBack=null;clearPresenceRoster();
 ui.dialog.querySelector('.character-panel')?.dispose?.();
 ui.dialog.querySelector('.item-flying-thumbnail')?.remove();
 if(ui.actions.parentElement!==ui.dialog)ui.dialog.append(ui.actions);
 ui.dialog.setAttribute('aria-labelledby','dialogTitle');
 ui.dialog.setAttribute('aria-describedby','dialogBody');
 ui.dialog.classList.remove('map-open','network-open','hud-menu','shop-appearance','shop-catalog','shop-detail-view','onboarding-look','onboarding-task','starter-setup','starter-transit','quest-log-open','settings-menu','player-card-editor-open','controls-help-open');ui.dialogTag.textContent=tag;ui.dialogTitle.textContent=title;ui.dialogBody.textContent=body;ui.actions.replaceChildren();ui.dialog.querySelector('.airport-map')?.remove();ui.dialog.querySelector('.hud-menu-info')?.remove();ui.dialog.querySelector('.character-panel')?.remove();ui.dialog.querySelector('.shop-cards')?.remove();ui.dialog.querySelector('.shop-exhibits')?.remove();ui.dialog.querySelector('.shop-item-detail')?.remove();ui.dialog.querySelector('.onboarding-choice-panel')?.remove();ui.dialog.querySelectorAll('.starter-content,.starter-progress').forEach(n=>n.remove());ui.dialog.querySelector('.quest-log')?.remove();ui.dialog.querySelector('.controls-help')?.remove();clearInput();
 for(const [label,fn] of buttons){const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=!fn;if(fn)b.onclick=fn;ui.actions.append(b)}
 if(!ui.dialog.open)ui.dialog.showModal();
}
function save(){try{localStorage.setItem('everrich-webgpu-demo-v1',JSON.stringify({...state,hp:5}))}catch{}}
function start(zone,portal=false,walkArrival=null){
  const legacyRetail=zone==='terminal';zone=canonicalTpeZone(zone);
  const owned=zone===starterIslandId?{airport:starterCampaign,room:selectedIslandRoom()}:liveAirportRegistry.owner(zone);if(!owned||owned.airport.status!=='playable')return;
  const room=customRoom(zone);
  if(zone!==mode)onlinePopover?.close();
  if(state.mapResumeZone&&state.mapResumeZone!==zone)delete state.mapResumeZone;
  if(zone!==starterIslandId&&!guestIsland){state.lastGameZone=zone;save();}
  if(isHeadquartersZone(zone)){state.hqFloor=zone;save();}
  else if(state.hqFloor){delete state.hqFloor;save();}
  setCSeatPose(T,visibleFigurine,false);sitting=null;seatFixtures=[];
  weatherView?.dispose();weatherView=null;
  exteriorView?.dispose();exteriorView=null;
  if(!walkArrival){arrivalLandingLook=0;flightCut=null;}
  moveAttack=null;bolt=null;magicCooldown=0;hitPulse=0;
  if(zone===khhTidelightRealm){mob=newKhhMirrorMob(state.khhMirrorReward===true);prize=null;safe=.55;}
  guard=zone===expeditionIsland&&state.expedition.stage==='island'?newTideGuard():null;
  if(zone===starterIslandId){starterWalk=0;starterLookPractice=null;firstPerson=state.profilePhase==='training'&&starterNeedsFirstPerson(starterPracticeStatus(state.starterPractice).id);}
  if(!isKhhDepartureJourney(zone))khhDepartureProgress=savedDepartureProgress(state.journey);
  Object.assign(playerWalk,newWalkCycle());playerRig.appearance(state.appearance,owned.airport.id==='khh');playerRig.pose(playerWalk);
  if(!walkArrival){passage=null;clearPassageVeil();}
  crowd?.dispose();crowd=null;
  if(crowdGroup){stage.remove(crowdGroup);crowdGroup=null;}
  finish?.dispose();finish=null;
  if(finishGroup){stage.remove(finishGroup);finishGroup=null;}
  const keepAtrium=isAtrium(zone)&&isAtrium(mode)&&!!art;
  if(passageDecor&&keepAtrium){
   passageDecor.traverse(o=>{if(o.material?.map){o.material.map.dispose();o.material.dispose();o.geometry?.dispose();}else if(o.name==='門側玻璃'){o.material?.dispose();o.geometry?.dispose();}});
   stage.remove(passageDecor);
  }
  passageDecor=null;
  const landing=portal==='ride'&&ride?{x:playerPos.x,z:playerPos.z}:null;
  if(!keepAtrium){
   disposeLongWing(longWingGroups);longWingGroups=[];
   art?.dispose?.();art=null;
   stage.traverse(o=>{if(/^(A ·|C ·|DAY ·|PHOTO ·|KIT ·)/.test(o.parent?.name??''))return;if(o.material?.map){o.material.map.dispose();o.material.dispose();o.geometry.dispose()}else if(o.name==='門側玻璃'){o.material.dispose();o.geometry.dispose()}else if(o.material&&o.material===mat.get('glass'))o.geometry.dispose()});
   disposeStaticFloorBatches(stage);
   stage.clear();
  }
  mirrorOpen=false;ride=null;mode=zone;presenceWalking=false;livePlayers.switchRoom();resetShopStick();shopLookKeys.clear();shopCamera=baseShopView(zone,isNorth(zone));shopViewHud();
  if(room){
   const group=new T.Group();stage.add(group);
   art=renderAirportRoom({id:zone,room,T,g:group,scene,box,disc,sphere,sign});
   const spawn=zone===starterIslandId&&state.profilePhase==='training'?starterResumeSpawn(state.starterPractice):room.spawn;
   playerPos={x:spawn.x,z:spawn.z};player.rotation.y=spawn.yaw??0;
  }
  else if(zone==='terminal'){buildTerminal();playerPos={...(portal==='walk'?arrival.fromWalk:portal==='atrium'?{x:-t2CorridorEdges.terminal.side+1.14,z:.95}:portal?arrival.fromForest:arrival.firstVisit)};}
  else if(zone==='gateWalk'){buildGateWalk();playerPos={...arrival.gateWalk};}
  else if(zone==='plaza'&&!previousArt){const group=new T.Group();stage.add(group);art=buildDepartureCurb({T,g:group,scene,box,disc,sphere,sign});playerPos={...curb.spawn};player.rotation.y=Math.PI;}
  else if(isNorth(zone)){const group=new T.Group();stage.add(group);art=buildNorth({T,g:group,scene,sign,backdropEnabled});playerPos={...northArrival};player.rotation.y=Math.PI/2;}
  else if(isA(zone)){const group=new T.Group();stage.add(group);art=buildA({T,g:group,scene,box,disc,sphere,sign});playerPos={...aArrival};player.rotation.y=Math.PI/2;}
  else if(isB(zone)){const group=new T.Group();stage.add(group);art=buildB({T,g:group,scene,box,disc,sphere,sign,backdropEnabled});playerPos={...bArrival};player.rotation.y=Math.PI/2;}
  else if(isAtrium(zone)){
   if(!keepAtrium){
    const group=new T.Group();stage.add(group);
    const atriumArt=buildAtrium({T,g:group,scene,box,disc,sphere,sign,study:artFlag==='study',refined,photoT2});
    const retail=new T.Group();retail.position.x=retailOffset;stage.add(retail);buildTerminal(retail);
    const finishArt=new T.Group();retail.add(finishArt);
    const retailArt=installArt({T,g:finishArt,scene,box,sphere,disc,sign,mode:'terminal',photoRoute:!previousArt,mirrorRefined:refined,retailRebuild,photoT2});
    const retailDetails=finishAirportScene({id:'terminal',T,g:retail,box,disc,sphere,sign});
    // Continuous ground at the former room seam and the slightly larger atrium edge.
    box(stage,0xb4c5ca,11.55,-.065,1.27,1.0,.12,13.85);
    box(stage,0xb4c5ca,retailOffset,-.067,8.05,26.2,.12,.32);
    const east=sign(stage,'C 區候機 →',centralBounds.maxX-2.6,2.8,.25,3.8,'#244963');
    const west=sign(stage,'← D 區候機',centralBounds.minX+2.8,2.8,.25,3.8,'#244963');
    art={animate(t){atriumArt.animate(t);retailArt.animate(t);retailDetails?.animate?.(t);},reveal(show,replay){retailArt.reveal(show,replay);},dispose(){retailDetails?.dispose?.();retailArt.dispose();atriumArt.dispose();}};
   }
   playerPos=landing??(zone==='atriumDeck'?{...upLane.approachUpper}:legacyRetail?(portal===true?{...centralForestReturn}:{...centralRetailArrival}):{...extraArrival});
   player.rotation.y=zone==='atriumDeck'?Math.PI*.5:Math.PI;
  }
  else if(airportWorld[zone]){art=buildAirportZone(zone,{g:stage,scene,T,box,sphere,disc,cone,sign,person,legacyArt,previousArt,refined,fullArt,streetRefresh:c5Street,c5Gray});playerPos=zone==='dPier'&&fullArt?{x:-7.88,z:.25}:zone==='t1hall'?{x:0,z:8.05}:{...extraArrival};if(zone==='dPier'&&fullArt)player.rotation.y=Math.PI/2;if(zone==='t2hall')player.rotation.y=Math.PI;}
  else{buildForest();playerPos={...arrival.forest};mob={x:2.2,z:-1.5,hp:3,flash:0};prize=null;safe=1.2;state.visited=true;save()}
  const isDay=!legacyArt&&zone!=='forest',isGrove=!legacyArt&&zone==='forest';
  light.color.setHex(isGrove?0xd9bdfd:isDay?0xe7f3ff:0xfff1d8);
  light.groundColor.setHex(isGrove?0x2c2445:isDay?0x82979f:0x526b9b);
  light.intensity=isGrove?1.85:isDay?1.9:2.25;
  sun.color.setHex(isGrove?0xc19ee7:isDay?0xf7f4e9:0xffe1bc);
  sun.intensity=isGrove?1.45:isDay?2.15:2.35;
  sun.position.set(isDay?4:-4,9,isDay?-9:5);
  if(zone==='khh-checkin'){
   // Soft daylight room only. Defaults above are restored on every other zone load.
   light.color.setHex(0xf3f8ff);light.groundColor.setHex(0xc5c9c5);light.intensity=2.36;
   sun.color.setHex(0xfff9f2);sun.intensity=2.28;sun.position.set(7,14,-6);
  }
  if(zone==='khh-arrival-corridor'){
   light.color.setHex(0xf5f9ff);light.groundColor.setHex(0xc5ceca);light.intensity=2.18;
   sun.color.setHex(0xfaf8f0);sun.intensity=1.90;sun.position.set(-3,10,-7);
  }
  if(zone==='khh-lounge'||zone==='khh-east'){
   const east=zone==='khh-east';light.color.setHex(east?0xf8f3e8:0xf2f0e8);light.intensity=east?1.72:1.58;
   sun.intensity=east?1.88:1.79;sun.position.set(east?4:-5,8,-2.5);
  }
  if(!room&&zone!=='t1hall'&&zone!=='t2hall'&&!(zone==='plaza'&&!previousArt)&&!isNorth(zone)&&!isA(zone)&&!isB(zone)&&!isAtrium(zone)&&(isDay||isGrove)){
   const group=new T.Group();stage.add(group);
   art=zone==='terminal'||isGrove?installArt({T,g:group,scene,box,sphere,disc,sign,mode:zone,photoRoute:!previousArt,mirrorRefined:refined,retailRebuild,photoT2}):dressTerminal({T,g:group,scene,box,disc,sphere,sign,id:zone,beautyArt,fullArt,c5Street,c5Gray,backdropEnabled});
  }
  if(!room&&fullArt&&zone!=='t1hall'&&zone!=='t2hall'){finishGroup=new T.Group();stage.add(finishGroup);finish=finishAirportScene({id:zone,T,g:finishGroup,box,disc,sphere,sign});}
  boardingStepMotion=[];publicLiftCutaways=[];
  if(zone!==starterIslandId&&modernDoors(zone))drawPassages(zone);
  buildJunctionGallery(zone,{g:stage,box,sign});
  if(zone===starterIslandId){
   const roster=starterIslandNpcMode(isIslandHome(state),!!guestIsland,hasIslandButler(state));
   if(roster==='driver'){
    const driver=makeCFigurine(T,'male-city');driver.root.name='Island tutorial · Shuttle driver';
    driver.root.position.set(starterDeparturePoint.x,0,starterDeparturePoint.z);
    driver.root.rotation.y=-.24;setCToonPlayer(driver.root);stage.add(driver.root);
   }
   if(roster==='butler'){
    const npc=makeCFigurine(T,'male-city');npc.root.name='Island Butler · 阿澄';
    npc.root.position.set(islandButler.x,0,islandButler.z);npc.root.rotation.y=islandButler.yaw;
    npc.pose({amount:0,bob:0});setCToonPlayer(npc.root);stage.add(npc.root);
   }
  }
  if(zone===starterIslandId)refreshIslandSign();
  if(zone==='t1hall'||zone==='t2hall')for(const p of tpeTerminalTransferPoints[zone]){
   const heading=sign(stage,'機捷 '+tpeMrtOrigin(zone).station,p.x,2.25,p.z-.76,2.35,'#503a74');
   heading.scale.y=.69;
   box(stage,0xa88fc7,p.x,.019,p.z,1.02,.026,.073);
  }
  if(zone==='plaza'&&!previousArt)sign(stage,'1F 接機大廳',8.52,1.79,-1.52,1.35,'#2b5677');
  if(isA(zone)||isB(zone)){
   buildT1WingPanels(zone,{g:stage,box,sign});
   const q=isA(zone)?t1DepartPoints.gateA:t1DepartPoints.gateB;
   const y=isA(zone)?aHeight(q.z):0;
   sign(stage,q.h,q.npcFoot.x,y+2.11,q.npcFoot.z-0.18,2.2,'#2b5677');
   const agent=makeTpeStaff(q.npcFoot);
   agent.position.y=y;stage.add(agent);
  }
  if(wingIds.includes(zone))longWingGroups=buildLongWing(zone,{T,g:stage,box,sign});
  if(t2WingSpace[zone])buildT2WingWayfinding(zone,{g:stage,T,box,sign});
  if(zone==='gateWalk'){
   const people=[tpePoints.gate];
   for(const q of people){
    sign(stage,q.h,q.x,2.12,q.z-.47,1.63,'#2b5677');
    stage.add(makeTpeStaff(q));
   }
  }
  if(zone==='khh-checkin'){const desk=room.points.find(p=>p.id==='khh-checkin-desk');if(desk)sign(stage,'A 櫃 · 遊戲報到',desk.x-.55,2.27,desk.z-.81,1.64,'#315768');}
  if(zone==='khh-arrival'&&state.expedition.stage==='hall'){
   const {x,z}=expeditionDesk;
   sign(stage,'海風島委託',x,1.86,z-.49,1.9,'#285868');
   const stand=box(stage,0xdcebe0,x,.76,z-.49,.13,1.49,.14);stand.name='海風島委託會合標牌';
  }
  if(zone===expeditionIsland){
   const q=room.points.find(v=>v.id==='expedition-return');
   sign(stage,'林海青  /  返程接駁',q.x,1.91,q.z-.54,2.39,'#275d62');
   const crew=new T.Group();stage.add(crew);person(crew,0x366b72);crew.position.set(q.npcFoot.x,0,q.npcFoot.z);
  }
  if(walkArrival){playerPos={x:walkArrival.x,z:walkArrival.z};player.rotation.y=walkArrival.yaw;}
  eyeHomeFacing=player.rotation.y;eyeLook=firstPersonFromFacing(eyeHomeFacing);
  if(zone===starterIslandId&&firstPerson)eyeLook=starterIntroLook(playerPos);
  const plazaGuideCrowd=zone==='plaza'&&!previousArt?{crowd:[...crowdFor('plaza'),{...clerk(taoyuanNewcomerGuide.x,taoyuanNewcomerGuide.z,'airport',taoyuanNewcomerGuide.yaw),name:taoyuanNewcomerGuide.name}]}:null;
  const legacyShopC=cActive&&!room&&!populated&&zone===centralZone?{crowd:[clerk(retailOffset-4,-4.37,'shop')]}:null;
  if((room?.crowd?.length||(!room&&populated)||legacyShopC||plazaGuideCrowd)&&zone!=='forest'){
   crowdGroup=new T.Group();stage.add(crowdGroup);
   crowd=createAirportCrowd({T,id:zone,g:crowdGroup,room:room??plazaGuideCrowd??legacyShopC,cFigurine:cActive,reduced:()=>shortFade.matches});crowd?.animate(crowdClock,playerPos.x);
  }
  if(backdropEnabled)exteriorView=mountZoneBackdrop({T,stage,scene,bounds:region(zone),profile:backdropFor(owned.airport,zone),airportId:owned.airport.id});
  weatherView=mountWeather({T,scene,stage,light,sun,exposure:exposureFor(room,owned.airport,zone)});
  const skyNow=worldWeather.get();weatherView.apply(skyNow,0,{mobile:touchControl.matches,reduced:shortFade.matches});updateWeatherBadge(skyNow.condition);
  shopForeground=null;lastShopCut=null;departureWalls=[];
  if(zone===departureHub)stage.traverse(o=>{if(o.userData.departureCut)departureWalls.push(o);});
  nearby=null;npcFocusRing.update(null,t);mrtFocusRing.update(null,t);ui.prompt.hidden=true;ui.act.disabled=true;cd=0;hud();
  northMapStart=null;
  if(isNorth(zone)) updateNorthMap();
  else if(room)mini.setZone(room.bounds,activePoints(zone),room.blocks??[],placeTitle(zone),room.belts,tpeMapAxes(zone,room.bounds));
  else mini.setZone(region(zone),activePoints(zone),[...extensionBlocks(zone),...(isA(zone)?[...aRailBlocks,...aSeatBlocks]:isB(zone)?bBlocks:zone==='t2hall'?tpeHallBlocks:zone==='t1hall'?t1HallBlocks:zone==='atrium'?[...blockedAreas(zone),escalatorFootprint,...(refined?atriumObjects:[]),...(photoT2?[centralRetailIsland]:[])]:zone==='terminal'&&photoT2?[...blockedAreas(zone),t2RetailIsland]:zone==='gateWalk'&&beautyArt?[...blockedAreas(zone),...(t2WingSpace[zone]?.blocks??[]),...(c5Street?c5StreetBlocks:beautyBlocks)]:zone==='dPier'&&fullArt?[...dFurniture,...t2WingSpace.dPier.blocks]:blockedAreas(zone))],placeTitle(zone),[...(isB(zone)?[belt]:zone==='dPier'&&fullArt?[dBelt]:[]),...extensionBelts(zone)],tpeMapAxes(zone,region(zone)));
  const northSeats=isNorth(zone)?northGates.flatMap(b=>[-13.2,-9.30,10.4,14.4].flatMap(dx=>[-11.8,-8.9].flatMap(z=>Array.from({length:4},(_,i)=>({x:b.x+dx+i*.63,z,y:.535,yaw:0}))))):[];
  seatFixtures=buildSeatFixtures(T,stage,region(zone),(x,z)=>moveBlocked(zone,x,z),northSeats);
  batchStaticFloors(T,stage);
  updateLongWing(longWingGroups,playerPos.x,eyeActive());
  moveMini();fitCamera?.();
}
const travelContext=()=>({khhDepartureProgress});
function resolveTravel(to,via='fixture'){return airportSession.route({from:mode,to,state,context:travelContext(),via});}
function departureNextText(){
 return state.journey.flight==='new'?progressText(state.journey):state.journey.flight==='boarded'?khhDepartureGuidance(khhDepartureProgress):progressText(state.journey);
}
const trainingOnIsland=()=>mode===starterIslandId&&state.profilePhase==='training';
const currentStarterLesson=()=>trainingOnIsland()?starterPracticeStatus(state.starterPractice).id:null;
let starterBagVisiting=false;
function beginStarterBagVisit(){
 if(currentStarterLesson()!=='bag')return;
 starterBagVisiting=true;
 coach.stop();
 clearInput();
}
function finishStarterBagLesson(){
 if(!starterBagVisiting||currentStarterLesson()!=='bag'||!recordStarterPractice(state,'bag'))return;
 starterBagVisiting=false;
 close();save();hud();focusPlay();
}
function endStarterBagVisit(){
 if(!starterBagVisiting||ui.dialog.open)return;
 starterBagVisiting=false;
 // Escape or the system close gesture only pauses the lesson.
 hud();
}
function practice(id){
 if(currentStarterLesson()!==id)return;
 const explain=starterCoachExplains(id);
 if(explain&&!coach.complete(id))return;
 if(!recordStarterPractice(state,id))return;
 save();
 if(id==='perspective')coach.stop();
 // Reaching the practice goal must not release held keys or the camera stick.
 if(id!=='camera')clearInput();
 if(!explain){hud();if(id==='perspective')focusPlay();}
}
function syncStarterCoach(){
 const practice=trainingOnIsland()?starterPracticeStatus(state.starterPractice,touchControl.matches):null;
 if(coach.explaining()||starterBagVisiting)return;
 coach.sync(backend!=='loading'&&backend!=='unavailable'&&starterCoachTarget(practice?.id,firstPerson)?{id:practice.id,number:practice.complete+1,total:practice.total,touch:touchControl.matches}:null);
}

function moveMini(){mini.move(playerPos,player.rotation.y);}
function updateNorthMap(){
 const limits=northWindow(playerPos.x);
 if(northMapStart!==limits.minX){
  northMapStart=limits.minX;
  const inside=p=>p.x>=limits.minX&&p.x<=limits.maxX;
  const walls=northRails.filter(r=>r.minX<limits.maxX&&r.maxX>limits.minX).map(r=>({...r,minX:Math.max(r.minX,limits.minX),maxX:Math.min(r.maxX,limits.maxX)}));
  mini.setZone(limits,activePoints('north').filter(inside),walls,placeTitle('north'),northBelts);
 }
 const distance=northDistance(playerPos.x),near=northGates.reduce((a,b)=>Math.abs(a.x-playerPos.x)<Math.abs(b.x-playerPos.x)?a:b);
 const txt=`北廊 ${distance}／738 m · 近 ${near.label}`;if(ui.links.textContent!==txt)ui.links.textContent=txt;
}
function hud(){
 const room=customRoom(mode);
 if(room){
  ui.zone.textContent=airportOf(mode).code+' / '+(room.tag??'TERMINAL');
  ui.zoneTitle.textContent=placeTitle(mode);ui.scaleInfo.hidden=false;
  ui.links.textContent=room.subtitle??'';ui.objective.textContent=mode===departureHub?departureNextText():room.objective??'跟著門牌探索航廈';
 }else if(airportWorld[mode]){const a=airportWorld[mode];ui.zone.textContent=isB(mode)?'T1 / GATES B':a.tag;ui.zoneTitle.textContent=placeTitle(mode);ui.scaleInfo.hidden=false;ui.links.textContent=isB(mode)?'候機座位・電動步道':a.subtitle;ui.objective.textContent=isB(mode)?'搭電動步道往 B 區，或走旁邊的通道':mode==='dPier'&&fullArt?'逛精品櫃，搭右側電動步道往北廊，或沿主走道走':a.objective;}else{
 ui.zone.textContent=mode==='terminal'?'T2 / DUTY FREE':mode==='gateWalk'?'T2 / DEPARTURE':'MIST GROVE';
 ui.zoneTitle.textContent=mode==='terminal'?'二航免稅街':mode==='gateWalk'?'C 區候機走廊':'霧林異次元';
 ui.scaleInfo.hidden=mode==='forest';ui.links.textContent=mode==='gateWalk'?(beautyArt?'美妝長廊・觀景候機室':'候機走廊・觀景候機室'):'免稅街・香氛島櫃';
 ui.objective.textContent=mode==='terminal'?(state.earned?'霧光已入收藏，逛店或再戰一場':state.hat?'試聞雨後森林，或往候機走廊':'逛精品櫃，或穿過右側大門前往候機區'):mode==='gateWalk'?(c5Street?'沿主走道逛免稅櫃，往前到候機座位':beautyArt?'沿著藍灰地毯逛美妝櫃，或往前到候機室休息':'沿著玻璃窗走，可以在候機室休息'):(mob.hp>0?'靠近霧靈，空白鍵攻擊':prize?'走上前撿起霧光結晶':'帶著結晶回免稅航廈');}

 if(!isHeadquartersZone(mode)&&(isExpeditionZone(mode)||['arrived','reclaim','hall'].includes(state.expedition.stage))){
  const direction=flightCut?'航班移動中':expeditionInstruction(state.expedition);
  ui.objective.textContent=direction;
  if(mode===expeditionCabin)ui.zoneTitle.textContent=(state.expedition.stage==='cabin-back'?'ER022 返程':'ER021 去程')+'・飛機客艙';
  if(mode===expeditionIsland&&guard?.hp>0)ui.zoneTitle.textContent='海風島・'+islandBossName+' '+guard.hp+' / '+tideHP;
 }
 if(mode===khhTidelightRealm)ui.objective.textContent=mob.hp>0?'沿燈籠往前，打倒珠潮靈；身後的潮光鏡可回去':prize?'靠近拾起潮光貝，再回入口潮光鏡':'潮光貝已入收藏，沿燈籠回入口';
 document.body.dataset.combat=mode==='forest'||mode===khhTidelightRealm&&mob.hp>0||mode===expeditionIsland&&Boolean(guard?.hp)?'on':'off';
 if(state.expedition.stage==='ready'&&(mode==='khh-checkin'||mode==='khh-east'||(isKhhDepartureJourney(mode)&&mode!==departureHub)))ui.objective.textContent=departureNextText();
 if(trainingOnIsland()){
  const step=starterPracticeStatus(state.starterPractice,touchControl.matches);
  ui.objective.textContent=starterViewHint(step.id,firstPerson,touchControl.matches)
   ??(spotlightLesson(step.id)?'操作教學 '+(step.complete+1)+' / '+step.total:step.text);
 }
 applyStarterCameraCue(currentStarterLesson(),firstPerson,ui.shopViewStick,ui.shopViewKnob,viewPerspective);
 document.body.dataset.starterPractice=trainingOnIsland()?'on':'off';
 syncStarterCoach();
 const introObjective=onboardingObjective(state.onboardingStage,mode);
 if(introObjective&&!isExpeditionZone(mode))ui.objective.textContent=introObjective;
 const airportHint=airportSession.hint(mode,state);if(airportHint)ui.objective.textContent=airportHint;
 if(mode===starterIslandId&&(guestIsland||isIslandHome(state)))ui.objective.textContent=guestIsland
  ?'你在 '+guestIsland.nickname+' 的島上。想離開時，走到計程車旁。'
  :hasIslandButler(state)?'回家了。去找管家阿澄聊聊，或搭計程車出門。':'回家了。想出門時，到計程車旁選目的地。';
 ui.coins.textContent='🟡 '+state.coins;ui.hp.textContent='♥ '+state.hp+' / 5';const stampCount=Number(Boolean(state.stamp))+Number(Boolean(state.khhStamp))+readTpeDiscovery(state).length;ui.loot.textContent=(stampCount?'▣ '+stampCount+' · ':'')+'◇ '+state.crystals+(state.khhMirrorReward?' · 貝 1':'');
 ui.brandTitle.textContent='機場探索 RPG';
 ui.brandAirport.textContent=mode===starterIslandId?placeTitle(mode):airportOf(mode).code+' · '+airportOf(mode).label;
 visibleQuests=questMarkersFor(mode,state);mini.setQuest(visibleQuests);
 document.body.dataset.airport=airportOf(mode).id;document.body.dataset.zone=mode;document.body.dataset.hat=String(equippedWardrobe(state,'head')==='hat');
}
function recordJourney(event){
 const next=journeyEvent(state.journey,event);
 if(next.changed){
  state.journey=next.journey;
  if(event==='checkin')finishOnboardingCheckin(state);
  state.coins+=next.reward;
  save();hud();
 }
 return next;
}
function openKhhDepartureQuest(back=close){
 openQuestLog({questId:'khh-departure',back});
}
function openKhhBoardingPass(){
 open('A 櫃 · 模擬報到','我的登機證',`遊戲航班 ${flight.number}・${flight.route}\n登機門 ${flight.gate}・座位 ${flight.seat}・${passStatus(state.journey)}`,
  [['查看出境委託',()=>openKhhDepartureQuest(openKhhBoardingPass)],['返回遊戲',close]]);
}
function openCheckin(){
 if(state.journey.flight!=='new'){openKhhBoardingPass();return;}
 open('A 櫃 · 模擬報到','高雄出發',`遊戲航班 ${flight.number}・${flight.route}。領取後從左或右入口前往出境通關，不需輸入任何真實資料`,[
  ['領取遊戲登機證',()=>{recordJourney('checkin');openKhhBoardingPass();report('已領取遊戲登機證')}],['等一下',close]]);
}
function openTaoyuanNewcomer(){
 open('新人指導員',taoyuanNewcomerGuide.name,'歡迎到桃園機場！穿過前面的玻璃門就是二航報到大廳。想看看其他地方，可以打開右上的機場地圖；要和人聊天，就走近後互動。',[
  ['進二航逛逛',()=>{if(state.onboardingStage==='guide'){state.onboardingStage='complete';save();hud();}close();focusPlay();}],
  ['看機場地圖',()=>{if(state.onboardingStage==='guide'){state.onboardingStage='complete';save();hud();}openMap();}]
 ]);
}
function openNewcomerGuide(){
 const started=state.journey.flight!=='new',hasDirections=state.onboardingStage==='check-in';
 open('新人指導員',newcomerGuide.name,started?'你的登機證已經領好了。接著可以照航程指示往前走。':hasDirections?'沿玻璃門進報到大廳，找掛著黃色驚嘆號的 A 櫃人員。拿到的是遊戲登機證，不用填真實資料。':`你好，我是${newcomerGuide.name}。第一次來嗎？先跟著黃色驚嘆號，穿過玻璃門去報到大廳的 A 櫃領遊戲登機證。`,[
  [started||hasDirections?'知道了':'前往報到大廳',()=>{
   if(meetNewcomerGuide(state)){save();hud();report('主線：到報到大廳的 A 櫃領遊戲登機證');}
   close();focusPlay();
  }],['查看出境委託',()=>openKhhDepartureQuest(openNewcomerGuide)]
 ]);
}
function openKhhHelp(){
 const status=state.journey.errand;
 open('出境服務台','需要幫忙嗎？','要報到的話，往左找 A 櫃。兩個出境入口會通到同一座大廳；過安檢和證照查驗後，在中央橫廊右轉就是東翼。',[
  ['查看出境委託',()=>openKhhDepartureQuest(openKhhHelp)],
  [status==='new'?'有什麼需要幫忙？':'問行李吊牌的事',()=>{
   open('出境服務台','遺落的行李吊牌',
    status==='new'?'林映禾掉了行李吊牌，會在東翼 23 號門附近靠窗等。你方便順路送過去嗎？':
    status==='carrying'?'吊牌已經交給你了。旅客就在東翼 23 號門附近靠窗的位置。':'他已經拿到吊牌了，剛剛還特地回來道謝。',
    status==='new'?[['接下委託',()=>{recordJourney('accept-tag');close();report('接到委託：把行李吊牌交給東翼的旅客')}],['回服務台',openKhhHelp]]:[['回服務台',openKhhHelp]]);
  }],['繼續走',close]]);
}
function openKhhTraveler(){
 const status=state.journey.errand;
 open('東翼 · 候機旅客',tagTravelerName,
  status==='carrying'?'你是從出境服務台過來的嗎？我剛在找行李吊牌，本來以為弄丟了。':
  status==='delivered'?'吊牌掛回去啦。謝謝你，不然我下一站還真不一定認得出自己的行李。':
   '我每次都提早到登機門。這裡看得到窗外，還能順便整理一下隨身行李。',[
  ...(status==='carrying'?[['交還行李吊牌',()=>{const result=recordJourney('return-tag');close();if(result.changed)report('委託完成 · 獲得 '+tagReward+' 旅費')}]]:[]),
  ['問 23 號門怎麼走',()=>open('東翼 · 候機旅客','就在這排座椅旁','找上方標 23 的門牌，靠近航班牌前的櫃台就能互動。報到和通關都完成才能模擬登機。',[['回上一句',openKhhTraveler],['繼續走',close]])],['先去逛逛',close]]);
}
function recordExpedition(event){
 const outcome=expeditionEvent(state.expedition,event);if(!outcome.changed)return outcome;
 state.expedition=outcome.value;state.coins+=outcome.coins;
 if(outcome.prize)state.wardrobeOwned=[...new Set([...(Array.isArray(state.wardrobeOwned)?state.wardrobeOwned:[]),outcome.prize])];
 save();hud();return outcome;
}
function focusPlay(){
 ui.view.tabIndex=-1;ui.view.focus({preventScroll:true});
}
function openBoarding(){
 if(!playExpeditionAtGate(khhDepartureProgress,state.journey,state.expedition)){
  const guide=state.expedition.stage==='ready';
  const explain=guide?departureNextText():expeditionInstruction(state.expedition);
  open('23 號門','還不能登機',explain,[['查看出境委託',()=>openKhhDepartureQuest(openBoarding)],['先離開',close]]);return;
 }
 open('23 號門 · 海風航空',flight.number+' '+flight.route,'掃描遊戲登機證，上機後找 12A',[
  ['登上 ER021',()=>{
   if(!playExpeditionAtGate(khhDepartureProgress,state.journey,state.expedition)){close();return;}
   recordJourney('board');recordExpedition('board');close();start(expeditionCabin);focusPlay();report('已登機 · 前往 12A 座位');
  }],['等一下',close]]);
}
function beginFlight(){
 if(mode!==expeditionCabin||flightCut||!['cabin-out','cabin-back'].includes(state.expedition.stage))return;
 const back=state.expedition.stage==='cabin-back';
 open('海風航空 · 12A',back?'準備返航':'準備飛往海風島',back?'窗外海岸慢慢退後。落地後，從高雄 2F 下機。':'坐好後就能看飛機越過雲層，前往海風島',[['入座並起飛',()=>{
  close();flightCut={back,elapsed:0,duration:shortFade.matches?.78:3.15};
  ui.passageVeil.dataset.active='flight';ui.passageVeil.style.opacity='1';ui.passageFloor.textContent=back?'ER022 · 海風島到高雄':'ER021 · 高雄到海風島';hud();
 }],['稍後再坐',close]]);
}
function openReturnFlight(){
 if(state.expedition.stage!=='won'){
  open('海風島 · 接駁員','返程還沒開始','先沿海灘找到潮汐守衛，拿到潮紋石再回來。守衛腳下亮起時，先後退避開。',[['回海灘',close]]);return;
 }
 open('海風島 · 接駁員','ER022 返回高雄','潮紋石已帶在身上。登機後請到 12A 就座，抵達高雄後由 2F 下機。',[['登上返程航班',()=>{if(!recordExpedition('boardReturn').changed)return;close();start(expeditionCabin);focusPlay();}],['再逛一下',close]]);
}
function redeemExpedition(){
 const first=state.expedition.runs===0;
 open('1F · 海風島委託','交付潮紋石',first?'完成首趟往返可換得 40 旅費和海風潮紋包。包包可以到背包穿戴。':'完成這趟往返可換得 40 旅費。',[['交付並領取',()=>{
  const grant=recordExpedition('redeem');close();focusPlay();if(grant.changed)report(grant.prize?'委託完成 · 40 旅費＋海風潮紋包':'委託完成 · 40 旅費');
 }],['稍後再來',close]]);
}
function purchaseAppearance(tag,store,p,back){
 if(buyWardrobe(state,store,p.id)==='purchased'){
  save();hud();openAppearanceItem(tag,store,p,back);
  report(p.slot?'已購買並裝備 '+p.title:'已購買 '+p.title+'，已放進背包');
 }else openAppearanceItem(tag,store,p,back);
}
function openAppearanceItem(tag,store,p,back,from){
 const owned=ownsWardrobe(state,p.id),worn=equippedWardrobe(state,p.slot)===p.id;
 const price=p.price+' 旅費';
 open(tag,p.title,'',
  owned?[
   ...(p.slot?[[worn?'取下':'裝備',()=>{setWardrobeEquipped(state,p.id,!worn);save();hud();openAppearanceItem(tag,store,p,back);report((worn?'已取下 ':'已裝備 ')+p.title);}]]:[]),
   ['返回遊戲',close]
  ]:[
   [state.coins>=p.price?'購買 · '+price:'旅費不足 · '+price,state.coins>=p.price?()=>purchaseAppearance(tag,store,p,back):null],
   ['返回遊戲',close]
  ]);
 const detail=renderShopItemDetail(document,p,state,{back,actions:ui.actions});
 ui.dialogBody.after(detail);
 ui.dialog.setAttribute('aria-labelledby','shopProductTitle');
 ui.dialog.setAttribute('aria-describedby','shopProductDescription');
 ui.dialog.classList.add('shop-appearance','shop-detail-view');
 ui.dialog.scrollTop=0;
 ui.dialog.querySelector('#shopProductTitle').focus({preventScroll:true});
 animateItemSelection(ui.dialog,detail,from);
}
function openTravelerChat(person){
 if(person.quest==='luggage-tag'){openKhhTraveler();return;}
 const tag='旅客 · '+person.role;
 const talk=()=>open(tag,person.name,person.hello,[
  [person.question,()=>open(tag,person.name,person.answer,[['再聊一下',talk],['先走了',close]])],
  ['問附近怎麼走',()=>open(tag,person.name,person.directions,[['再聊一下',talk],['謝啦',close]])],
  ['打聲招呼就好',close],
 ]);
 talk();
}
function openShop(point){
 const terminalShop=point.id==='shop';
 const shop=point.shop;
 if(!terminalShop&&!shop)return;
 const title=terminalShop?'二航精品櫃':shop.title,store=terminalShop?'terminal':shop.key;
 const stock=wardrobeStock(store),details=terminalShop?[]:(shop.items??[]);
 const browse=(restore=null)=>{
  const tag=airportOf(mode).label+' · 商店';
  open(tag,title,stock.length?'錢包 '+state.coins+' 旅費':'只展示，不販售',[['離開商店',close]]);
  ui.dialog.classList.add('shop-appearance','shop-catalog');
  const remember=(selector,key)=>({selector,key,scroll:ui.dialog.scrollTop});
  if(stock.length)ui.actions.before(renderShopCards(document,stock,state,(p,tile)=>{
   const last=remember('[data-shop-item]',p.id);
   const from=tile.querySelector('.item-thumbnail')?.getBoundingClientRect();
   openAppearanceItem(title,store,p,()=>browse(last),from);
  }));
  if(details.length){
   const exhibits=document.createElement('section');exhibits.className='shop-exhibits';
   const heading=document.createElement('h3');heading.textContent='店內展示 · 不販售';exhibits.append(heading);
   for(const [i,[name,detail]] of details.entries()){
    const btn=document.createElement('button');btn.type='button';btn.dataset.shopExhibit=String(i);btn.textContent=name;
    btn.onclick=()=>{
     const last=remember('[data-shop-exhibit]',String(i));
     open(title,name,detail,[['回商店',()=>browse(last)],['繼續逛',close]]);
     ui.dialog.classList.add('shop-appearance','shop-detail-view');ui.dialog.scrollTop=0;
     ui.actions.firstElementChild?.setAttribute('data-shop-back','');
     ui.dialogTitle.setAttribute('tabindex','-1');ui.dialogTitle.focus({preventScroll:true});
    };
    exhibits.append(btn);
   }
   ui.actions.before(exhibits);
  }
  if(restore){
   const tile=Array.from(ui.dialog.querySelectorAll(restore.selector)).find(n=>n.dataset.shopItem===restore.key||n.dataset.shopExhibit===restore.key);
   tile?.focus({preventScroll:true});
   ui.dialog.scrollTop=restore.scroll;
  }else{
   ui.dialog.scrollTop=0;ui.dialogTitle.setAttribute('tabindex','-1');ui.dialogTitle.focus({preventScroll:true});
  }
 };
 browse();
}
function makeTpeStaff(q){
 const model=makeCFigurine(T,'female-city');setCToonPlayer(model.root);
 model.root.position.set(q.x,0,q.z);
 model.root.rotation.y=.26;
 return model.root;
}
function openAirportTask(point,task){
 const originalZone=mode,action=task.action;
 open(task.tag,task.title,task.body,[
  ...(action?[[action.label,()=>{
   const update=airportSession.interaction(mode,point,state)?.action;
   if(mode!==originalZone||!update||action.key!==update.key)return;
   Object.assign(state,update.patch);save();hud();
   if(update.refresh){const refreshed=airportSession.interaction(mode,point,state);if(refreshed){openAirportTask(point,refreshed);return;}}
   close();
   if(update.destination){const destination=resolveTravel(update.destination,'task');if(destination.allowed)start(destination.destination);}
   focusPlay();if(update.notice)report(update.notice);
  }]]:[]),
  ['返回遊戲',close],
 ]);
}
function beginAtriumRide(){
 if(ride||passage||flightCut||ui.dialog.open)return false;
 const boarding=atriumBoardingLane(mode,playerPos);
 if(!boarding)return false;
 const {lane,to,entry}=boarding;
 ride={elapsed:0,lane,to,from:{...playerPos,y:entry.y},y:entry.y};
 clearInput();ui.act.disabled=true;ui.prompt.hidden=true;
 return true;
}
function interact(){
 if(flightCut)return;
 if(ui.dialog.open){close();return}
 if(!nearby||ride||passage||nearby.id==='passage')return;
 if(nearby.id===standAction&&sitting){
  const p=standFromSeat(sitting,region(mode),(x,z)=>moveBlocked(mode,x,z));
  if(!p){report('前方擋住了，暫時不能起身');return;}
  setCSeatPose(T,visibleFigurine,false);sitting=null;Object.assign(playerPos,p);nearby=null;clearInput();return;
 }
 if(nearby.id===seatAction&&nearby.seat&&!sitting&&!coach.active()&&!trainingOnIsland()){
  sitting={from:{...playerPos},seat:nearby.seat};playerPos.x=sitting.seat.x;playerPos.z=sitting.seat.z;
  player.rotation.y=sitting.seat.yaw;eyeLook=firstPersonFromFacing(sitting.seat.yaw);
  clearInput();nearby=null;state.hp=5;save();hud();return;
 }
 if(nearby.id==='fixture-tpe-gate'){
  open('候機區',nearby.gateLabel+' 登機門',nearby.terminal+' · 3F。這是遊戲候機區，登機航班請以你的委託為準。',[['返回',close]]);return;
 }
 if(nearby.id==='fixture-hq-directory'){openHeadquartersMap();return;}
 if(nearby.id==='fixture-public-info'){
  const point=nearby,zone=mode,stamp=tpeDiscoveryAt(zone,point),owned=readTpeDiscovery(state);
  if(!stamp){open('公共設施',point.h,point.info,[['返回',close]]);return;}
  const got=owned.includes(stamp.id),body=point.info+'\n探索章 '+owned.length+'／'+tpeDiscoveryCatalog.length+(got?' · 已收集':'');
  open('航廈探索',point.h,body,[...(!got?[['收下探索章',()=>{
   if(mode!==zone||Math.hypot(playerPos.x-point.x,playerPos.z-point.z)>1.2)return;
   const result=collectTpeDiscovery(state,zone,point);close();if(result.changed){save();hud();report('獲得 '+stamp.title+' · '+result.done+'／'+result.total+(result.coins?' · 完成探索 ＋'+result.coins+' 旅費':''));}
  }]]:[]),['查看探索委託',()=>openQuestLog({questId:'tpe-discovery'})],['返回',close]]);return;
 }
 if(nearby.id==='fixture-view'){
  player.rotation.y=Math.PI;eyeLook=firstPersonFromFacing(Math.PI);shopCamera.yaw=0;
  report(nearby.viewText);return;
 }
 if(nearby.id==='traveler-talk'){openTravelerChat(nearby.traveler);return;}
 if(nearby.id==='online-player-card'){openOnlinePlayerCard(nearby.peer);return;}
 const task=airportSession.interaction(mode,nearby,state);
 if(task){openAirportTask(nearby,task);return;}
 if(nearby.id==='hq-elevator'){openHeadquartersMap(true);return;}
 if(nearby.id==='hq-street-out'){go(headquartersStreetId);focusPlay();return;}
 if(nearby.id==='hq-street-in'){go(headquartersEntry);focusPlay();return;}
 if(nearby.id==='tpe-public-level'){go(nearby.target);return;}
 if(nearby.id==='khh-mirror-entry'){
  open('1F 迎客大廳 · 潮光鏡','鏡裡亮起一排燈籠','窗外明明是航廈，鏡中卻映出藍色潮岸。走進去與搭機無關，也能從原處回來。',[['走進潮光鏡',()=>{close();start(khhTidelightRealm);focusPlay();report('走進潮光秘境 · 入口就在身後');}],['留在大廳',close]]);return;
 }
 if(nearby.id==='khh-mirror-return'){leaveKhhTidelight();return;}
 if(nearby.id==='social-return-home'){confirmGuestReturn();return;}
 if(nearby.id==='island-butler'){openIslandButler();return;}
 if(nearby.id==='island-home-taxi'){openIslandTaxi();return;}
 if(nearby.id==='starter-task-guide'){openStarterQuest('accept');return;}
 if(nearby.id==='starter-departure'){if(!isIslandHome(state)&&starterQuestStage(state.starterPractice)==='ready')openStarterQuest('turnin');else openStarterStop();return;}
 if(nearby.id==='tpe-newcomer-guide'){openTaoyuanNewcomer();return;}
 if(nearby.id==='khh-newcomer-guide'){openNewcomerGuide();return;}
 if(nearby.id==='khh-help'){openKhhHelp();return;}
 if(nearby.id==='khh-checkin-desk'){openCheckin();return;}
 if(nearby.id==='khh-npc-traveler'){openKhhTraveler();return;}
 if(nearby.id==='expedition-seat'){beginFlight();return;}
 if(nearby.id==='expedition-return'){openReturnFlight();return;}
 if(nearby.id==='expedition-redeem'){redeemExpedition();return;}
 if(nearby.id==='khh-boarding'){openBoarding();return;}
 if(nearby.id==='khh-checkpoint-info'){
  open('出境通關大廳',nearby.h,departureNextText(),[['查看出境委託',()=>openKhhDepartureQuest()],['繼續走',close]]);return;
 }
 if(nearby.id==='escalator'){beginAtriumRide();return;}
 if(nearby.id==='shop'||nearby.shop){openShop(nearby);return;}
 if(customRoom(mode)&&nearby.id==='notice'){
  open(airportOf(mode).label,nearby.h,nearby.body??'',[['繼續逛',close]]);return;
 }
 if(nearby.id==='travel'){go(nearby.target);return;}
 if(mode==='khh-link'&&nearby.id==='khh-lookout'){
  art?.lookout?.(t);
  if(!state.khhStamp){state.khhStamp=true;save();hud();report('取得「高雄賞機」紀念章');}
  else report('看窗外，有架飛機正滑過');
  return;
 }
 if(nearby.id==='stamp'){
  if(!state.stamp){state.stamp=true;save();hud();report('取得「桃園出發」紀念章');}
  else report('這張「桃園出發」紀念章你已經有了');return;
 }
 if(nearby.id==='service'){open('航站前廣場','歡迎來到桃園機場','遊戲把旅客路線縮短：先進二航報到大廳，也可以到轉乘站搭車去一航。',[['看機場地圖',openMap],['繼續逛',close]]);return;}
 if(nearby.id==='train'||nearby.id===tpeTransferFixture){openTpeTerminalRide();return;}
 if(nearby.id==='tpe-hall-info'){open('第二航廈','航廈資訊','報到櫃台在挑高大廳。拿到登機證後，沿「出境安檢」指標往前走。',[['看航廈地圖',openMap],['返回',close]]);return;}
 if(nearby.id==='board'){open('第一航廈','出境資訊牌','請看 A／B 方向的指標。遊戲沒有趕飛機倒數，可以慢慢逛。',[['回到大廳',close]]);return;}
 if(nearby.id==='look'){open('5F 觀景台','停下來看飛機','從窗邊看出去，機翼在天光下掃過窗框。這裡是獨立的 5F 觀景意象，不是 4F 空中花園。',[['回去走走',close]]);return;}
 if(nearby.id==='future'){open('第三航廈','北廊廳以外，還沒開門','本版只做北廊廳 D11–D18。第三航廈主體與其他廊廳不在這張地圖。',[['留在北廊廳',close]]);return;}
 if(nearby.id==='portal'){
  const glimpse=()=>{
   showMirror(true);
   open('香氛島櫃 · 鏡前','鏡裡的霧動了','抬頭時，鏡子裡不是你背後的航廈，而是一條濕漉漉的林間小路。',[['走進鏡子',()=>go('forest')],...(!legacyArt?[['在櫃前看看',()=>{close();if(refined)showMirror(true,true);}]]:[]),['不進去',()=>{showMirror(false);close();}]]);
  };
  if(mirrorOpen){glimpse();return;}
  open('香氛島櫃 · 試香','雨後森林','拉開木抽屜，草本和潮濕木香混在一起。櫃檯留了一張試香紙。',[['拿起試香紙',glimpse],['繼續逛',close]]);return;
 }
 if(nearby.id==='return'){start('terminal',true);report('回到免稅航廈');return;}
 if(nearby.id==='walk'){start('gateWalk');report('走進候機走廊');return;}
 if(nearby.id==='shops'){start('terminal','walk');report('回到免稅商場');return;}
 if(nearby.id==='beauty'){open('美妝長廊','隨意看看','逛完沿主走道就能到候機區。',[['繼續逛',close]]);return;}
 if(nearby.id==='cinema'){open('候機走廊 · 主題角落','台灣影像角','進來坐一下，看看電影海報',[['回去逛',close]]);return;}
 if(nearby.id==='lounge'){state.hp=5;save();hud();report('坐了一會兒，體力已回滿');return}
}
function openTpeTerminalRide(){
 const from=mode,origin=tpeMrtOrigin(from),options=tpeBoardingOptions(from);
 if(!origin||!options.length)return;
 open('航廈轉乘',origin.station+' '+origin.name,'',[...options.map(({station,name,target})=>['搭往 '+station+' '+name,()=>beginTpeTerminalRide(from,target)]),['返回',close]]);
}
function beginTpeTerminalRide(from,to){
 if(mode!==from||ride||passage||flightCut)return;
 const decision=resolveTravel(to,'mrt');
 if(!decision.allowed||decision.destination!==to){close();report(decision.notice??'目前無法轉乘');return;}
 const trip=tpeTransferRide(from,to,shortFade.matches);
 if(!trip)return;
 close();clearInput();passage=trip;nearby=null;ui.act.disabled=true;ui.prompt.hidden=true;
 ui.passageVeil.dataset.active='mrt';ui.passageVeil.style.opacity='1';ui.passageFloor.textContent=trip.label;
}
const placeTitle=id=>id===starterIslandId?(guestIsland?.islandName??islandNameFor(state)):customRoom(id)?.title??(isB(id)?'一航 B 區候機廊':airportWorld[id]?.title||({terminal:'二航中央免稅中庭',gateWalk:'二航 C 區候機走廊',forest:'霧林秘境'}[id]||id));
function go(id){
 id=canonicalTpeZone(id);
 if(liveAirportRegistry.owner(id)?.airport.status!=='playable')return;
 const from=mode;
 if(liveAirportRegistry.owner(from)?.airport.id!==liveAirportRegistry.owner(id)?.airport.id)return;
 const decision=resolveTravel(id),to=decision.destination;
 close();
 if(from!==to)start(to);
 report(to===id?'抵達：'+placeTitle(to):decision.notice??departureNextText());
}
function leaveKhhTidelight(text='已穿過潮光鏡，回到 1F 迎客大廳'){
 close();state.hp=5;arrivalLandingLook=0;start('khh-arrival',false,arrivalMirrorReturn);focusPlay();report(text);
}
const mapJumpStatus=to=>airportMapJump({from:mode,to});
function jumpWithinMap(to){
 if(ride||passage||flightCut||starterTransitTimer||!ui.dialog.open||!ui.dialog.classList.contains('map-open')||ui.dialog.classList.contains('network-open'))return;
 const decision=mapJumpStatus(to);
 if(!decision.allowed)return;
 close();clearInput();state.mapResumeZone=decision.destination;start(decision.destination);focusPlay();report('抵達：'+placeTitle(decision.destination));
}
function openHeadquartersMap(fromLift=false){
 const floor=mode===headquartersStreetId?{title:headquartersStreetLabel}:headquartersFloors.find(f=>f.id===mode);
 if(!floor)return;
 open('臺北 · 內湖',fromLift?'總部電梯':'昇恆昌總部樓層','你在這裡：'+floor.title+(fromLift?'':'。點樓層可在總部內跳轉；跨據點用台灣機場地圖。'),
  [...(fromLift?[]:[['台灣機場地圖',openAirportNetwork]]),['返回遊戲',close]]);
 ui.dialog.classList.add('map-open');
 ui.actions.before(renderHeadquartersDirectory(document,{current:mode,fromLift,onTravel:fromLift?zone=>{go(zone);focusPlay();}:jumpWithinMap}));
 ui.dialog.scrollTop=0;
}
function openMap(){
 if(ride||passage||flightCut)return;
 if(isHeadquartersZone(mode)){openHeadquartersMap();return;}
 if(mode===starterIslandId){open(placeTitle(mode),'島上交通',guestIsland?'到島上的計程車，回訪島前的地點。':isIslandHome(state)?'可以開台灣機場地圖，或到島上搭計程車。':'先到有「！」的機場接駁站牌接任務，再走到有「？」的接駁車旁回報。',[...(!guestIsland&&isIslandHome(state)?[['台灣機場地圖',openAirportNetwork]]:[]),['返回',close]]);return;}
 if(mode===khhTidelightRealm){open('潮光秘境','鏡中的藍色潮岸','沿燈籠往來時的入口，可用潮光鏡返回大廳。',[['返回遊戲',close]]);return;}
 if(isExpeditionZone(mode)){
  open('機場地圖',placeTitle(mode),'',[['查看委託',()=>openQuestLog({questId:'sea-breeze-run',back:openMap})],['返回遊戲',close]]);
  return;
 }
 const airport=airportOf(mode);
 open('',airport.label+'航廈地圖','',[['返回遊戲',close]]);
 ui.dialog.classList.add('map-open');
 if(airport.id==='khh'){
  ui.actions.before(renderKhhFloorplan(document,{current:mode,position:playerPos,bounds:region(mode),onTravel:jumpWithinMap,travelStatus:mapJumpStatus,airsideReady:canEnterKhhAirside(state.gameplayMode,khhDepartureProgress),onZoomOut:openAirportNetwork}));
  ui.dialog.setAttribute('aria-labelledby','khhMapHeading');
  ui.dialog.setAttribute('aria-describedby','khhMapLocation');
 }else{
  ui.actions.before(renderTpeFloorplan(document,{current:mode,title:placeTitle,position:playerPos,bounds:region(mode),yaw:player.rotation.y,onZoomOut:openAirportNetwork,onTravel:jumpWithinMap,travelStatus:mapJumpStatus,overview:{forestKnown:state.visited||state.earned}}));
  ui.dialog.setAttribute('aria-labelledby','terminalMapHeading');
  ui.dialog.setAttribute('aria-describedby','terminalMapLocation');
 }
 ui.dialog.scrollTop=0;
 ui.dialog.querySelector('.wm-zoom-out')?.focus?.({preventScroll:true});
}
function openAirportNetwork(){
 if(ride||passage||flightCut||!ui.dialog.open)return;
 const from=mode,airport=airportOf(mode);
 const choices=districtMapOptions(state,from,{guest:!!guestIsland});
 const quickTravel=choices.length?{choices,homeName:islandNameFor(state),onDestination(d){
  if(mode!==from||!ui.dialog.open||!ui.dialog.classList.contains('network-open')||!choices.includes(d))return;
  if(!mapDistrictTrip(state,from,d.id,{guest:!!guestIsland}))return;
  firstPerson=false;close();clearInput();save();start(d.id);focusPlay();report('已抵達 '+(d.id===starterIslandId?islandNameFor(state):d.name));
 }}:null;
 open('世界地圖','台灣機場地圖','',[[from===starterIslandId?'回初始之島':airport.kind==='landmark'?'回總部樓層':'回'+airport.label.replace(/機場$/,'')+'航廈地圖',openMap],['返回遊戲',close]]);
 ui.dialog.classList.add('map-open','network-open');
 ui.actions.before(renderAirportNetwork(document,{current:airport.id,quickTravel,onSelect(selection){
  if(!ui.dialog.open||!ui.dialog.classList.contains('network-open'))return;
  if(selection.kind==='headquarters-map'&&isHeadquartersZone(mode))openHeadquartersMap();
  if(selection.kind==='terminal-map')openMap();
 }}));
 ui.dialog.scrollTop=0;
 ui.dialog.querySelector('.network-pin-'+airport.id)?.focus?.({preventScroll:true});
}
mini.button.addEventListener('click',openMap);
function openSettings(){
 open('選單','設定','',settingsMenuActions({gameplay:openGameplaySettings,controls:openControls,reset:confirmReset,back:()=>returnToLobby({save,navigate:()=>location.assign('./')})}));
 ui.dialog.classList.add('settings-menu');
 dialogBack=openHudMenu;
 ui.dialog.scrollTop=0;
}
function openControls(){
 open('設定','操作說明','',[['重看操作教學',openStarterReview],['回設定',openSettings]]);
 ui.dialog.classList.add('controls-help-open');
 ui.actions.before(renderControlsHelp(document));ui.dialog.scrollTop=0;
 dialogBack=openSettings;
}
function openStarterReview(){
 const touch=touchControl.matches;
 open('設定 · 操作教學','重看操作教學','可以隨時回來查，不會重置存檔。',[['回操作說明',openControls]]);
 dialogBack=openControls;
 const list=document.createElement('ol');list.className='starter-content starter-review';
 for(const {title,text} of starterReview(touch)){
  const step=document.createElement('li'),label=document.createElement('strong'),copy=document.createElement('p');
  label.textContent=title;copy.textContent=text;step.append(label,copy);list.append(step);
 }
 ui.actions.before(list);ui.dialog.scrollTop=0;
}
function openGameplaySettings(){
 const selected=readGameplayMode(state.gameplayMode);
 const choose=next=>{
  const setting=airportSession.changeMode(mode,state.gameplayMode,next,state,travelContext());
  if(!setting.changed)return;
  state.gameplayMode=setting.gameplayMode;save();
  if(setting.relocateTo&&!mapResumeDestination(mode,state.mapResumeZone)){
   khhDepartureProgress=savedDepartureProgress(state.journey);
   const destination=resolveTravel(setting.relocateTo,'mode').destination;
   close();start(destination);focusPlay();
   report('已切換正式模式 · '+(airportSession.hint(destination,state)??departureNextText()));return;
  }
  hud();openGameplaySettings();
 };
 open('設定 · 機場探索','玩法模式',
  '目前：'+gameplayModeLabel(selected)+'。Debug（預設）可先探索候機區，不會替你完成安檢、證照查驗或登機。正式模式的登機任務要依序報到、安檢和查驗。地圖傳送不受玩法模式限制，也不會推進任務。模式只存在此瀏覽器。',
  [['Debug 模式（預設）',selected==='debug'?null:()=>choose('debug')],['正式模式',selected==='formal'?null:()=>choose('formal')],['回設定',openSettings]]);
 dialogBack=openSettings;
 Array.from(ui.actions.querySelectorAll('button')).slice(0,2).forEach((b,i)=>b.setAttribute('aria-pressed',String(selected===(i?'formal':'debug'))));
}
function openQuestLog(options={}){
 const back=options.back??openHudMenu;
 open('角色選單','委託','',[['返回',back],['返回遊戲',close]]);
 dialogBack=back;
 ui.dialog.classList.add('quest-log-open');
 ui.actions.before(renderQuestLog(document,state,{airportId:airportOf(mode).id,questId:options.questId}));
 ui.dialog.scrollTop=0;
}
let starterTransitTimer=null,starterDepartureMotion=null;
const socialProfile=()=>({nickname:state.playerName,islandName:islandNameFor(state),greeting:state.islandGreeting??''});
const canVisitFriends=()=>canUseIslandHome(state)&&!guestIsland&&atTaxiStop(mode,playerPos);
function arriveGuestIsland(island){
 guestReturnZone=mode;guestIsland=island;
 close();start(starterIslandId);focusPlay();
 report(island.greeting||'抵達 '+island.islandName+' · '+island.nickname+' 的家');
}
function confirmGuestReturn(){
 if(!guestIsland||!atTaxiStop(mode,playerPos))return;
 const destination=guestReturnZone??starterIslandId, label=destination===starterIslandId?islandNameFor(state):placeTitle(destination);
 const home=destination===starterIslandId;
 open('計程車',home?'要回自己家嗎？':'要返回 '+label+' 嗎？','你的裝備和委託會留在原本的存檔。',[
  [home?'回自己家':'返回 '+label,()=>{
   if(!guestIsland||!atTaxiStop(mode,playerPos))return;
   guestIsland=null;guestReturnZone=null;close();start(destination);focusPlay();report('回到 '+placeTitle(destination));
  }],
  ['再逛一下',()=>{close();focusPlay();}],
 ]);
}
function openPublicIsland(){
 if(!requireSocialConnection(openTaxiIslandChoice))return;
 const from=mode;
 if(guestIsland||!canUseIslandHome(state)||!atTaxiStop(from,playerPos))return;
 open('計程車 · 公開訪島','要去誰的島？','輸入島主的 UID，不用先加好友。',[['回島嶼選擇',openTaxiIslandChoice],['取消',close]]);
 const form=document.createElement('form');form.className='starter-content';
 const label=document.createElement('label');label.htmlFor='publicIslandUid';label.textContent='島主 UID';
 const field=document.createElement('input');field.id='publicIslandUid';field.placeholder='12 碼 UID';field.maxLength=24;field.autocomplete='off';field.spellcheck=false;field.required=true;field.style.textTransform='uppercase';
 const error=document.createElement('p');error.setAttribute('role','status');
 const submit=document.createElement('button');submit.type='submit';submit.textContent='搭車前往';
 form.append(label,field,submit,error);ui.actions.before(form);
 field.focus();
 form.addEventListener('submit',async event=>{
  event.preventDefault();if(submit.disabled)return;
  const uid=normalizeFriendUid(field.value);
  if(!validFriendUid(uid)){error.textContent='請輸入 12 碼 UID';return;}
  submit.disabled=true;error.textContent='正在找島嶼…';
  const stillHere=()=>mode===from&&ui.dialog.open&&form.isConnected&&atTaxiStop(from,playerPos)&&!guestIsland;
  try{
   const self=await social.provision();
   if(!stillHere())return;
   if(self.uid===uid){error.textContent='這是你自己的 UID，請直接搭計程車回家';return;}
   const {island}=await social.publicIsland(uid);
   if(stillHere()&&island?.uid===uid)arriveGuestIsland(island);
  }catch(e){if(stillHere())error.textContent=e.code==='uid_not_found'?'找不到這座島，請確認 UID':friendError(e);}
  finally{submit.disabled=false;}
 });
}
function openFriends(back=openHudMenu){
 if(state.profilePhase==='new'||!requireSocialConnection(back))return;
 open('社交 · UID','好友與訪島','用 UID 互加好友。要拜訪朋友，請走到計程車旁。',[['返回',back]]);
 let panel=null,busy=false,viewProfile=null,groups={friends:[],incoming:[],outgoing:[]};
 const paint=(status,active=!!viewProfile)=>{
  const next=buildFriendsPanel(document,{profile:active?viewProfile:null,groups,canVisit:canVisitFriends(),actions,status});
  if(panel&&ui.dialog.contains(panel))panel.replaceWith(next);else ui.actions.before(next);
  panel=next;
 };
 const present=()=>ui.dialog.open&&ui.dialog.contains(panel);
 const run=async(job,{notice='',load=true}={})=>{
  if(busy||!present())return;
  busy=true;panel.setAttribute('aria-busy','true');
  for(const b of panel.querySelectorAll('button'))b.disabled=true;
  try{
   await job();
   if(load&&present()){groups=await social.friends();if(present())paint(notice);}
  }catch(e){if(present())paint(friendError(e));}
  finally{busy=false;}
 };
 const actions={
  refresh:()=>run(async()=>{viewProfile=await social.sync(socialProfile());}),
  invite:uid=>run(()=>social.requestFriend(uid),{notice:'邀請已送出，等對方接受'}),
  respond:(uid,yes)=>run(()=>social.respond(uid,yes),{notice:yes?'已加為好友':'已婉拒邀請'}),
  remove:(friend,pending)=>{
   open('好友與訪島',pending?'取消這份邀請？':'移除 '+friend.nickname+'？',
    pending?'對方將不再看到這份邀請。':'移除後，你們不能再互訪。',[
     [pending?'確認取消':'確認移除',async()=>{
      const marker=ui.actions.firstElementChild;marker.disabled=true;
      try{await social.remove(friend.uid);if(ui.dialog.contains(marker))openFriends(back);}
      catch(e){if(ui.dialog.contains(marker)){marker.disabled=false;ui.dialogBody.textContent=friendError(e);}}
     }],['返回',()=>openFriends(back)],
    ]);
  },
  visit:uid=>run(async()=>{
   if(!canVisitFriends())return;
   const {island}=await social.visit(uid);
   if(!island?.uid||!present()||!canVisitFriends())return;
   arriveGuestIsland(island);
  },{load:false}),
 };
 paint('正在載入 UID…',false);actions.refresh();
}
function openIslandButler(){
 if(mode!==starterIslandId||guestIsland||!hasIslandButler(state))return;
 open(placeTitle(mode)+' · 管家','阿澄',islandGreetingFor(state),[
  ['改島名',()=>editIslandText('name')],['改回家招呼',()=>editIslandText('greeting')],['好友與訪島',()=>openFriends(openIslandButler)],
  ['休息一下',()=>{state.hp=5;save();hud();open(placeTitle(mode)+' · 管家','慢慢休息','這裡不趕時間。你的體力已回滿。',[['繼續聊',openIslandButler],['返回遊戲',()=>{close();focusPlay();}]]);}],
  ['返回遊戲',()=>{close();focusPlay();}],
 ]);
}
function editIslandText(kind){
 if(mode!==starterIslandId||!hasIslandButler(state))return;
 const field=islandTextFields[kind];
 let input,error;
 const commit=()=>{
  if(!setIslandText(state,kind,input.value)){
   error.textContent=kind==='name'?'請輸入 1–12 個字的島名':'請輸入 40 個字以內的招呼';
   input.setAttribute('aria-invalid','true');input.focus();return;
  }
  save();
  if(social.current())social.sync(socialProfile()).catch(()=>report('已儲存在本機 · 開好友時可重試同步'));
  if(kind==='name'){
   refreshIslandSign();const islandRoom=selectedIslandRoom();mini.setZone(islandRoom.bounds,activePoints(mode),islandRoom.blocks,placeTitle(mode));moveMini();
  }
  hud();openIslandButler();report(kind==='name'?'已改島名':'已更新回家招呼');
 };
 open('阿澄 · 管家',kind==='name'?'這座島叫什麼？':'回家想聽到什麼？',
  kind==='name'?'最多 12 個字。':'最多 40 個字，留白就用原本的招呼。',[['儲存',commit],['返回',openIslandButler]]);
 const form=document.createElement('div');form.className='starter-content island-house-edit';
 const label=document.createElement('label');label.htmlFor='islandHouseValue';label.textContent=field.label;
 input=document.createElement('input');input.id='islandHouseValue';input.autocomplete='off';input.maxLength=field.max*2;
 input.value=state[field.key]??(kind==='name'?islandNameFor(state):'');input.placeholder=field.fallback;
 input.setAttribute('aria-describedby','islandHouseError');
 error=document.createElement('p');error.id='islandHouseError';error.setAttribute('role','alert');
 input.addEventListener('input',()=>{input.removeAttribute('aria-invalid');error.textContent='';});
 input.addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.isComposing&&event.keyCode!==229){event.preventDefault();commit();}});
 form.append(label,input,error);ui.actions.before(form);input.focus();
}
function openTaxiIslandChoice(){
 if(!canVisitFriends()||!requireSocialConnection(openIslandTaxi))return;
 open('計程車','要拜訪哪一座島？','可選好友，也可用 UID 找公開島嶼。',[['好友島嶼',()=>openFriends(openTaxiIslandChoice)],['輸入島主 UID',openPublicIsland],['回台灣地圖',openIslandTaxi]]);
}
function openIslandTaxi(){
 const from=mode;
 if(!atTaxiStop(from,playerPos))return;
 if(!canUseIslandHome(state)){
  open('計程車','還不能搭車','先完成初始之島的出發教學。',[['返回',close]]);
  return;
 }
 const trip=destination=>{
  if(mode!==from||!taxiTrip(state,from,destination.id,playerPos))return;
  firstPerson=false;close();clearInput();save();
  start(destination.id);focusPlay();
  report('已抵達 '+(destination.id===starterIslandId?islandNameFor(state):destination.name));
 };
 const current=airportOf(from).id;
 const choices=taxiChoices(from);
 const select=d=>{
  if(mode!==from||!atTaxiStop(from,playerPos)||!choices.includes(d))return;
  const name=d.id===starterIslandId?islandNameFor(state):d.name;
  open('計程車','前往 '+name+'？','',[['搭車前往',()=>trip(d)],['回台灣地圖',openIslandTaxi],['先不搭',close]]);
 };
 open('計程車','台灣地圖 · 選目的地','點地圖上的據點；島嶼在左上角。',[['先不搭',()=>{close();focusPlay();}]]);
 ui.dialog.classList.add('map-open','network-open');
 ui.actions.before(renderAirportNetwork(document,{current,taxi:{choices,homeName:islandNameFor(state),onDestination:select,onIslands:openTaxiIslandChoice}}));
 ui.dialog.scrollTop=0;
}
function beginStarterRide(target){
 open('初始之島 · 機場接駁','搭車前往'+target.name,state.playerName+'，接駁車已出發。',[['略過乘車動畫',arrive]]);
 ui.dialog.classList.add('starter-transit');
 const ride=renderStarterShuttle(document);
 ui.actions.before(ride.panel);
 animateStarterPage([ui.dialogTitle,ride.panel,ui.actions],3,4,{reduced:shortFade.matches});
 const phases=shortFade.matches?[]:[
  setTimeout(()=>{ride.step.textContent='沿海岸公路行駛';},620),
  setTimeout(()=>{ride.step.textContent='機場就在前方';},1660),
 ];
 const shuttle=mode===starterIslandId?stage.getObjectByName('Starter Island · EVERRICH Coach'):null;
 if(shuttle&&!shortFade.matches)starterDepartureMotion={shuttle,from:performance.now()};
 ui.dialog.scrollTop=0;
 starterTransitTimer=setTimeout(arrive,shortFade.matches?300:shuttleDurationMs);
 function arrive(){
  clearTimeout(starterTransitTimer);for(const t of phases)clearTimeout(t);starterTransitTimer=null;starterDepartureMotion=null;
  if(!settleStarterArrival(state))return;
  save();start(target.zone);
  const guide=(target.id==='tpe'?taoyuanNewcomerGuide:newcomerGuide).name;
  open('新手任務 · 已抵達','找新人指導員 '+guide,'引導員就在下車點旁，頭上有黃色驚嘆號。電腦用 WASD 或方向鍵移動，靠近後按 E；手機用左下搖桿，靠近後點互動。',[['知道了',()=>{close();focusPlay();}]]);
  ui.dialog.classList.add('onboarding-task');
  animateStarterPage([ui.dialogTitle,ui.dialogBody,ui.actions],4,5,{reduced:shortFade.matches});
 }
}
function openStarterQuest(id){
 const step=starterPracticeStatus(state.starterPractice).id;
 if(!trainingOnIsland()||step!==id||!starterQuestLesson(id))return;
 const accepting=id==='accept',point=accepting?starterTaskGuide:starterDeparturePoint;
 if(dist(point.x,point.z)>=point.radius)return;
 open(accepting?'機場接駁站牌':'接駁車 · 司機','搭上機場接駁車',
  accepting?'「！」表示有任務。接下後，去有「？」的接駁車旁找司機。':'「？」表示可以回報。回報後就能選要去的機場。',
  [[accepting?'接下任務':'回報任務',()=>{
   if(!recordStarterPractice(state,id))return;
   save();hud();
   if(accepting){close();focusPlay();report('已接任務 · 去有「？」的接駁車旁找司機');}
   else openStarterStop();
  }],['先離開',()=>{close();focusPlay();}]]);

}
function openStarterStop(){
 if(!trainingOnIsland()||!atStarterStop(playerPos)||starterQuestStage(state.starterPractice)!=='done')return;
 const buttons=starterAirports.map(airport=>['搭車前往'+airport.name,()=>{
  if(!trainingOnIsland())return;
  const target=departStarterProfile(state,airport.id,starterAirports,{atStop:atStarterStop(playerPos)});
  if(!target)return;
  save();hud();beginStarterRide(target);
 }]);
 open('初始之島 · 機場接駁','接駁車要去哪裡？','上車後，會在你選的機場下車。',[...buttons,['留在島上',()=>{close();focusPlay();}]]);
 animateStarterPage([ui.dialogTitle,ui.dialogBody,ui.actions],2,3,{reduced:shortFade.matches});
}
function openStarterWizard(){
 if(state.profilePhase!=='new')return;
 const draft={appearance:normalizeLook(state.appearance),name:''};
 let visibleStep=0;
 const styling=step=>{
  const previous=visibleStep;visibleStep=step;
  const reduced=shortFade.matches;
  const rail=renderStarterProgress(document,step,previous||1,{motion:!reduced});
  ui.dialogTitle.before(rail);
  animateStarterPage([ui.dialogTitle,ui.dialogBody,ui.dialog.querySelector('.starter-content'),ui.actions],previous,step,{reduced});
  ui.dialog.classList.add('starter-setup');
  ui.dialog.scrollTop=0;
  ui.dialogTitle.setAttribute('tabindex','-1');ui.dialogTitle.focus({preventScroll:true});
 };
 const writeName=()=>{
  let input,error;
  const next=()=>{
   const nickname=cleanPlayerName(input.value);
   if(!nickname){error.textContent='請輸入 1–12 個字的姓名或暱稱';input.setAttribute('aria-invalid','true');input.focus();return;}
   draft.name=nickname;
   if(!prepareStarterProfile(state,draft))return;
   save();close();playerRig.appearance(state.appearance,false);hud();focusPlay();syncAutomaticPresence();
  };
  open('初始之島 · 2 / 2','旅人叫什麼名字？','請用遊戲暱稱。遊玩時會自動連線，其他玩家可看到你的暱稱和角色。',[['開始練習',next],['返回選造型',chooseLook]]);
  const panel=document.createElement('div');panel.className='starter-content starter-name';
  const label=document.createElement('label');label.htmlFor='starterPlayerName';label.textContent='旅人姓名';
  input=document.createElement('input');input.id='starterPlayerName';input.type='text';input.value=draft.name;input.maxLength=24;input.autocomplete='off';
  input.setAttribute('aria-describedby','starterNameError');
  input.addEventListener('input',()=>{input.removeAttribute('aria-invalid');error.textContent='';});
  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&(e.keyCode!==229)){e.preventDefault();next();}});
  error=document.createElement('p');error.id='starterNameError';error.setAttribute('role','alert');
  panel.append(label,input,error);ui.actions.before(panel);styling(2);
 };
 const chooseLook=()=>{
  open('初始之島 · 1 / 2','選擇初始造型','從八款選一款，接著輸入旅人姓名。',[['下一步：輸入姓名',writeName]]);
  const panel=document.createElement('section');panel.className='onboarding-choice-panel starter-content';panel.setAttribute('aria-label','八款初始造型');
  const preview=createStarterLookPreview(document,draft.appearance,{reduced:()=>shortFade.matches});
  const choices=renderLookChoices(document,draft.appearance,id=>{draft.appearance=id;playerRig.appearance(id,false);preview.choose(id);},{fullBody:true});
  panel.append(preview.root,choices);
  ui.actions.before(panel);styling(1);ui.dialog.classList.add('onboarding-look');
 };
 chooseLook();
}
function clearPresenceRoster(){onlinePopover?.close();}
function onlineLocation(zone){
 if(zone==='public-island')return '島嶼';
 if(zone==='starter-island')return '初始之島';
 if(zone==='sea-expedition-cabin-out')return '飛機客艙 · 去程';
 if(zone==='sea-expedition-cabin-back')return '飛機客艙 · 回程';
 if(!liveAirportRegistry.owner(zone))return '遊戲場景';
 const label=placeTitle(zone),airport=airportOf(zone);
 return label.includes(airport.label)?label:airport.label+' · '+label;
}
if(liveBadge){
 onlinePopover=createPresencePopover(document,{anchor:liveBadge,getLocal:()=>onlineRoster,getWorldState:()=>worldPresence.state()});
 liveBadge.addEventListener('click',event=>{event.preventDefault();if(livePlayers.state().enabled&&!ride&&!passage&&!flightCut&&!ui.dialog.open)onlinePopover.show();});
}
function syncAutomaticPresence(){
 const enabled=authenticatedSocial&&shouldJoinPresence(state?.profilePhase,backend);
 livePlayers.setEnabled(enabled);
 if(liveBadge)liveBadge.hidden=!enabled;
 if(!enabled){worldPresence.setEnabled(false);onlinePopover?.close();}
 else if(liveBadge)liveBadge.textContent=presenceBadgeText(worldPresence.state());
}
document.addEventListener('visibilitychange',()=>{livePlayers.setBackground(document.hidden);worldPresence.setVisible(!document.hidden);});
livePlayers.setBackground(document.hidden);worldPresence.setVisible(!document.hidden);
window.addEventListener('pagehide',()=>{livePlayers.suspend();worldPresence.setVisible(false);});
window.addEventListener('pageshow',()=>{livePlayers.resume();worldPresence.setVisible(!document.hidden);if(state)void refreshSocialAuth();});
function openOnlinePlayerCard(peer){
 open('玩家名片',peer.name,'讀取中…',[['返回遊戲',close]]);
 const marker=ui.actions.firstElementChild;
 const active=()=>ui.dialog.open&&marker.isConnected;
 social.playerCard(peer.id).then(({card})=>{
  if(!active())return;
  ui.dialogTitle.textContent=card.name;
  ui.dialogBody.textContent='';
  ui.actions.before(makePlayerCard(document,card));
 }).catch(error=>{
  if(active())ui.dialogBody.textContent=error.code==='player_not_nearby'?'這名玩家已不在附近，靠近後再試一次':'暫時讀不到名片，請稍後再試';
 });
}
function openOwnPlayerCard(){
 if(!requireSocialConnection())return;
 open('選單','玩家名片','',[['回選單',openHudMenu]]);
 ui.dialog.classList.add('player-card-editor-open');
 const editor=renderPlayerCardEditor(document,{name:state.playerName,portrait:portraitSource(state.appearance),
  load:async()=>{await social.provision();return social.ownSignature();},save:signature=>social.saveSignature(signature),
  isActive:()=>ui.dialog.open});
 ui.actions.before(editor);ui.dialog.scrollTop=0;editor.load();
}
function openHudMenu(){
 if(ride||passage||flightCut||starterTransitTimer)return;
 if(mode===starterIslandId&&state.profilePhase==='new'){openStarterWizard();return;}
 open('暫停 · 角色狀態','選單',placeTitle(mode),mainMenuActions({quests:()=>openQuestLog(),friends:()=>openFriends(),map:openMap,settings:openSettings,close}));
 ui.dialog.classList.add('hud-menu');
 ui.actions.before(renderCharacterMenu(document,state,null,()=>{save();hud();},{createDollPreview:host=>createLiveDollPreview(T,host),createDollComparison:host=>createLiveDollPreview(T,host),onOpenBag:beginStarterBagVisit,onOpenPlayerCard:openOwnPlayerCard,onFinishBagTutorial:currentStarterLesson()==='bag'?finishStarterBagLesson:null}));
}
ui.menuButton.addEventListener('click',openHudMenu);

const keys=new Set(), touchControl=matchMedia('(pointer:coarse), (max-width:700px)');
const joystick={id:null,x:0,y:0};
const shopStick={id:null,x:0,y:0};
const shopLookKeys=new Set();
let shopCamera=baseShopView(''),shopForeground=null,lastShopCut=null,departureWalls=[];
function collectShopForeground(){
 stage.updateMatrixWorld(true);
 const pieces=[];
 function walk(o){
  if(o===crowdGroup||o.isInstancedMesh||o.userData.departureCut||o.userData.fixedWingWayfinding||o.userData.checkinOverhead||!o.visible)return;
  if(o.isMesh&&o.geometry){
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
   if(o.geometry.boundingBox){
    const b=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
    if(b.max.y>.29){
     const dx=b.max.x-b.min.x,dz=b.max.z-b.min.z;
     const structural=b.max.y>1.36&&(b.min.y>=1.38||(Math.min(dx,dz)<.55&&Math.max(dx,dz)>1.25));
     if(structural||isShopCameraZone(mode))pieces.push({o,b,structural,cut:false});
    }
   }
  }
  o.children.forEach(walk);
 }
 walk(stage);return pieces;
}
function updateShopForeground(viewing,eye,aim){
 if(viewing&&!shopForeground)shopForeground=collectShopForeground();
 if(!shopForeground?.length)return;
 const key=viewing?shopCamera.mode+':'+[eye.x,eye.y,eye.z,aim.x,aim.y,aim.z].map(n=>n.toFixed(2)).join(':'):'normal';
 if(lastShopCut===key)return;
 lastShopCut=key;
 for(const piece of shopForeground){
  const frontCut=shopCamera.mode==='front'&&behindShopCamera(piece.b,playerPos,shopCamera.yaw,piece.b.min.y>2.18?.28:1.72);
  const sightCut=piece.structural&&blocksOrbitSight(piece.b,aim,eye);
  const cut=viewing&&(frontCut||sightCut);
  if(piece.cut!==cut){piece.cut=cut;piece.o.visible=!cut;}
 }
}
function clearInput(){keys.clear();shopLookKeys.clear();resetStick();resetShopStick();}
function resetShopStick(e){
 if(e&&shopStick.id!==e.pointerId)return;
 const id=shopStick.id;shopStick.id=null;shopStick.x=shopStick.y=0;
 ui.shopViewKnob.style.transform='translate(0px,0px)';
 if(id!==null&&ui.shopViewStick.hasPointerCapture(id))ui.shopViewStick.releasePointerCapture(id);
}
const viewPerspective=document.createElement('button');
viewPerspective.type='button';viewPerspective.id='cameraPerspective';
viewPerspective.setAttribute('aria-keyshortcuts','P');
ui.shopViewControls.querySelector('.shop-view-buttons').prepend(viewPerspective);
function shopViewHud(){
 const wing=isShopCameraZone(mode),front=shopCamera.mode==='front';
 ui.shopViewControls.hidden=false;
 viewPerspective.textContent=firstPerson?'切到第三人稱':'切到第一人稱';
 viewPerspective.title=viewPerspective.textContent+(touchControl.matches?'':'（P）');
 if(touchControl.matches)viewPerspective.removeAttribute('aria-keyshortcuts');
 else viewPerspective.setAttribute('aria-keyshortcuts','P');
 ui.shopViewStick.title=touchControl.matches?'拖曳旋轉':'拖曳旋轉；鍵盤 J/L 左右，I/K 上下，R 回預設';
 ui.shopViewStick.setAttribute('aria-label',touchControl.matches?'拖右側搖桿轉鏡頭':'拖曳右搖桿轉鏡頭，鍵盤 J 和 L 左右轉，I 和 K 調俯仰');
 viewPerspective.setAttribute('aria-pressed',String(firstPerson));
 ui.shopViewFront.hidden=firstPerson||!wing;
 ui.shopViewSide.hidden=firstPerson||wing&&shopCamera.mode==='walk';
 ui.shopViewSide.textContent=front?'看另一側':'回預設視角';
 ui.shopViewSide.title=front?'轉向另一側店面':'回預設視角（R）';
 ui.shopViewSide.disabled=!wing&&shopCamera.mode==='walk';
 ui.shopViewFront.textContent=front?'回斜角':'正面逛店';
 ui.shopViewFront.setAttribute('aria-pressed',String(front));
 document.body.dataset.orbitCamera='on';
 document.body.dataset.cameraMode=firstPerson?'first-person':shopCamera.mode;
}
const coach=createStarterCoach(document,{dialog:ui.dialog,getTarget:id=>({
 move:ui.stick,perspective:viewPerspective,third:viewPerspective,camera:ui.shopViewStick,
 bag:ui.dialog.open?ui.dialog.querySelector('[data-character-nav="bag"]'):ui.menuButton,
})[id],onContinue:()=>{
 if(trainingOnIsland()){hud();if(!coach.active())focusPlay();}
}});
touchControl.addEventListener('change',()=>{if(state){shopViewHud();hud();}});
const canLook=()=>!flightCut&&isOrbitCameraAvailable({dialog:ui.dialog.open,passage,ride});
function togglePerspective(){
 if(!canLook())return;
 resetShopStick();shopLookKeys.clear();
 const lesson=currentStarterLesson();
 if(!firstPerson)eyeLook=lesson==='perspective'||lesson==='camera'?starterIntroLook(playerPos):firstPersonFromFacing(player.rotation.y);
 firstPerson=!firstPerson;starterLookPractice=null;
 applyStarterCameraCue(currentStarterLesson(),firstPerson,ui.shopViewStick,ui.shopViewKnob,viewPerspective);
 shopViewHud();
 if(currentStarterLesson()==='camera')hud();
 else {
  // Only the player's own switch back can trigger the third-person explanation.
  if(lesson==='third'&&!firstPerson)syncStarterCoach();
  practice(firstPerson?'perspective':'third');
 }
}
viewPerspective.addEventListener('click',togglePerspective);
function resetOrbit(){
 if(!canLook())return;
 resetShopStick();shopLookKeys.clear();
 if(firstPerson){eyeLook=currentStarterLesson()==='camera'?starterIntroLook(playerPos):firstPersonFromFacing(eyeHomeFacing);player.rotation.y=firstPersonFacing(eyeLook);}
 else shopCamera=baseShopView(mode,isNorth(mode));
 starterLookPractice=null;shopViewHud();
}
function toggleShopFront(){
 if(!canLook()||firstPerson)return;
 if(!isShopCameraZone(mode)||shopCamera.mode==='front'){resetOrbit();return;}
 resetShopStick();
 shopCamera=frontShopView(activePoints(mode),playerPos);
 shopViewHud();
}
function switchShopSide(){
 if(!canLook())return;
 if(shopCamera.mode!=='front'){resetOrbit();return;}
 resetShopStick();
 shopCamera=frontShopView(activePoints(mode),playerPos,-shopCamera.facing);
 shopViewHud();
}
function steerShop(e){
 const r=ui.shopViewStick.getBoundingClientRect(),radius=r.width*.32;
 if(radius<=0)return;
 const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
 const d=Math.hypot(x,y),k=d>radius?radius/d:1,dead=radius*.15;
 const amount=d>dead?Math.min(1,(d-dead)/(radius-dead))/d:0;
 ui.shopViewKnob.style.transform='translate('+x*k+'px,'+y*k+'px)';
 shopStick.x=x*amount;shopStick.y=y*amount;
}
ui.shopViewFront.addEventListener('click',toggleShopFront);
ui.shopViewSide.addEventListener('click',switchShopSide);
ui.shopViewStick.addEventListener('pointerdown',e=>{
 if(!canLook()||shopStick.id!==null||e.pointerId===joystick.id||(e.pointerType==='mouse'&&e.button!==0))return;
 e.preventDefault();shopStick.id=e.pointerId;ui.shopViewStick.setPointerCapture(e.pointerId);steerShop(e);
});
ui.shopViewStick.addEventListener('pointermove',e=>{if(e.pointerId===shopStick.id)steerShop(e)});
for(const k of ['pointerup','pointercancel','lostpointercapture'])ui.shopViewStick.addEventListener(k,resetShopStick);

const moveKeys={w:'up',arrowup:'up',s:'down',arrowdown:'down',a:'left',arrowleft:'left',d:'right',arrowright:'right'};
addEventListener('keydown',e=>{
 const k=e.key.toLowerCase(),m=moveKeys[k];
 if(ui.dialog.open){
  if(k==='escape'&&(ui.dialog.classList.contains('starter-setup')||ui.dialog.classList.contains('starter-transit'))){e.preventDefault();return;}
  if(k==='escape'&&ui.dialog.classList.contains('shop-detail-view')){const back=ui.dialog.querySelector('[data-shop-back]');if(back){e.preventDefault();back.click();return;}}
  if(k==='escape'&&ui.dialog.classList.contains('hud-menu')&&ui.dialog.querySelector('.character-panel')?.returnToOverview?.()){e.preventDefault();return;}
  if(k==='escape'&&ui.dialog.querySelector('.quest-log')?.returnToList?.()){e.preventDefault();return;}
  if(k==='escape'&&dialogBack){e.preventDefault();dialogBack();return;}
  if(k==='escape'||(k==='m'&&ui.dialog.classList.contains('map-open'))){e.preventDefault();close()}
  return;
 }
 if(gameChat.expanded())return;
 if(e.target.tagName==='BUTTON'&&[' ','enter'].includes(k))return;
 if(m){e.preventDefault();keys.add(m)}
 else if(k===' '){e.preventDefault();if(!e.repeat)attack()}
 else if(k==='q'&&!e.repeat){e.preventDefault();castMagic()}
 else if(k==='m'&&!e.repeat){e.preventDefault();openMap()}
 else if(k==='e'&&!e.repeat){e.preventDefault();interact()}
 else if(k==='p'&&!e.repeat&&canLook()){e.preventDefault();togglePerspective()}
 else if(k==='v'&&!e.repeat&&canLook()){e.preventDefault();toggleShopFront()}
 else if(k==='r'&&!e.repeat&&canLook()){e.preventDefault();resetOrbit()}
 else if(['j','l','i','k'].includes(k)&&canLook()){e.preventDefault();shopLookKeys.add(k)}
});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys.delete(moveKeys[k]);shopLookKeys.delete(k)});
addEventListener('blur',clearInput);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInput()});
ui.dialog.addEventListener('cancel',e=>{if(ui.dialog.classList.contains('starter-setup')||ui.dialog.classList.contains('starter-transit'))e.preventDefault();});
ui.dialog.addEventListener('close',()=>{if(ui.dialog.open)return;clearPresenceRoster();ui.dialog.querySelector('.character-panel')?.dispose?.();ui.dialog.classList.remove('map-open','network-open','hud-menu','shop-appearance','shop-catalog','shop-detail-view','onboarding-look','onboarding-task','starter-setup','starter-transit','quest-log-open','settings-menu','player-card-editor-open','controls-help-open');clearInput();endStarterBagVisit();});
function resetStick(e){
 if(e&&joystick.id!==e.pointerId)return;
 const id=joystick.id;joystick.id=null;joystick.x=joystick.y=0;
 ui.knob.style.transform='translate(0px,0px)';
 if(id!==null&&ui.stick.hasPointerCapture(id))ui.stick.releasePointerCapture(id);
}
function steer(e){
 const r=ui.stick.getBoundingClientRect(),radius=r.width*.32;
 const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
 const d=Math.hypot(x,y),k=d>radius?radius/d:1, dead=radius*.15;
 ui.knob.style.transform='translate('+x*k+'px,'+y*k+'px)';
 if(d<=dead){joystick.x=joystick.y=0;return}
 const strength=Math.min(1,(d-dead)/(radius-dead));
 joystick.x=x/d*strength;joystick.y=y/d*strength;
}
ui.stick.addEventListener('pointerdown',e=>{
 if(joystick.id!==null||e.pointerId===shopStick.id||ui.dialog.open||(e.pointerType==='mouse'&&e.button!==0))return;
 e.preventDefault();joystick.id=e.pointerId;ui.stick.setPointerCapture(e.pointerId);steer(e);
});
ui.stick.addEventListener('pointermove',e=>{if(e.pointerId===joystick.id)steer(e)});
for(const k of ['pointerup','pointercancel','lostpointercapture'])ui.stick.addEventListener(k,resetStick);
ui.act.onclick=interact;ui.hit.onclick=attack;ui.cast.onclick=castMagic;
function reset(){guestIsland=null;guestReturnZone=null;state=initial();syncAutomaticPresence();save();start(starterIslandId);report('已重新開始');openStarterWizard();}
function confirmReset(){open('設定','重新開始？','這會清除這台瀏覽器的角色、穿搭、旅費與遊戲進度，重新從初始之島開始。',[['確認重置',()=>{close();reset()}],['取消',openSettings]]);dialogBack=openSettings;}
const isLocalMirrorZone=zone=>zone==='forest'||zone===khhTidelightRealm;
const combatTarget=()=>mode===expeditionIsland?guard:isLocalMirrorZone(mode)?mob:null;
function aimAttack(range){
 const eyeYaw=eyeActive()?firstPersonFacing(eyeLook):null;
 return player.rotation.y=combatAimYaw(playerPos,combatTarget(),player.rotation.y,range,eyeYaw);
}
function attack(){
 const target=combatTarget();
 if(ui.dialog.open||flightCut||cd>0||moveAttack||!target?.hp)return;
 cd=.45;moveAttack={kind:'slash',time:0,impact:false,yaw:aimAttack(2.55)};
}
function castMagic(){
 const target=combatTarget();
 if(ui.dialog.open||flightCut||moveAttack||bolt||magicCooldown>0||!target?.hp)return;
 magicCooldown=1.13;moveAttack={kind:'cast',time:0,impact:false,yaw:aimAttack(8)};
}
function damageEnemy(remote=false){
 const target=combatTarget();if(!target?.hp)return;
 if(!remote){
  const range=slashReach(mode===expeditionIsland);
  if(dist(target.x,target.z)>range){report('再靠近一點');return;}
  if(!slashTouches(playerPos,target,moveAttack?.yaw??player.rotation.y,range))return;
 }
 if(mode===expeditionIsland){
  if(!strikeTideGuard(guard,playerPos,remote))return;
  if(!guard.hp){recordExpedition('defeat');report('擊敗潮汐守衛，拿到潮紋石！回木棧橋搭返程');}
  else hud();
 }else{
  target.hp--;target.flash=.25;
  const d=dist(target.x,target.z)||1;
  if(!remote){target.x+=(target.x-playerPos.x)/d*.35;target.z+=(target.z-playerPos.z)/d*.35;}
  if(!target.hp){prize={x:target.x,z:target.z};hud();report(mode===khhTidelightRealm?'珠潮靈散去，留下潮光貝':'霧靈散去，掉下霧光結晶');}
 }
 hitPulse=.27;impactArt.position.set(target.x,0,target.z);
}
const ring=new T.Mesh(new T.RingGeometry(slashArc.inner,slashArc.outer,36,2,slashArc.start,slashArc.span),new T.MeshBasicMaterial({color:0xffdfa2,side:T.DoubleSide,transparent:true,depthWrite:false}));
ring.rotation.order='YXZ';ring.rotation.x=-Math.PI/2;actors.add(ring);
const xs=new T.Vector2(),namePosition=new T.Vector3();
const debug=new URLSearchParams(location.search).has('debug');
// Interaction targeting and rendering share the same floor height, even while a dialog is open.
function cameraFloorY(){
 if(ride?.y!=null)return ride.y;
 if(passage?.publicRide&&!passage.swapped)return publicEscalatorPose(passage.edge,passage.elapsed).y;
 if(!sitting&&extensionHeight(mode,playerPos))return extensionHeight(mode,playerPos);
 if(isA(mode))return aHeight(playerPos.z);
 if(mode==='atriumDeck')return atriumUpper.y;
 if(!sitting&&isB(mode)&&onBelt(playerPos))return .092;
 if(fullArt&&mode==='dPier'&&dRideAt(playerPos))return .080;
 const room=customRoom(mode);
 return room?.walkHeight?.(playerPos)??beltAt(room?.belts,playerPos)?.surfaceY??0;
}
function tick(dt){
 let walkDistance=0;
 if(canLook()&&dt>0){
  const dx=Math.max(-1,Math.min(1,shopStick.x+Number(shopLookKeys.has('l'))-Number(shopLookKeys.has('j'))));
  const dy=Math.max(-1,Math.min(1,shopStick.y+Number(shopLookKeys.has('k'))-Number(shopLookKeys.has('i'))));
  if(dx||dy){
   const before=eyeActive()?eyeLook:shopCamera;
   if(eyeActive()){
    eyeLook=turnFirstPerson(eyeLook,dx,dy,dt);
    if(!moveAttack)player.rotation.y=firstPersonFacing(eyeLook);
   }
   else {
   const old=shopCamera.mode;
   shopCamera=dragShopView(shopCamera,dx,dy,dt);
   if(old!=='orbit')shopViewHud();
   }
   if(currentStarterLesson()==='camera'&&eyeActive()){
    starterLookPractice=advanceStarterLook(starterLookPractice,before,eyeLook,dt);
    if(starterLookPractice.ready)practice('camera');
   }
  }
 }
 t+=dt;cd=Math.max(0,cd-dt);safe=Math.max(0,safe-dt);
 const forecast=worldWeather.tick(document.hidden?0:dt);
 weatherView?.apply(forecast,dt,{mobile:touchControl.matches,reduced:shortFade.matches});updateWeatherBadge(forecast.condition);
 if(!ui.dialog.open){
  magicCooldown=Math.max(0,magicCooldown-dt);hitPulse=Math.max(0,hitPulse-dt);
  if(moveAttack){
   const m=moveAttack,timing=attackTiming[m.kind];m.time+=dt;player.rotation.y=m.yaw;
   if(!m.impact&&m.time>=timing.impact){
    m.impact=true;if(m.kind==='cast')bolt=newMagicBolt(playerPos,m.yaw);else damageEnemy();
   }
   if(m.time>=timing.duration)moveAttack=null;
  }
  if(bolt){
   const {bounds}=customRoom(mode)??{bounds:region(mode)};
   const sample=(x,z)=>x<bounds.minX||x>bounds.maxX||z<bounds.minZ||z>bounds.maxZ||moveBlocked(mode,x,z);
   const result=advanceMagicBolt(bolt,dt,combatTarget(),sample);
   bolt=result.bolt;if(result.hit)damageEnemy(true);
  }
 }
 if(flightCut){
  const f=flightCut;f.elapsed+=dt;
  if(f.elapsed>=f.duration){
   recordExpedition(f.back?'landKhh':'landIsland');
   // Land into the corridor's forward default, not the cabin's perspective.
   if(f.back){firstPerson=false;clearInput();}
   start(f.back?'khh-arrival-corridor':expeditionIsland);focusPlay();report(f.back?'已抵達高雄 · 從 2F 入境走廊下機':'登上海風島 · 沿海灘向前');
  }
 }else if(passage){
  const p=passage;p.elapsed+=dt;
  if(p.publicRide&&!p.swapped){
   const pose=publicEscalatorPose(p.edge,p.elapsed);playerPos.x=pose.x;playerPos.z=pose.z;
   player.rotation.y=p.edge.dir*(p.edge.axis==='x'?Math.PI/2:0)+(p.edge.axis==='z'&&p.edge.dir<0?Math.PI:0);
  }
  if(!p.swapped&&p.elapsed>=p.swap){p.swapped=true;
   if(p.edge.source==='khh-arrival-corridor'&&p.edge.to===khhBaggage)recordExpedition('descend');
   if(p.edge.source===khhBaggage&&p.edge.to==='khh-arrival')recordExpedition('exitClaim');
   start(p.edge.to,false,p.landing);if(p.edge.kind==='stairs'&&!shortFade.matches)arrivalLandingLook=arrivalStairCut.hold+arrivalStairCut.ease;report(p.arrival??('抵達 '+placeTitle(p.edge.to)));}
  const opacity=p.elapsed<=p.swap?p.elapsed/p.swap:1-(p.elapsed-p.swap)/(p.finish-p.swap);
  if(p.edge.kind==='mrt')ui.passageFloor.textContent=p.swapped?p.arrival:p.label;
  if(p.publicRide){
   ui.passageVeil.style.opacity=String(p.swapped?Math.max(0,(p.finish-p.elapsed)/(p.finish-p.swap)):Math.max(0,Math.min(1,(p.elapsed-(p.swap-.38))/.38)));
  }else if(p.edge.kind==='lift'||p.edge.kind==='mrt'){
   // Static floor indicator for reduced-motion users as well.
   ui.passageVeil.style.opacity=String(shortFade.matches||p.elapsed<p.finish-.19?1:Math.max(0,(p.finish-p.elapsed)/.19));
  }else ui.passageVeil.style.opacity=String(shortFade.matches?0:Math.max(0,Math.min(1,opacity)));
  if(p.elapsed>=p.finish){passage=null;clearPassageVeil();}
 }else if(ride){
  ride.elapsed+=dt;
  const {elapsed,lane,from,to}=ride,p=riderPose(elapsed,from,lane);
  playerPos.x=p.x;playerPos.z=p.z;ride.y=p.y;
  player.rotation.y=(lane.up?1:-1)*Math.PI/2;
  if(p.done){start(to,'ride');report(lane.up?'抵達 4F 中庭':'回到 3F 中庭');}
 }else if(!ui.dialog.open&&!sitting){
 const sx=Number(keys.has('right'))-Number(keys.has('left'))+joystick.x,sy=Number(keys.has('down'))-Number(keys.has('up'))+joystick.y;
 if(sx||sy){
  const stock=!eyeActive()&&shopCamera.mode==='walk';
  if(eyeActive()){const relative=cameraRelativeInput(sx,sy,eyeLook.yaw);xs.set(relative.x,relative.z);}
  else if(stock&&(t2NorthboundWalk(mode)||mode===expeditionCabin||mode==='khh-arrival-corridor'||mode===khhBaggage&&arrivalLandingLook>arrivalStairCut.ease)){
   // Stock northbound movement does not inherit the diagonal view yaw.
   const relative=cameraRelativeInput(sx,sy,0);xs.set(relative.x,relative.z);
  }
  else if(stock&&!isTpeWing(mode)&&mode!=='tpe-t1-departure-control')cameraInput(sx,sy,xs);
  else{
   const relative=cameraRelativeInput(sx,sy,shopCamera.yaw);
   xs.set(relative.x,relative.z);
  }
  const ox=playerPos.x,oz=playerPos.z,walkingZone=mode;
  if(uWings.includes(mode)){
   if(stock){const local=wingLocalVector(mode,xs.x,xs.y);xs.set(local.x,local.z);}
   const seam=passagesFor(mode).find(d=>d.axis==='x'&&Math.abs(d.edge-playerPos.x)<4.1);
   if(seam&&(stock?Math.abs(sx)<.29*Math.abs(sy):Math.abs(xs.y)<.29*Math.abs(xs.x))&&Math.abs(seam.edge-playerPos.x)<4.1&&Math.abs(playerPos.z-seam.center)<1.1){
    xs.y=T.MathUtils.clamp((seam.center-playerPos.z)*1.55,-.39,.39);
   }
  }else if(stock&&modernDoors(mode)&&!isTpeWing(mode)&&mode!=='tpe-t1-departure-control'){
   xs.y=laneVector(mode,oz,sx,sy,xs.y,olderB);
   if(isA(mode)&&oz>aStudy.stairZ-.85&&oz<aStairEnd+.65&&Math.abs(ox-aStudy.stairX)<.83&&Math.abs(sy)>.25&&Math.abs(sx)<Math.abs(sy)*.29)xs.x=T.MathUtils.clamp((aStudy.stairX-ox)*1.5,-.36,.36);
   xs.x=(customRoom(mode)?.alignDoor||t2NorthboundWalk(mode)||mode==='atrium')?approachDoorX(passagesFor(mode),playerPos,sx,sy,xs.x):checkinLaneX(mode,ox,oz,sx,sy,xs.x);
   if(mode===airsideU&&Math.abs(ox)>=18.2&&Math.abs(sy)>.24&&Math.abs(sx)<.29*Math.abs(sy)){
    xs.x=T.MathUtils.clamp((Math.sign(ox)*uBranchX-ox)*1.55,-.43,.43);
   }
  }
  if(stock&&isA(mode)&&oz>aStudy.stairZ-.85&&oz<aStairEnd+.65&&Math.abs(ox-aStudy.stairX)<.83&&Math.abs(xs.y)>.25&&Math.abs(xs.x)<Math.abs(xs.y)*.29)xs.x=T.MathUtils.clamp((aStudy.stairX-ox)*1.5,-.36,.36);
  xs.y=atriumBoardingSteer(mode,playerPos,xs.x,xs.y);
  walkDistance=moveInRoom(playerPos,xs,dt,region(mode),4.35,
   modernDoors(mode)?p=>limitAtPassageWalls(mode,p,olderB):null,
   (x,z)=>moveBlocked(mode,x,z));
  if(currentStarterLesson()==='move'){starterWalk+=walkDistance;if(starterWalk>=starterWalkGoal)practice('move');}
  if(!moveAttack)player.rotation.y=eyeActive()?firstPersonFacing(eyeLook):Math.atan2(xs.x,xs.y);
  if(crossesAtriumBoarding(mode,{x:ox,z:oz},playerPos)&&beginAtriumRide()){
   // Boarding owns movement until we reach the other floor.
  }else if(!modernDoors(mode)){
   const next=endOfWalk(mode,playerPos.x,playerPos.z);
   if(next){start(next,next==='terminal'?'walk':false);report('抵達 '+placeTitle(next));}
  }else{
   if(mode===departureHub){
    const step=advanceJourneyDeparture(state.journey,khhDepartureProgress,{x:ox,z:oz},playerPos);
    if(step.needsCheckin)report(progressText(state.journey));
    if(step.event){khhDepartureProgress=step.progress;recordJourney(step.event);hud();report(step.progress===2?'通關完成 · 前往東翼 23 號登機門':'安檢完成 · 接著辦證照查驗');}
   }
   const edge=passageCrossing(mode,{x:ox,z:oz},playerPos,olderB);
   if(edge)startPassage(edge);
  }
  if(walkDistance>0&&!passage&&!ride&&mode===walkingZone){
   const entered=shopDoorCrossing(mode,{x:ox,z:oz},playerPos,activePoints(mode));
   if(entered)openShop(entered);
  }
 }
 } // Walking ends here. Interaction and rendering also run during dialogs, rides and seating.
 const freeToMove=!ui.dialog.open&&!sitting&&!passage&&!ride&&!flightCut;
 const roomBelt=freeToMove?beltAt(customRoom(mode)?.belts,playerPos):null;
 if(freeToMove){
  if(isB(mode)&&onBelt(playerPos))playerPos.x=Math.min(belt.maxX,playerPos.x+belt.speed*dt);
  if(isNorth(mode))playerPos.x=moveNorthBelt(playerPos,dt);
  if(fullArt&&mode==='dPier')playerPos.x=advanceDBelt(playerPos,dt);
  if(roomBelt){const axis=roomBelt.vertical?'z':'x';playerPos[axis]=walkBelt(roomBelt,playerPos,dt);}
  playerPos.x=rideExtension(mode,playerPos,dt);
 }
 updateLongWing(longWingGroups,playerPos.x,eyeActive());
 if(!ui.dialog.open)crowdClock+=dt;
 crowd?.animate(crowdClock,playerPos.x);
 liveAvatars.step(dt,shortFade.matches);
 const p=activePoints(mode);
 const availableAction=point=>hudAction(point,{mirrorOpen})??(point&&point.interactive!==false&&point.id!=='passage'&&airportSession.interaction(mode,point,state)?'互動':null);
 const focusVisible=interactionFeedbackVisible({dialog:ui.dialog.open,flightCut,ride,passage,coach:coach.active()});
 if(!focusVisible)nearby=null;
 else if(sitting)nearby={id:standAction,h:'起身'};
 else{
  const blockedHere=(x,z)=>moveBlocked(mode,x,z);
  const escalator=atriumBoardingLane(mode,playerPos)?p.find(q=>q.id==='escalator'):null;
  const mrt=nearbyTpeBoarding(p,playerPos,blockedHere);
  const usable=p.filter(q=>q.id!=='escalator'&&!isTpeBoardingPoint(q)&&availableAction(q));
  const markedQuest=nearbyQuestFixture(usable,visibleQuests,playerPos,blockedHere);
  const fixture=nearbyFixture(usable,playerPos,blockedHere);
  const traveler=crowd?.travelerNear(playerPos,{radius:travelerTalkReach,canTalk:visitor=>travelerCanTalk(playerPos,visitor,blockedHere)});
  const seat=trainingOnIsland()?null:nearestSeat(seatFixtures,playerPos,cameraFloorY(),blockedHere);
  const selected=fixture&&fixture.id!=='lounge'?fixture:seat??fixture;
  const local=interactionTarget(selected,traveler,playerPos);
  const yaw=eyeActive()?firstPersonFacing(eyeLook):player.rotation.y;
  const peer=liveAvatars.nearby(playerPos,blockedHere,cameraFloorY(),yaw);
  nearby=escalator??mrt??markedQuest??preferOnlinePlayer(local,peer,playerPos,yaw)??p.find(q=>q.id==='passage'&&dist(q.x,q.z)<1.60);
 }
 const action=availableAction(nearby);
 ui.act.disabled=!action;
 const boardingMrt=isTpeBoardingPoint(nearby);
 ui.act.dataset.kind=boardingMrt?'mrt':'';
 const actionLabel=interactionButtonText(nearby,action);
 if(ui.actLabel.textContent!==actionLabel)ui.actLabel.textContent=actionLabel;
 const actionDescription=action&&action!==actionLabel?actionLabel+'：'+action:actionLabel;
 if(ui.act.getAttribute('aria-label')!==actionDescription)ui.act.setAttribute('aria-label',actionDescription);
 const targetAlive=Boolean(combatTarget()?.hp);
 ui.hit.disabled=!targetAlive;ui.hit.classList.toggle('cooling',cd>0);
 ui.cast.hidden=!targetAlive;ui.cast.disabled=!targetAlive||magicCooldown>0||!!moveAttack||!!bolt;ui.cast.classList.toggle('cooling',magicCooldown>0);
  const ridingB=isB(mode)&&onBelt(playerPos),northRide=isNorth(mode)?northBeltAt(playerPos):null, dRide=fullArt&&mode==='dPier'&&dRideAt(playerPos);
 ui.prompt.hidden=!focusVisible||(!nearby&&!ridingB&&!northRide&&!dRide&&!roomBelt);
 ui.prompt.dataset.kind=boardingMrt?'mrt':nearby?.id==='escalator'?'escalator':nearby?.peer?'player-interaction':action?'interaction':'navigation';
 if(nearby)ui.prompt.textContent=boardingMrt?(touchControl.matches?'':'E · ')+nearby.h:nearby.id==='escalator'?(touchControl.matches?'走上踏板或點按搭乘':'走上踏板或按 E 搭乘')+' · '+nearby.h:nearby.id==='passage'?((nearby.escalator?(nearby.pair?.startsWith('t2-public')?'搭手扶梯':'搭登機手扶梯'):nearby.kind==='lift'?'走進電梯':nearby.kind==='stairs'?'沿樓梯下樓':nearby.arch?'穿過拱門':'穿過大門')+' · '+nearby.h):(touchControl.matches?'':'E · ')+actionLabel;
 else if(ridingB)ui.prompt.textContent='電動步道 · 往 B 區';
 else if(dRide)ui.prompt.textContent='電動步道 · 往北廊方向';
 else if(roomBelt)ui.prompt.textContent=roomBelt.label??'電動步道';
 else if(northRide)ui.prompt.textContent='電動步道 · '+(northRide.dir>0?'往 D18':'往二航 D 區');

 if(freeToMove&&mode===expeditionIsland&&guard?.hp>0){
  const hit=tickTideGuard(guard,playerPos,dt,(x,z)=>moveBlocked(mode,x,z));
  if(hit.cue==='windup')report('潮光亮起，先退出圈外');
  if(hit.damage&&!safe){
   state.hp--;safe=.5;
   if(state.hp<=0){state.hp=5;start(expeditionIsland);focusPlay();report('退回棧橋休息，物品沒丟；可以再挑戰');}
   else{hud();report('被潮浪擊中 · 等守衛停下再反擊');}
  }
 }
 if(freeToMove&&isLocalMirrorZone(mode)&&mob.hp>0){
  const d=dist(mob.x,mob.z);mob.flash=Math.max(0,mob.flash-dt);
  if(d<5.4&&d>.85&&!mob.flash){mob.x+=(playerPos.x-mob.x)/d*1.46*dt;mob.z+=(playerPos.z-mob.z)/d*1.46*dt}
  if(d<.92&&!safe){state.hp--;safe=1.15;hud();
   if(state.hp<=0){
    if(mode===khhTidelightRealm)leaveKhhTidelight('已退回潮光鏡旁休息，旅費和收藏沒丟');
    else{state.hp=5;start('terminal',true);report('退回航廈休息，旅費和收藏沒丟')}
   }else report(mode===khhTidelightRealm?'珠潮靈靠近了，後退再出手':'小心霧靈！後退再出手')}
 }
 if(freeToMove&&mode===khhTidelightRealm&&prize&&dist(prize.x,prize.z)<.99){
  prize=null;const reward=grantKhhTidelight(state.khhMirrorReward);
  if(reward.changed){state.khhMirrorReward=true;state.coins+=reward.coins;save();hud();report('獲得'+khhTidelightRewardName+'與 '+reward.coins+' 旅費！');}
 }
 if(freeToMove&&mode==='forest'&&prize&&dist(prize.x,prize.z)<.99){prize=null;state.earned=true;state.crystals++;state.coins+=20;save();hud();report('獲得霧光結晶與 20 旅費')}
 if(mirrorOpen&&dist(retailOffset+4.7,-2.65)>3.05)showMirror(false);
 if(!shortFade.matches)for(const animate of boardingStepMotion)animate(t);
 art?.animate?.(t,dt,playerPos.x);finish?.animate(t);
 if(isNorth(mode))updateNorthMap();
 moveMini();
 const playerY=cameraFloorY();
 const renderY=avatarRenderY(playerY,sitting);
 if(sitting)player.rotation.y=sitting.seat.yaw;
 player.position.set(playerPos.x,renderY,playerPos.z);
 presenceWalking=walkDistance>.006&&!passage;
 updateWalkCycle(playerWalk,passage?0:walkDistance,dt,shortFade.matches,visibleFigurine?C_WALK_STRIDE:undefined);playerRig.pose(playerWalk);
 visibleFigurine?.dress(equippedOutfit(state));
 if(sitting)setCSeatPose(T,visibleFigurine,true);
 const pose=combatPose(moveAttack?.kind,moveAttack?.time);
 const bone=visibleFigurine?.arms[1]??classicRig.limbs[1]?.arm;
 const off=visibleFigurine?.arms[0]??classicRig.limbs[0]?.arm;
 const torso=visibleFigurine?.upper??classicRig.upper;
 if(bone){bone.rotation.y=pose.armY;bone.rotation.x+=pose.armX;if(visibleFigurine)bone.rotation.z+=pose.armZ;else bone.rotation.z=.10+pose.armZ;}
 if(off)off.rotation.x+=pose.armX*.19;
 torso.rotation.y=pose.turn;torso.rotation.x=pose.lean;
 if(moveAttack?.kind==='slash'&&bone)spectralSword(bone);
 for(const [arm,blade] of swordRigs)blade.visible=moveAttack?.kind==='slash'&&arm===bone;
 boltArt.visible=!!bolt;if(bolt){boltArt.position.set(bolt.x,0,bolt.z);boltArt.rotation.y=Math.atan2(bolt.vx,bolt.vz);}
 impactArt.visible=hitPulse>0;if(hitPulse>0){const expand=1-hitPulse/.27;impactArt.scale.setScalar(.63+expand*1.07);impactArt.rotation.z=expand*.48;}
 tideGuard.visible=mode===expeditionIsland&&Boolean(guard?.hp);
 tideMarker.visible=tideEdge.visible=tideGuard.visible&&guard.phase==='windup';
 if(tideGuard.visible){
  tideGuard.position.set(guard.x,0,guard.z);tideGuard.rotation.y=Math.atan2(playerPos.x-guard.x,playerPos.z-guard.z);
  const coil=guard.phase==='windup'?1-Math.max(0,guard.timer)/.86:0;
  const recoil=guard.flash/.20;
  const release=guard.phase==='recover'?Math.max(0,guard.timer-.63)/.29:0;
  tideShell.position.y=coil*.16+release*.22+Math.sin(t*4)*.036;
  tideShell.rotation.x=-coil*.24+release*.30;tideShell.rotation.z=recoil*.27;
  tideShell.scale.set(1+coil*.09,1-coil*.25+release*.19,1+recoil*.15);
  tideMarker.position.set(guard.x,.036,guard.z);tideEdge.position.set(guard.x,.041,guard.z);
 }
 mirrorEnemy.visible=mode===khhTidelightRealm&&mob.hp>0;
 if(mirrorEnemy.visible){mirrorEnemy.position.set(mob.x,0,mob.z);mirrorEnemy.rotation.y=Math.atan2(playerPos.x-mob.x,playerPos.z-mob.z);mirrorEnemyBob.position.y=Math.abs(Math.sin(t*5))*.12;mirrorEnemyBob.scale.setScalar(mob.flash?1.13:1);}
 enemy.visible=mode==='forest'&&mob.hp>0;
 if(enemy.visible){enemy.position.set(mob.x,0,mob.z);slime.position.y=Math.abs(Math.sin(t*6))*.18;slime.scale.setScalar(mob.flash?1.13:1)}
 shellDrop.visible=mode===khhTidelightRealm&&!!prize;
 if(shellDrop.visible){shellDrop.position.set(prize.x,Math.sin(t*4)*.09,prize.z);shellDrop.rotation.y=t*.92;}
 drop.visible=mode==='forest'&&!!prize;if(drop.visible){drop.position.set(prize.x,0,prize.z);crystal.rotation.y=t;crystal.position.y=.55+Math.sin(t*4)*.14}
 ring.visible=pose.sweep>.005;
 if(ring.visible){
  const sweep=slashVisual(moveAttack.yaw,moveAttack.time,slashReach(mode===expeditionIsland));
  ring.position.set(playerPos.x,.77,playerPos.z);ring.rotation.y=sweep.yaw;ring.scale.setScalar(sweep.scale);ring.material.opacity=pose.sweep*.79;
 }
 // The close, straight cabin camera must not spill into the 2F walking view.
 arrivalLandingLook=Math.max(0,arrivalLandingLook-dt);
 const {eye,target:cameraTarget,offset,zoom:desiredZoom,viewing}=thirdPersonFrame({
  mode,position:playerPos,renderY,shopCamera,aspect:camera.right/camera.top,touch:touchControl.matches,landingLook:arrivalLandingLook,
  north:isNorth(mode),a:isA(mode),b:isB(mode),atriumMode:isAtrium(mode),legacyArt
 });
 if(camera.zoom!==desiredZoom){camera.zoom=desiredZoom;camera.updateProjectionMatrix();}
 const target=new T.Vector3(cameraTarget.x,cameraTarget.y,cameraTarget.z);
 camera.position.set(eye.x,eye.y,eye.z);
 camera.lookAt(target);
 camera.updateMatrixWorld();
 const eyes=eyeActive();
 player.visible=!eyes;
 if(eyes){
  const {eye,target:look}=firstPersonPose(player.position,eyeLook);
  eyeCamera.position.set(eye.x,eye.y,eye.z);
  eyeCamera.lookAt(look.x,look.y,look.z);eyeCamera.updateMatrixWorld();
 }
 if(starterDepartureMotion){const {shuttle,from}=starterDepartureMotion,t=Math.min(1,Math.max(0,(performance.now()-from)/shuttleDurationMs));shuttle.position.x=starterShuttleBay.x+9*t*t;}
 gameChat.setContext(focusVisible&&livePlayers.state().enabled&&!passage&&!ride&&!starterTransitTimer,chatRoom(social.current()));
 const questTraveler=crowd?.questTraveler('luggage-tag');
 const nameTarget=focusVisible&&!nearby?.peer?npcNameAnchor(nearby,{crowd,position:playerPos,questTraveler,
  blocked:(x,z)=>moveBlocked(mode,x,z),guestButler:mode===starterIslandId&&guestIsland?islandButler:null}):null;
 for(const [i,sprite] of questSprites.entries()){
  const mark=visibleQuests[i];
  sprite.visible=!!mark&&!ui.dialog.open&&!flightCut;
  if(mark){sprite.material.map=questTextures[mark.kind];sprite.position.set(mark.x,(isA(mode)?aHeight(mark.z):0)+(nameTarget&&Math.hypot(mark.x-nameTarget.x,mark.z-nameTarget.z)<.85?2.16:1.72)+(shortFade.matches?0:.05*Math.sin(crowdClock*3)),mark.z);}
 }
 const visibleCamera=renderCamera();
 const focusedNpc=focusVisible&&!boardingMrt?interactionRingAnchor(nearby,questTraveler,playerY):null;
 npcFocusRing.update(focusedNpc,t,shortFade.matches);
 mrtFocusRing.update(focusVisible?tpeBoardingAnchor(nearby):null,t,shortFade.matches);
 if(nameTarget){
  namePosition.set(nameTarget.x,nameTarget.y,nameTarget.z).project(visibleCamera);
  const visible=Math.abs(namePosition.x)<.94&&namePosition.y<.92&&namePosition.y>-.91&&Math.abs(namePosition.z)<=1;
  ui.travelerLabel.hidden=!visible;
  if(visible){
   if(ui.travelerLabel.textContent!==nameTarget.name)ui.travelerLabel.textContent=nameTarget.name;
   ui.travelerLabel.style.left=((namePosition.x+1)*50)+'%';
   ui.travelerLabel.style.top=((1-namePosition.y)*50)+'%';
  }
 }else ui.travelerLabel.hidden=true;

 for(const wall of departureWalls)wall.visible=!departureWallOnCameraSide(wall.userData.departureCut,visibleCamera.position);
 updateShopForeground(viewing&&!eyes,visibleCamera.position,target);
 if(debug){document.body.dataset.pos=JSON.stringify(playerPos);document.body.dataset.cameraYaw=(eyes?eyeLook.yaw:Math.atan2(offset.x,offset.z)).toFixed(3);document.body.dataset.cameraHeight=visibleCamera.position.y.toFixed(3);document.body.dataset.cameraZoom=visibleCamera.zoom.toFixed(3);document.body.dataset.enemy=mode==='forest'?JSON.stringify(mob):'';document.body.dataset.drop=JSON.stringify(prize);}
 for(const group of publicLiftCutaways)group.visible=eyes;
 art?.view?.(player.position,visibleCamera.position,dt,shortFade.matches,visibleCamera);
}
async function boot(){
 void worldWeather.sync();
 let saved=null;
 try{saved=JSON.parse(localStorage.getItem('everrich-webgpu-demo-v1')||'null');}catch{}
 state={...initial(),...saved,...readStarterProfile(saved),hp:5,onboardingStage:loadOnboardingStage(saved)};
 state.tpeDiscovery=readTpeDiscovery(state);state.appearance=normalizeLook(state.appearance);state.gameplayMode=readGameplayMode(state.gameplayMode);Object.assign(state,airportSession.normalize(state));
 khhDepartureProgress=savedDepartureProgress(state.journey);
 const flags=new URLSearchParams(location.search);
 const dev=import.meta.env?.DEV===true;
 const requested=debugRequestedZone(dev,flags);
 const validZone=id=>id!==starterIslandId&&liveAirportRegistry.owner(id)?.airport.status==='playable';
 const requestedAirport=dev?liveAirportRegistry.airport(flags.get('airport')):null;
 const homeResume=isIslandHome(state);
 const bootstrapIsland=homeResume||startOnIsland(state,dev?flags:new URLSearchParams());
 const savedDestination=starterAirports.find(x=>x.id===state.startAirport);
 const fallback=savedDestination?.zone??defaultAirportEntry();
 const resume=validZone(requested)?requested:requestedAirport?.status==='playable'?requestedAirport.entryZone:
  validZone(state.lastGameZone)?state.lastGameZone:
  isHeadquartersZone(state.hqFloor)?state.hqFloor:airportSession.resume(state,{fallback});
 const issued=issueStarterKit(state);
 const restoredMapZone=!validZone(requested)&&requestedAirport?.status!=='playable'?mapResumeDestination(resume,state.mapResumeZone):null;
 start(resolveBootDestination({bootstrapIsland,restoredMapZone,route:()=>airportSession.route({to:resume,state,context:travelContext(),via:'url'})}));
 if(bootstrapIsland&&state.profilePhase==='new')openStarterWizard();
 else if(settleStarterArrival(state)||issued)save();
 void refreshSocialAuth();
 const r=new T.WebGPURenderer({antialias:!touchControl.matches,alpha:false,forceWebGL:flags.get('renderer')==='webgl'});
 r.onDeviceLost=(info)=>{
  console.warn('Graphics device unavailable',info.message);
  r.setAnimationLoop(null);livePlayers.suspend();
  if(r.backend.isWebGPUBackend&&!flags.has('renderer')){
   const next=new URL(location.href);next.searchParams.set('renderer','webgl');location.replace(next);
  }else{backend='unavailable';syncAutomaticPresence();coach.stop();ui.loading.hidden=false;ui.loading.textContent='繪圖裝置已中斷，請重新整理頁面';}
 };
 await r.init();
 const quality=createRenderQuality({deviceRatio:devicePixelRatio||1,mobile:touchControl.matches});
 const perfEnabled=flags.get('perf')==='1';
 const perfHud=perfEnabled?document.createElement('output'):null;
 if(perfHud){
  perfHud.id='airportPerf';perfHud.setAttribute('aria-hidden','true');
  Object.assign(perfHud.style,{position:'fixed',top:'max(4px,env(safe-area-inset-top))',left:'50%',transform:'translateX(-50%)',zIndex:'2000',background:'#071e2add',color:'#e8f9ff',font:'10px/1.4 monospace',padding:'3px 7px',borderRadius:'5px',pointerEvents:'none',whiteSpace:'nowrap'});
  perfHud.textContent='3D 效能取樣中…';document.body.append(perfHud);
 }
 const fit=fitCamera=()=>{const w=ui.view.clientWidth,h=ui.view.clientHeight,aspect=w/h,half=thirdPersonHalfHeight(aspect,{north:isNorth(mode),mode});camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();eyeCamera.aspect=aspect;eyeCamera.fov=mode===starterIslandId?starterEyeFov(aspect):68;eyeCamera.updateProjectionMatrix();r.setPixelRatio(quality.configure(devicePixelRatio||1,touchControl.matches));r.setSize(w,h);quality.resetSample();};
 ui.view.append(r.domElement);fit();addEventListener('resize',fit);
 backend=r.backend.isWebGPUBackend?'WebGPU':'WebGL 2';ui.renderer.textContent=backend;document.body.dataset.renderer=backend;syncStarterCoach();
 let prev=performance.now();
 document.addEventListener('visibilitychange',()=>{quality.resetSample();prev=performance.now();});
 r.setAnimationLoop(now=>{
  const elapsed=now-prev;prev=now;
  tick(Math.min(.05,Math.max(0,elapsed/1000)));
  r.render(scene,renderCamera());
  if(document.hidden||!ui.loading.hidden||ride||passage){quality.resetSample();return;}
  const stats=quality.sample(elapsed);
  if(stats?.changed)r.setPixelRatio(stats.ratio);
  if(perfEnabled&&stats){
   const draws=r.info?.render?.drawCalls;
   Object.assign(document.body.dataset,{perfFps:stats.fps.toFixed(1),perfMs:stats.meanMs.toFixed(1),perfRatio:stats.ratio.toFixed(2),perfDraws:Number.isFinite(draws)?String(draws):'n/a'});
   perfHud.textContent=`${stats.fps.toFixed(1)} FPS · ${stats.meanMs.toFixed(1)} ms · DPR ${stats.ratio.toFixed(2)} · Draw ${Number.isFinite(draws)?draws:'—'}`;
  }
 });
 tick(0);r.render(scene,renderCamera());ui.loading.hidden=true;
 syncAutomaticPresence();
}
boot().catch(e=>{backend='unavailable';syncAutomaticPresence();coach.stop();console.warn('3D renderer unavailable',e);ui.loading.textContent='無法啟動 3D，仍可查看機場地圖';ui.renderer.textContent='3D 未啟用';document.body.dataset.renderer='unavailable'});
