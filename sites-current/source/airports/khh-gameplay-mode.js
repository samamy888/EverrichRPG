import {departureHub,isKhhAirside,resolveKhhDestination} from './kaohsiung-departure.js';
import {readGameplayMode} from '../engine/gameplay-mode.js';
export {defaultGameplayMode,readGameplayMode,gameplayModeLabel} from '../engine/gameplay-mode.js';
// This changes travel permission only. Real game checkpoint and boarding
// counters are deliberately not written or forged by any mode function.
export const canEnterKhhAirside=(value,progress)=>readGameplayMode(value)==='debug'||progress===2;
export const resolveKhhGameplayDestination=(id,value,progress=0)=>
 canEnterKhhAirside(value,progress)?id:resolveKhhDestination(id,progress);
export function khhGameplayModeChange(zone,current,next,progress=0){
 const gameplayMode=readGameplayMode(next),changed=gameplayMode!==readGameplayMode(current);
 // Restart at the beginning of the real simulated course if switching
 // after bypassing it, including if already behind the checkpoint barriers.
 const relocate=changed&&gameplayMode==='formal'&&progress!==2&&(zone===departureHub||isKhhAirside(zone));
 return {gameplayMode,changed,relocateTo:relocate?departureHub:null};
}

// Formal play sends an out-of-order mainline route back to the earliest
// unfinished step. Debug can still enter zones to explore without advancing.
export function resolveKhhMainlineDestination(id,value,progress=0,flight='new'){
 if(readGameplayMode(value)==='formal'&&flight==='new'&&(id===departureHub||isKhhAirside(id)))return 'khh-checkin';
 return resolveKhhGameplayDestination(id,value,progress);
}
