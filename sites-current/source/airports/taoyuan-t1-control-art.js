// Original game scenery only. No real security equipment arrangement, floor
// plan, or operating details are represented by this stylized departure hall.
const gold=0xa98c63,ivory=0xe4ddd1,steel=0x859ba1,ink=0x364f5b,cool=0x9cb8c0;
export function dressT1DepartureControl({g,box,sign}){
 const c=(...args)=>box(g,...args);
 const rear=-6.35;
 c(0xd2d8d3,-2.4,1.95,rear,16.3,3.9,.15).name='T1 control · rear gallery';
 for(let i=0;i<8;i++){
  const x=-9.80+i*1.96;
  c(i%2?0xd5dcd7:0xbacbd0,x,2.27,rear+.09,1.86,2.14,.082);
  c(steel,x-.96,1.96,rear+.17,.090,3.88,.19);
  const back=c(0xdfe3dc,x,4.13,-5.44,1.91,.10,1.79);
  back.rotation.x=.21;
  const front=c(ivory,x,4.24,-3.97,1.91,.10,1.12);
  front.rotation.x=-.15;
  c(0xfcf8e4,x,4.07,-4.38,1.58,.044,.105,true);
 }
 c(ink,0,3.94,-3.39,20.96,.17,.16);
 c(0xffedc6,0,3.84,-3.31,20.74,.038,.048,true);
 c(gold,0,.03,-2.95,20.68,.051,.052);
 const sections=[[-4.3,'01　出境安檢',0x64868b],[2.5,'02　通關查驗（移民署）',0x756c70]];
 for(const [x,label,accent] of sections){
  c(0xd3d2c7,x,.016,-4.57,5.26,.026,2.88);
  for(const edge of [-2.35,2.35]){
   c(ivory,x+edge,1.42,-3.64,.23,2.78,.21);
   c(steel,x+edge,.091,-3.64,.35,.17,.32);
   c(accent,x+edge,2.80,-3.64,.29,.18,.26);
  }
  c(accent,x,2.91,-3.59,4.91,.28,.17);
  sign(g,label,x,2.92,-3.47,4.50,'#334d57');
  for(const dx of [-1.47,0,1.47]){
   const xx=x+dx;
   c(ink,xx,.335,-4.89,1.18,.65,.69);
   c(ivory,xx,.683,-4.85,1.34,.081,.79);
   c(steel,xx,1.00,-5.04,.46,.55,.11);
   c(cool,xx,1.08,-4.971,.36,.27,.031);
   c(accent,xx,.455,-4.524,.88,.18,.021);
  }
  c(accent,x,.019,-.84,2.02,.029,.076);
 }
 for(const [x,label] of [[-8.35,'←　手扶梯往 1F'],[7.83,'B 區候機　↑']]){
  c(steel,x,2.67,-4.13,3.32,.46,.12);
  sign(g,label,x,2.67,-4.048,3.15,'#334d57');
 }
 sign(g,'A 區候機　↓',7.83,2.18,-3.54,2.39,'#334d57');
 for(const z of [-1.18,1.28])c(cool,0,.012,z,19.75,.018,.042);
 for(const dx of [-.59,.59])c(gold,7.83+dx,.016,.2,.064,.018,11.9);
}
