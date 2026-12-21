const cycle=6, tau=2*Math.PI, offset=52*Math.PI/180;
export const npcRingArc=148*Math.PI/180;

export function npcRingAnchor(target,questTraveler=null){
 if(!target)return null;
 if(target.traveler)return target.traveler;
 if(target.peer)return target.peer;
 if(target.id==='khh-npc-traveler')return questTraveler;
 if(target.npcFoot===true)return target;
 return target.npcFoot??null;
}

// The same target as the action button. Seat models may have a bench plinth
// over their center, so mark the reachable interaction spot instead.
export function interactionRingAnchor(target,questTraveler,floorY){
 const person=npcRingAnchor(target,questTraveler);
 if(person)return person.floorY==null?{...person,floorY}:person;
 if(target&&(target.shop||['shop','fixture-seat'].includes(target.id))){
  return {x:target.x,z:target.z,floorY};
 }
 return null;
}

export function createNpcFocusRing(T,{name='NPC · interaction focus',coreColor=0x8cffd9,haloColor=0x27dba6,scale=1}={}){
 // One decal shared by all NPCs. Its source is the same target used by the HUD
 // and the interaction handler, never another nearest-neighbor query.
 const group=new T.Group();
 group.name=name;group.visible=false;group.scale.setScalar(scale);
 const core=new T.MeshBasicMaterial({color:coreColor,transparent:true,opacity:.82,depthWrite:false,side:T.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1});
 const halo=new T.MeshBasicMaterial({color:haloColor,transparent:true,opacity:.27,depthWrite:false,side:T.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1});
 for(const [inner,outer,mat,height,order] of [[.463,.552,halo,.001,1],[.490,.524,core,.005,2]]){
  const geo=new T.RingGeometry(inner,outer,38,1,(Math.PI-npcRingArc)/2,npcRingArc);
  for(let i=0;i<2;i++){
   const arc=new T.Mesh(geo,mat);
   arc.rotation.set(-Math.PI/2,0,i*Math.PI);
   arc.position.y=height;arc.renderOrder=order;group.add(arc);
  }
 }
 function update(anchor,time,reduced=false){
  group.visible=!!anchor;
  if(!anchor)return;
  group.position.set(anchor.x,(anchor.floorY??0)+.025,anchor.z);
  const phase=reduced?0:(time%cycle)/cycle*tau;
  const breath=reduced?.80:.70+.25*(.5-.5*Math.cos(2*phase));
  group.rotation.y=offset+phase;
  core.opacity=breath;halo.opacity=.33*breath;
 }
 return {group,update};
}
