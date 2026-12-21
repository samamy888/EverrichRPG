import {checkinX as cx,checkinZ as cz} from './kaohsiung-checkin-size.js';
// Public check-in hall styling, at the existing game's room scale.
export function dressKhhCheckinRoof({T,g,box}){
 const bears=new T.Group();bears.name='KHH 3F · pale pitched beam gallery';g.add(bears);
 const add=(color,x,y,z,w,h,d,glow)=>box(bears,color,cx(x),y+1.54,cz(z),w>7?cx(w):w,h,d>1?cz(d):d,glow);
 // Ribbed metal runs with a brighter daylight strip in the reference hall.
 for(const side of [-1,1]){
  const deck=add(0xe3e5e3,0,6.03,side*2.63-.37,25.65,.13,5.12);
  deck.rotation.x=side*.12;
  const light=add(0xf5fcff,0,5.97,side*1.74-.37,25.55,.086,.91,true);
  light.rotation.x=side*.12;
  for(let i=0;i<21;i++){
   const z=side*(.40+i*.23)-.37;
   add(0xd8dedc,0,6.05-(.40+i*.23)*.12,z,25.6,.066,.042);
  }
 }
 for(let bay=0;bay<13;bay++){
  const x=-12+bay*2;
  for(const side of [-1,1]){
   const rib=add(0xf2f4f3,x,5.76,side*2.52-.37,.30,.34,5.25);
   rib.rotation.x=side*.12;
   const edge=add(0xd3dee1,x,5.64,side*2.51-.37,.315,.10,5.25);
   edge.rotation.x=side*.12;
  }
  add(0xf1f3ee,x,5.98,-.37,.37,.23,.95);
 }
 for(const z of [-4.87,-2.66,1.92,4.29]){
  add(0xe3eae9,0,5.41,z,25.48,.125,.19);
  for(let i=0;i<7;i++)add(0xffffff,-10.02+i*3.34,5.329,z,2.39,.039,.092,true);
 }
 return {view(player,camera){
  // All ribs and lights cut together, so none float in top-down view.
  bears.visible=(camera?.y??0)<6.65;
 }};
}
