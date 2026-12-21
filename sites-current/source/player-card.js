export const onlineAvatarReach=2.2;
const range=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z);
const direction=(from,to,yaw,d=range(from,to))=>d>.001&&Number.isFinite(yaw)
 ?((to.x-from.x)*Math.sin(yaw)+(to.z-from.z)*Math.cos(yaw))/d:0;
const score=(from,to,yaw,d=range(from,to))=>d-.34*Math.max(0,direction(from,to,yaw,d));
function clearPeerPath(from,to,blocked,d){
 const segments=Math.max(2,Math.ceil(d/.11));
 for(let i=1;i<segments;i++){
  const f=i/segments;
  if(blocked(from.x+(to.x-from.x)*f,from.z+(to.z-from.z)*f))return false;
 }
 return true;
}
export function nearestOnlineAvatar(models,position,blocked=()=>false,floorY=0,yaw){
 let match=null,limit=Infinity;
 for(const [id,{name,node}] of models){
  const {x,y,z}=node.position,peer={id,name,x,z,floorY:y},d=range(position,peer);
  if(![x,y,z].every(Number.isFinite)||d>onlineAvatarReach||Math.abs(y-floorY)>.85||!clearPeerPath(position,peer,blocked,d))continue;
  const rank=score(position,peer,yaw,d);
  if(rank<limit){limit=rank;match=peer;}
 }
 return match;
}
export function preferOnlinePlayer(current,peer,position,yaw){
 if(!peer)return current;
 const target={id:'online-player-card',h:peer.name,peer};
 if(!current)return target;
 const anchor=current.traveler??current,d=range(position,peer),localD=range(position,anchor);
 if(!Number.isFinite(localD))return target;
 const ahead=direction(position,peer,yaw,d),localAhead=direction(position,anchor,yaw,localD);
 const close=d<=.80&&d<=localD+.26&&(d<.15||ahead>=localAhead-.20||!Number.isFinite(yaw));
 return close||score(position,peer,yaw,d)<score(position,anchor,yaw,localD)?target:current;
}

export function makePlayerCard(doc,{uid,signature}){
 const list=doc.createElement('dl');list.className='online-player-card starter-content';
 for(const [label,value] of [['UID',uid],['個性簽名',signature]]){
  const title=doc.createElement('dt');title.textContent=label;
  const detail=doc.createElement('dd');detail.textContent=value;
  list.append(title,detail);
 }
 return list;
}
