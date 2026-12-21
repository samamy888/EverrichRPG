export const skywalkBelts=Object.freeze([
 {minX:-10.35,maxX:10.35,minZ:-2.59,maxZ:-1.09,dir:-1,speed:1.78,surfaceY:.10,label:'電動步道 · 往國內航廈'},
 {minX:-10.35,maxX:10.35,minZ:-.98,maxZ:.52,dir:1,speed:1.78,surfaceY:.10,label:'電動步道 · 往國際航廈'}
]);
export const skywalkRails=Object.freeze([-2.59,-1.035,.52]);
export const windowBays=Object.freeze([-11.97,-9.67,-7.37,-5.07,-2.77,-.47,1.83,4.13,6.43,8.73,11.03,13.33]);
export const domesticCounters=Object.freeze([1.58,3.23,4.88,6.53]);

// Authentic proportions are inferred from traveler-facing photos. These
// are authored game units; furnishings and avatars keep their prior sizes.
export const concourseDepth=Object.freeze({
 storefront:2.02,windowRetail:1.78,gate:3.92,waitingFront:-5.06,
 glassLocal:-6.55,rearLimit:-15.22,wallCut:-7.33,
 roofHeight:1.16,
});
export const wingShell=b=>({...b,minZ:b.minZ-concourseDepth.windowRetail,maxZ:b.maxZ+concourseDepth.storefront});

// Public boarding sign groupings; distances, seats and shop bays below are
// deliberately authored for the game, not the terminal's exact floor plan.
export const wingSpan=Object.freeze({'khh-east':56.5,'khh-lounge':56});
export const wingSign=id=>id==='khh-lounge'?-1:1;
export const wingX=(id,along)=>wingSign(id)*(along-11.83);
const shopAlong={
 'east-beauty':[5.5,-1],'east-coach':[15.65,1],'east-jomalone':[31.05,1],'east-gifts':[37.16,1],
 'east-craft':[24.05,-1],'east-liquor':[43.10,-1],
 'west-beauty':[14.05,-1],'west-coach':[3.28,1],'west-tods':[9.26,1],
 'west-watch':[27.91,1],'west-fashion':[22.24,1],'west-gifts':[31.57,-1],
 'west-tumi':[40.52,1],'west-care':[46.67,1],'west-liquor':[49.45,-1],
};
export function wingStoreLocation(key,x,z,dir){
 const loc=shopAlong[key];
 if(!loc)return {x,z,dir};
 const id=key.startsWith('west')?'khh-lounge':'khh-east';
 return {x:wingX(id,loc[0]),z:loc[1]>0?2.02:-2.0,dir:loc[1]};
}
