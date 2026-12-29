import {arrivalStairWeight} from '../airports/kaohsiung-2f-corridor.js';
import {expeditionCabin,isExpeditionZone} from '../airports/sea-expedition.js';
import {uZone} from '../airports/kaohsiung-u.js';
import {headquartersStreetId} from '../headquarters-street.js';
import {departureHub} from '../airports/kaohsiung-departure.js';
import {khhTidelightRealm} from '../airports/khh-tidelight-realm.js';
import {khhBaggage} from '../airports/kaohsiung-baggage.js';

const tpeWidePublic=new Set(['tpe-t1-arrival','tpe-arrival-2f','tpe-t1-baggage','tpe-baggage-1f','tpe-t1-meet','tpe-meet-1f','tpe-t1-public-b1','tpe-t1-public-b2','tpe-t1-public-4f','tpe-t2-public-b1','tpe-t2-public-b2','tpe-public-dining-4f','tpe-observation-north-5f','observation']);
export const avatarRenderY=(floorY,sitting)=>sitting?sitting.seat.y-.3412:floorY;

export function thirdPersonHalfHeight(aspect,{north=false,mode}={}){
 return (aspect<.92?Math.min(13,6.1/aspect):Math.max(6.85,Math.min(11,8.7/aspect)))*(north?1.36:mode===departureHub?1.14:1);
}

// Frame pose shared by the actual renderer and projection regression tests.
// Camera offsets intentionally track the rendered avatar height, including
// steps and sitting, rather than following the room's nominal floor alone.
export function thirdPersonFrame({mode,position,renderY,shopCamera,aspect,touch=false,landingLook=0,north=false,a=false,b=false,atriumMode=false,legacyArt=false}){
 const viewing=shopCamera.mode!=='walk',front=shopCamera.mode==='front';
 const cabinView=mode===expeditionCabin,corridorView=mode==='khh-arrival-corridor';
 const low=cabinView?1:arrivalStairWeight(landingLook);
 const zoom=viewing?1:1+low*(touch?.22:.62);
 const follow=tpeWidePublic.has(mode)||viewing||mode===headquartersStreetId||north||uZone(mode)||isExpeditionZone(mode)||mode===khhTidelightRealm||mode===khhBaggage||corridorView||mode==='khh-checkin'||mode==='atrium'||mode==='dPier'||mode==='gateWalk'||a||b?1:mode===departureHub?.76:(mode==='t2hall'||mode==='t1hall'||mode==='tpe-departure-checkpoint'||mode==='tpe-t1-departure-control')?1:['terminal','gateWalk','dPier'].includes(mode)||b||a?.90:aspect<.92?.84:!legacyArt&&mode==='terminal'?.57:.43;
 const aim=(v,o)=>v+(o-v)*low;
 const target={x:viewing?position.x*follow:aim(position.x*follow,position.x),
  y:viewing?renderY+(front?.93:.67):a?renderY*.72:atriumMode?1.55+renderY*.46:corridorView?renderY:low*(renderY+.98),
  z:viewing?position.z*follow:aim(position.z*follow-(mode==='terminal'?.89:atriumMode?1.1:0),position.z-2.25)};
 const offset={x:shopCamera.radius*Math.sin(shopCamera.yaw),z:shopCamera.radius*Math.cos(shopCamera.yaw)};
 if(!viewing){offset.x=aim(offset.x,0);offset.z=aim(offset.z,cabinView?5.05:7.10);}
 const groundOffset=atriumMode?renderY*.62:corridorView?renderY:0;
 const height=viewing?renderY+shopCamera.height:aim(shopCamera.height+groundOffset,cabinView?renderY+5.18:renderY+2.49);
 const eye={x:target.x+offset.x,y:height,z:target.z+offset.z};
 target.y+=viewing?0:.15;
 return {eye,target,offset,zoom,viewing};
}
