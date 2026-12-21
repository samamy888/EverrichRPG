// A stylized passenger-facing stretch at the shopping end of the C walk.
// Co-ordinates are gameplay design, not an airport floor plan.
export const beautyTryPoint=Object.freeze({x:-9.0,z:-1.90,id:'beauty',h:'看看美妝展示'});
export const beautyAisle=Object.freeze({minX:-13.04,maxX:.46,minZ:-2.87,maxZ:2.55});
export const beautyCounters=Object.freeze([
 {x:-10.78,z:-2.89,w:1.56,d:.67,ink:0xa9907b,shell:0xf2eee1},
 {x:-8.75,z:-2.91,w:1.67,d:.78,ink:0xb78f8b,shell:0xfff0e7},
 {x:-10.15,z:2.94,w:2.04,d:.81,ink:0xbf9a7c,shell:0xf5f1e4},
 {x:-6.65,z:2.94,w:1.90,d:.77,ink:0x9c9993,shell:0xebece1},
 {x:-3.18,z:2.94,w:1.75,d:.76,ink:0xb99e80,shell:0xf2ecde}
].map(Object.freeze));
const blocks=beautyCounters.map(({x,z,w,d})=>({minX:x-w/2-.12,maxX:x+w/2+.12,minZ:z-d/2-.13,maxZ:z+d/2+.13}));
blocks.push({minX:-12.85,maxX:-7.09,minZ:-4.5,maxZ:-4.07});
export const beautyBlocks=Object.freeze(blocks.map(Object.freeze));
export const beautyBlocked=(x,z)=>beautyBlocks.some(b=>x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ);

export function dressBeautyWalk({T,g,box,disc,sign,draw,p,m,flat}){
 const {minX,maxX,minZ,maxZ}=beautyAisle;
 let seed=52661;
 const n=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const carpet=draw(1024,432,(c,w,h)=>{
  c.fillStyle='#5a6874';c.fillRect(0,0,w,h);
  // Low frequency mottling below the more visible tuft texture.
  for(let i=0;i<414;i++){
   const x=n()*w,y=n()*h,a=4+n()*35,b=2+n()*19;
   c.beginPath();c.ellipse(x,y,a,b,n()*1.12,0,Math.PI*2);
   c.fillStyle=['#434e5855','#b2aa9774','#7e91946b','#374b6061','#cfc8ad30'][i%5];c.fill();
  }
  for(let i=0;i<4880;i++){
   c.fillStyle=['#1f314249','#a8a69a67','#6f849476','#d2cfc04c'][i%4];
   c.fillRect(n()*w,n()*h,1+n()*7,1+n()*2.4);
  }
  c.fillStyle='#c1baa7';c.fillRect(0,0,w,2);c.fillRect(0,h-2,w,2);
 });
 const floor=p(maxX-minX,maxZ-minZ,m(0xffffff,{map:carpet,roughness:.95}),(minX+maxX)/2,.021,(minZ+maxZ)/2);
 floor.rotation.x=-Math.PI/2;floor.name='T2 BEAUTY · woven blue-grey carpet';

 // Cream shelves with alternating brushed brass and dark stone. Keep the
 // nearer row low and omit the foreground ceiling for the isometric camera.
 const cream=0xece4d2,dark=0x373c43,bronze=0xad8a64,warm=0xffe6bb;
 box(g,dark,-9.98,3.49,-3.90,5.97,.38,1.52).name='T2 BEAUTY · charcoal soffit';
 box(g,cream,-9.98,3.31,-3.19,5.87,.106,.24);
 box(g,warm,-9.98,3.253,-3.12,5.67,.034,.085,true);
 for(const [x,w] of [[-11.51,2.39],[-8.55,2.71]]){
  box(g,cream,x,1.49,-4.57,w,2.93,.28);
  box(g,0x675951,x,1.40,-4.38,w-.16,2.63,.22);
  for(const s of [-1,1]){
   box(g,bronze,x+s*(w/2-.145),1.44,-4.15,.071,2.77,.099);
   box(g,0xeee4d4,x+s*(w/2-.068),1.44,-4.17,.071,2.77,.23);
  }
  for(let j=0;j<3;j++){
   const y=.70+j*.53;
   box(g,cream,x,y,-4.18,w-.35,.065,.33);
   box(g,warm,x,y+.044,-4.01,w-.48,.020,.025,true);
   for(let k=0;k<5;k++){
    const xx=x+(k-2)*(w-.40)/5,h=.13+((j+k)%4)*.035,col=[0xd9bab0,0xd4ba86,0xafbeb8,0xe9d9b9][(k+j)%4];
    box(g,col,xx,y+.04+h/2,-4.19,.105,h,.105);
   }
  }
 }
 const title=sign(g,'美妝長廊  BEAUTY',-10.05,2.91,-3.98,3.34,'#36373c');
 title.scale.y=.54;

 for(const [x,diam] of [[-11.55,.81],[-9.88,1.04],[-8.22,.79]]){
  disc(g,0x242d35,x,3.32,-3.46,diam,.15,diam).name='T2 BEAUTY · round ceiling light';
  disc(g,0xbda482,x,3.233,-3.46,diam*.90,.04,diam*.90);
  disc(g,0xfbe6be,x,3.206,-3.46,diam*.75,.027,diam*.75,true);
 }
 for(const {x,z,w,d,ink,shell} of beautyCounters){
  box(g,dark,x,.081,z,w-.09,.15,d-.09);
  box(g,shell,x,.35,z,w,.57,d).name='T2 BEAUTY · open display';
  box(g,ink,x,.36,z+(z<0?1:-1)*(d/2+.01),w-.08,.34,.028);
  box(g,cream,x,.676,z,w,.093,d);
  for(let i=0;i<5;i++){
   const xx=x+((i-2)*.16)*w,zz=z+(i%2===0?-.14:.14),k=(i+Math.round(w*9))%4;
   const tone=[0xa76768,0xcda481,0x9eb8b6,0xdfcbb3][k];
   if(i%2===0)disc(g,tone,xx,.786,zz,.13,.14,.13);
   else box(g,tone,xx,.797,zz,.11,.19,.10);
   box(g,bronze,xx,.885,zz,.065,.028,.064);
  }
 }
 // This display is a game prop, not a photo crop or brand asset.
 const panel=draw(384,224,(ctx,w,h)=>{
  const a=ctx.createLinearGradient(0,0,0,h);
  a.addColorStop(0,'#ebe0d5');a.addColorStop(1,'#c09481');ctx.fillStyle=a;ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#fff3df';ctx.fillRect(68,87,61,94);ctx.fillRect(162,66,59,115);ctx.fillRect(260,99,56,82);
  ctx.fillStyle='#9e7974';ctx.fillRect(84,63,29,24);ctx.fillRect(177,43,29,23);ctx.fillRect(274,76,28,23);
  ctx.fillStyle='#47392f';ctx.font='bold 20px sans-serif';ctx.fillText('BEAUTY EDIT',116,210);
 });
 p(1.22,.71,flat(0xffffff,{map:panel}),-8.76,2.12,-4.00);
}
