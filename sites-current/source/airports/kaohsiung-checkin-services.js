// Decorative game re-creation of publicly visible 3F amenities. The only
// route represented here is the existing game lift; these props add no links.
import {checkinX,checkinFrontDoor} from './kaohsiung-checkin-size.js';
const liftX=checkinX(-7.46),liftZ=checkinFrontDoor;
const kioskX=-21.20,kiosks=[-3.95,-2.63,-1.31,.01,1.33];
const internetX=-16.20,internetZ=6.48,binsX=-10.34,binsZ=8.50;
const rect=(x,z,w,d)=>Object.freeze({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
export const checkinServiceReviewBlocks=Object.freeze([
 ...kiosks.map(z=>rect(kioskX,z,.98,.91)),
 rect(internetX,internetZ,1.96,1.22),
 rect(binsX,binsZ,1.05,.48),
]);

export function dressCheckinServices({T,g,box,disc,sign,own,texture}){
 const group=(name,x,y,z,yaw=0)=>{
  const m=new T.Group();m.name='KHH 3F · '+name;m.position.set(x,y,z);m.rotation.y=yaw;g.add(m);return m;
 };
 const plate=(parent,map,w,h,x,y,z)=>{
  const material=own(new T.MeshBasicMaterial({map}));
  const m=new T.Mesh(own(new T.PlaneGeometry(w,h)),material);
  m.position.set(x,y,z);parent.add(m);return m;
 };
 const matte=(parent,map,w,h,x,y,z)=>{
  const material=own(new T.MeshStandardMaterial({map,roughness:.78}));
  const m=new T.Mesh(own(new T.PlaneGeometry(w,h)),material);
  m.position.set(x,y,z);parent.add(m);return m;
 };
 const granite=texture(512,400,(a,w,h)=>{
  a.fillStyle='#848988';a.fillRect(0,0,w,h);
  for(let i=0;i<2600;i++){
   const x=(i*1837+Math.floor(i/5)*13)%w,y=(i*2719+Math.floor(i/7)*19)%h;
   a.fillStyle=['#ccd0ca','#777c7c','#5f696c','#a5aaa4','#929795'][i%5];
   a.fillRect(x,y,1+i%4,1+i%3);
  }
  a.fillStyle='#667072';a.fillRect(0,Math.round(h*.40),w,1);
  a.fillRect(Math.round(w*.50),0,1,h);
 });
 const lift=group('granite portal surround',liftX,0,liftZ,Math.PI);
 const l=(...arg)=>box(lift,...arg);
 // Stay outside the stock game jambs. These suggested brushed door leaves
 // are fully pocketed into the sides so the shared lift trigger remains clear.
 for(const side of [-1,1]){
  l(0x777f81,side*1.70,1.57,-.025,.59,3.14,.32);
  matte(lift,granite,.589,3.14,side*1.70,1.57,.139);
  l(0xa3adae,side*1.245,1.29,.140,.175,2.46,.034);
  l(0xc4cbca,side*1.189,1.29,.165,.030,2.43,.016);
 }
 l(0x777f81,0,3.205,-.03,4.0,.45,.30);
 matte(lift,granite,4.0,.45,0,3.205,.124);
 const list=texture(220,306,(a,w,h)=>{
  a.fillStyle='#173941';a.fillRect(0,0,w,h);
  a.fillStyle='#eef4eb';a.font='bold 30px sans-serif';a.fillText('樓層資訊',16,48);
  for(const [i,line] of ['3F  報到大廳','2F  公共層','1F  迎客大廳'].entries()){
   const y=72+i*69;
   a.fillStyle=i===0?'#b49656':'#4c6d71';a.fillRect(13,y,w-26,2);
   a.fillStyle='#f0f4ea';a.font='bold 24px sans-serif';a.fillText(line,16,y+42);
  }
 });
 l(0x313a3e,1.713,1.84,.151,.43,.59,.026);
 plate(lift,list,.403,.56,1.713,1.84,.168);

 const bins=group('steel recycling and waste',binsX,0,binsZ,Math.PI);
 for(const [i,label] of ['一般','回收'].entries()){
  const x=(i-.5)*.516;
  box(bins,0xb0b9b8,x,.43,0,.47,.82,.40);
  box(bins,0x889394,x,.87,0,.50,.082,.44);
  box(bins,0x334649,x,.913,-.005,.28,.011,.17);
  box(bins,0xc8d0cb,x,.38,.204,.410,.68,.026);
  sign(bins,label,x,.66,.224,.26,i===0?'#354748':'#376176').scale.y=1.0;
 }
 const web=group('Internet Area partition',internetX,0,internetZ,Math.PI);
 for(const dx of [-.93,0,.93]){
  box(web,0xaab6b7,dx,1.13,-.08,.056,2.26,.98);
  box(web,0xc4cdcb,dx,2.28,-.08,.073,.024,1.0);
 }
 box(web,0x9daaad,0,1.13,-.58,1.86,2.18,.08);
 box(web,0xc1cbc9,0,2.28,-.55,1.97,.106,.15);
 for(const x of [-.46,.46]){
  box(web,0xdce0d8,x,.95,-.15,.86,.078,.55);
  box(web,0x394f59,x,1.24,-.34,.46,.33,.095);
  box(web,0x7aa5b4,x,1.24,-.286,.418,.275,.016,true);
  box(web,0x617273,x,1.006,-.034,.292,.028,.107);
  box(web,0x9eaaab,x,.18,-.020,.055,.33,.058);
 }
 sign(web,'網路區  INTERNET AREA',0,2.58,-.40,1.87,'#2b5762').scale.y=.71;
 const board=group('blue self-service overhead display',kioskX-.18,0,-1.31,Math.PI/2);
 box(board,0x47727f,0,2.62,.01,6.19,.69,.16);
 box(board,0x153f6e,0,2.62,.103,6.07,.60,.041);
 sign(board,'自助報到　SELF CHECK-IN',0,2.63,.133,4.94,'#174d84').scale.y=.49;
 const screen=texture(230,290,(a,w,h)=>{
  a.fillStyle='#dceaf1';a.fillRect(0,0,w,h);
  a.fillStyle='#3a7090';a.fillRect(0,0,w,52);
  a.fillStyle='#f8fafb';a.font='bold 20px sans-serif';a.fillText('自助報到',13,33);
  for(let i=0;i<3;i++){
   a.fillStyle=i===0?'#9abcc9':'#eff7f9';a.fillRect(15,75+i*55,w-30,38);
   a.fillStyle='#708d9f';a.fillRect(29,90+i*55,w-78,5);
  }
  a.fillStyle='#748e9b';a.font='18px sans-serif';a.fillText('遊戲場景示意',15,h-24);
 });
 for(const [i,z] of kiosks.entries()){
  const k=group('white self-check kiosk '+(i+1),kioskX,0,z,Math.PI/2);
  box(k,0x9daaaa,0,.071,.07,.70,.104,.80);
  box(k,0xe2e5df,0,.57,-.04,.58,.94,.62);
  box(k,0xf3f4ef,0,1.23,-.073,.62,.72,.52);
  box(k,0x465661,0,1.24,.208,.481,.584,.049);
  plate(k,screen,.423,.532,0,1.24,.239);
  box(k,0xa4b1b5,0,.837,.289,.42,.073,.131);
  box(k,0x3f5664,0,.869,.339,.23,.011,.036);
  disc(k,0x73918d,.213,.723,.274,.043,.033,.045);
 }
}
