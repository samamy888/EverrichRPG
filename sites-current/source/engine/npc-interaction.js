// Interaction reach is independent of shop entrances, transport, and combat.
const staff=new Set(['khh-newcomer-guide','tpe-newcomer-guide','khh-help','khh-checkin-desk','khh-checkpoint-info','khh-npc-traveler','expedition-redeem','tpe-game-checkin','tpe-game-screen','tpe-game-passport','tpe-game-board','tpe-game-admit','tpe-game-meet']);
const isStaff=id=>staff.has(id)||/^tpe-t1-(?:checkin(?:-\d+)?|screen|passport|board-[ab])$/.test(id);
const oldTravelerReach=1.28;
export const travelerTalkReach=1.92;
const distance=(from,to)=>Math.hypot(to.x-from.x,to.z-from.z);
const fixtureReach=point=>point.radius??(point.id==='khh-lookout'?.74:point.id==='escalator'?1:1.62);

function clearTalkPath(from,to,blocked,d,endGap){
 if(d<=endGap)return true;
 const reach=d-endGap,steps=Math.ceil(reach/.13);
 for(let i=1;i<=steps;i++){
  const part=(i/steps)*reach/d;
  if(blocked(from.x+part*(to.x-from.x),from.z+part*(to.z-from.z)))return false;
 }
 return true;
}

export function travelerCanTalk(from,to,blocked){
 const d=distance(from,to);
 if(d<.57)return true;
 // Preserve existing near-range accessibility around counters and benches.
 if(d<=oldTravelerReach)return [.25,.50,.72].every(f=>!blocked(from.x+f*(to.x-from.x),from.z+f*(to.z-from.z)));
 return clearTalkPath(from,to,blocked,d,.30);
}

export function nearbyFixture(points,from,blocked){
 let closest=null,limit=Infinity;
 for(const point of points){
  if(point.id==='passage')continue;
  const d=distance(from,point),old=fixtureReach(point);
  if(d>=limit)continue;
  if(d>=old){
   const reach=Math.max(1.65,old+.60);
   if(!isStaff(point.id)||d>=reach||!clearTalkPath(from,point,blocked,d,.40))continue;
  }
  closest=point;limit=d;
 }
 return closest;
}

export function interactionTarget(fixture,traveler,position){
 if(!traveler||fixture?.id==='train'||fixture?.id==='tpe-terminal-transfer')return fixture;
 // Keep the real moving quest traveler over their fallback marker, but do
 // not let unrelated visitors steal a nearby task or service counter.
 const actualQuestTraveler=fixture?.id==='khh-npc-traveler'&&traveler.quest==='luggage-tag';
 if(!fixture||actualQuestTraveler||distance(position,traveler)+.14<distance(position,fixture)){
  return {id:'traveler-talk',h:traveler.name,traveler};
 }
 return fixture;
}


// The yellow task marker is a stronger choice than a passing non-quest NPC
// when the character is within its reachable radius. Preserve moving quest
// travelers (their actual actor, not the static fallback, owns the interaction).
export function nearbyQuestFixture(points,markers,from,blocked){
 let best=null,limit=Infinity;
 for(const point of points){
  if(point.id==='passage'||point.id==='khh-npc-traveler')continue;
  if(!markers.some(m=>m.id===point.id&&Math.hypot(m.x-point.x,m.z-point.z)<.20))continue;
  const d=distance(from,point),reach=fixtureReach(point)+(isStaff(point.id)?.55:0);
  if(d>=reach||d>=limit||!clearTalkPath(from,point,blocked,d,.25))continue;
  best=point;limit=d;
 }
 return best;
}
