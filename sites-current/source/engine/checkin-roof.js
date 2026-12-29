// An orthographic exploration camera sees a much wider area than a single
// ray to the avatar. Keep the architectural cutaway stable for the whole
// third-person session rather than switching large roof surfaces on movement.
// First-person is inside the building and must see its full roof.
export function checkinRoofView(...groups){
 for(const group of groups){
  group.userData.checkinOverhead=true;
  group.visible=false;
 }
 return {view(_player,_eye,_dt,_reduced,camera){
  const visible=camera?.isPerspectiveCamera===true;
  for(const group of groups)group.visible=visible;
 }};
}
