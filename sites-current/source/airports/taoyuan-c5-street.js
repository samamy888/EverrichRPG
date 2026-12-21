// Passenger-area street survey, 2019-09. Relative placement is observed;
// coordinates are a compact game layout, not measured airport dimensions.
export const c5StreetLinks=Object.freeze([
 'https://www.google.com/maps/@25.0766241,121.2342107,28a,75y,264.83h,90t/data=!3m5!1e1!3m3!1sBTYFSlwGAe1-4AzlxcuLvQ!2e0!7i16384',
 'https://www.google.com/maps/@25.0766371,121.2341886,28a,75y,264.83h,90t/data=!3m5!1e1!3m3!1sBBnBhTZD2Q0Ead33A-EItQ!2e0!7i16384',
 'https://www.google.com/maps/@25.0765911,121.2340784,28a,75y,264.83h,90t/data=!3m5!1e1!3m3!1snxQZ-KXhS-xCXrAP1sW9QA!2e0!7i16384',
 'https://www.google.com/maps/@25.0764538,121.2338956,28a,75y,264.83h,90t/data=!3m5!1e1!3m3!1sg96LlEFpQr7-a6GOV9zUgA!2e0!7i16384',
]);
export const c5Bay=Object.freeze({minX:-14.45,maxX:-7.28,minZ:-4.46,maxZ:4.40});
const blocks=[
 {x:-12.08,z:-3.88,w:2.04,d:.74,h:.88},
 {x:-8.82,z:-3.80,w:2.10,d:.84,h:.94},
 {x:-11.18,z:3.18,w:2.36,d:.92,h:.84},
];
export const c5StreetBlocks=Object.freeze(blocks.map(({x,z,w,d})=>Object.freeze({minX:x-w/2-.12,maxX:x+w/2+.12,minZ:z-d/2-.12,maxZ:z+d/2+.12})));
export const c5StreetBlocked=(x,z)=>c5StreetBlocks.some(b=>x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ);
export const c5BrowsePoint=Object.freeze({x:-9.02,z:-2.72,id:'beauty',h:'逛美妝選物',shop:Object.freeze({key:'tpe-c5-beauty',title:'美妝選物',door:Object.freeze({x:-9.02,z:-2.16,dir:-1,half:.92})})});
export function dressC5Street({T,g,box,sign,draw,p,m,gray=false}){
 const {minX,maxX,maxZ,minZ}=c5Bay,cx=(minX+maxX)/2,w=maxX-minX;
 const sw=(on,off)=>gray?off:on;
 const wood=sw(0xd5aa72,0xa2a4a6),rib=sw(0xf1e3c9,0xe2e3e4),base=sw(0xa87642,0x8c8f91);
 const floorMap=draw(640,680,(c,W,H)=>{
  c.fillStyle=gray?'#afb2b4':'#d7bb82';c.fillRect(0,0,W,H);
  if(gray){c.fillStyle='#bfc5c8';c.fillRect(0,H*.32,W,H*.36);return;}
  // Original diamond inlay echoing the geometric floor marker, not a photo texture.
  const x=W*.30,y=H*.50,r=82;
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2;
   const move=(u,v)=>[x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a)];
   c.fillStyle=i%2?'#aa925d':'#82765d';
   c.beginPath();c.moveTo(...move(7,5));c.lineTo(...move(r,0));c.lineTo(...move(25,25));c.closePath();c.fill();
   c.beginPath();c.moveTo(...move(5,7));c.lineTo(...move(25,25));c.lineTo(...move(0,r));c.closePath();c.fill();
  }
 });
 const floor=p(w,maxZ-minZ,m(0xffffff,{map:floorMap,roughness:.44}),cx,.032,(maxZ+minZ)/2);
 floor.rotation.x=-Math.PI/2;floor.name='TPE C5 · Continuous geometric floor';
 const c=(color,x,y,z,a,b,d,glow)=>box(g,color,x,y,z,a,b,d,glow);
 c(base,cx,1.55,-4.64,w,3.06,.18).name='TPE C5 · recessed shop wall';
 const roof=(z)=>3.03+1.19*Math.sin((z+4.48)*Math.PI/6.2);
 // Cross-sections, then run the timber strips along the corridor. The camera-facing
 // half is omitted so the orthographic third-person view can still read the aisle.
 for(let z=-4.38;z<-.35;z+=.18){
  c(wood,cx,roof(z),z,w,.079,.173).rotation.x=-(roof(z+.04)-roof(z-.04))/.08;
 }
 for(let x=minX+.4;x<maxX;x+=1.38){
  for(let z=-4.42;z<-.39;z+=.22){
   const arch=c(rib,x,roof(z)-.034,z,.088,.036,.246);
   arch.rotation.x=-(roof(z+.04)-roof(z-.04))/.08;
  }
  c(rib,x,2.98,-4.38,.12,.17,.32);
 }
 c(sw(0xfbefe0,0xd9d9da),cx,2.94,-4.25,w,.17,.31);
 c(sw(0xffe9b4,0xd5d5d5),cx,2.85,-4.08,w,.047,.06,!gray);
 for(const item of blocks){
  const {x,z,w,d,h}=item;
  c(sw(0x5b5654,0x707477),x,.07,z,w,.14,d);
  c(sw(0xf4e8d3,0xb0b4b7),x,.15+(h-.15)/2,z,w,h-.15,d);
  c(sw(0xfaf1de,0xc9ccce),x,h,z,w,.078,d+.015).name='TPE C5 · Low display, clear aisle';
  if(!gray)for(let i=0;i<5;i++){
   const height=.13+(i%3)*.047;
   c([0xc18f84,0x988f7b,0xb2a189][i%3],x+(i-2)*w*.15,h+.04+height/2,z,.116,height,.107);
  }
 }
 if(!gray){
  sign(g,'旅遊精品',-12.07,2.46,-4.51,1.95,'#39424b');
  sign(g,'美妝選物',-8.84,2.46,-4.51,1.95,'#39424b');
 }
}
