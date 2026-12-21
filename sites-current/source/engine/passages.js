// Shared doorway topology across all locations.
export const laneZ=.25,laneHalfWidth=1.10;
export const door=(source,to,edge,dir,axis='x',center=laneZ,kind='door',landing=null)=>
 Object.freeze({source,to,edge,dir,axis,center,kind,width:kind==='arch'?.88:laneHalfWidth,...(landing?{landing:Object.freeze({...landing})}:{})});
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export const lateral=(p,pos)=>p.axis==='x'?pos.z:pos.x;
export const parallel=(p,pos)=>p.axis==='x'?pos.x:pos.z;
export function worldAt(p,offset=0,side=0){
 const forward=p.edge+p.dir*offset,across=p.center+side;
 return p.axis==='x'?{x:forward,z:across}:{x:across,z:forward};
}
export function limitAtPassageWalls(doors,point){
 const n={...point};
 for(const p of doors){
  if(p.kind==='arch'||p.interior)continue;
  // Multiple openings can share a wall (e.g. the lobby entrance and lift).
  // Only clamp when the point is outside *all* openings on that plane.
  if((parallel(p,n)-p.edge)*p.dir>=0&&
     !doors.some(q=>q.kind!=='arch'&&!q.interior&&q.axis===p.axis&&q.dir===p.dir&&q.edge===p.edge&&Math.abs(lateral(q,n)-q.center)<=q.width))
   n[p.axis]=p.edge-p.dir*.035;
 }
 return n;
}
export function passageCrossing(doors,from,to){
 return doors.find(p=>{
  const a=parallel(p,from),b=parallel(p,to);
  if((a-p.edge)*p.dir>=0||(b-p.edge)*p.dir<0)return false;
  const u=(p.edge-a)/(b-a),side=lateral(p,from)+(lateral(p,to)-lateral(p,from))*u;
  return Math.abs(side-p.center)<=p.width;
 })??null;
}
export function passageLanding(p,side,returns){
 // The fictional arch returns beside the mirror instead of the ordinary
 // departures gates, and does not re-enter the forest automatically.
 if(p.landing)return {...p.landing};
 const reciprocal=returns.find(back=>back.to===p.source&&(!p.pair||back.pair===p.pair));
 if(!reciprocal)throw new Error('Passage must have a return entrance');
 // Preserve which side of the opening the player walked through, relative
 // to travel direction even when the receiving gate is on a different wall.
 const local=p.axis==='x'?p.dir:-p.dir;
 const other=reciprocal.axis==='x'?-reciprocal.dir:reciprocal.dir;
 return {...worldAt(reciprocal,-1.08,clamp((side-p.center)*local*other,-.8,.8)),yaw:reciprocal.axis==='x'?-reciprocal.dir*Math.PI/2:reciprocal.dir>0?Math.PI:0};
}
export function laneVector(doors,z,sx,sy,cameraZ){
 const p=doors.find(w=>w.axis==='x'&&Math.abs(z-w.center)<=w.width);
 if(!p||Math.abs(sx)<.16||Math.abs(sy)>.34*Math.abs(sx))return cameraZ;
 return clamp((p.center-z)*1.55,-.42,.42);
}


// Keep forward/back input on the same centreline at exterior door pairs.
// Sideways input still wins, and the assistance fades once clear of the door.
export function approachDoorX(doors,pos,sx,sy,original){
 if(Math.abs(sy)<.25||Math.abs(sx)>.29*Math.abs(sy))return original;
 const d=doors.find(d=>d.axis==='z'&&Math.abs(d.center-pos.x)<1.02&&
   Math.abs(d.edge-pos.z)<(Math.sign(sy)===d.dir?5.7:2.45));
 return d?clamp((d.center-pos.x)*1.55,-.39,.39):original;
}
