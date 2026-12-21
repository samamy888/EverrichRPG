// Fictional side nook suited to the game corridor; not a surveyed terminal model.
export const khh2fShop=Object.freeze({
 key:'arrivals-duty-free',title:'入境免稅小舖',thresholdX:4.29,maxX:7.52,minZ:-14.7,maxZ:-6.2,x:5.32,z:-10.45,dir:0,
 story:'沿著入境長廊，可在暖色木櫃旁停下來看看旅行配件。',
 source:'入境商店示意，商品皆用遊戲旅費，不涉及真實交易。',
 items:Object.freeze([]),
});
export const khh2fShopPoint=Object.freeze({id:'khh-retail',h:'逛入境免稅小舖',x:5.32,z:-10.45,radius:1.16,npcLabelFoot:{x:6.42,z:-13.65},shop:khh2fShop});
const fixtures=Object.freeze([
 {x:7.18,z:-10.45,w:.67,d:7.86},
 {x:6.36,z:-12.91,w:1.16,d:.68},
 {x:6.20,z:-8.58,w:.76,d:1.19},
]);
export const khh2fShopBlocks=Object.freeze(fixtures.map(({x,z,w,d})=>Object.freeze({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2})));
export function dressKhh2fShop({T,g,box,sign}){
 const {title,thresholdX:a,maxX:b,minZ:l,maxZ:r}=khh2fShop;
 const m=(l+r)/2,d=r-l,x=(a+b)/2,depth=b-a;
 const group=new T.Group(),lid=new T.Group(),backdrop=new T.Group();
 group.name='KHH 2F · open arrivals shop';lid.name='KHH 2F shop · removable soffit';backdrop.name='KHH 2F shop · rear fixtures';
 group.add(lid,backdrop);g.add(group);
 const c=(name,col,u,y,v,w,h,s,glow=false,parent=group)=>{
  const mesh=box(parent,col,u,y,v,w,h,s,glow);mesh.name='KHH 2F shop · '+name;return mesh;
 };
 c('warm travertine floor',0xe6d7bc,x-.018,-.043,m,depth+.036,.082,d);
 c('brass threshold',0xa88952,a+.06,.008,m,.085,.013,d-.30);
 for(let z=l+.7;z<r-.2;z+=1.16)c('soft limestone grout',0xc9bba7,x,.002,z,depth-.14,.006,.018);
 c('pale oak rear panel',0xece1ce,b+.04,1.42,m,.13,2.84,d,false,backdrop);
 c('recessed soffit',0xf3e9d9,x,2.79,m,depth,.14,d,false,lid);
 for(const z of [l+.07,r-.07]){
  c('warm oak side wall',0xbc9672,x,1.37,z,depth,2.74,.14);
  c('champagne metal door jamb',0x977047,a+.075,1.34,z,.15,2.68,.18);
 }
 c('warm retail fascia',0x654d3b,a+.15,2.55,m,.30,.43,d-.19);
 c('brass trim',0xc9a068,a+.12,2.331,m,.27,.032,d-.30);
 c('warm shop edge light',0xffe1ad,a+.29,2.29,m,.095,.036,d-.45,true);
 const fascia=sign?.(group,title,a-.010,2.56,m,3.20,'#654d3b');
 if(fascia?.rotation){fascia.rotation.y=-Math.PI/2;fascia.scale.y=.48;fascia.name='KHH 2F shop · '+title;}
 for(const [z,yaw,label] of [[r+.58,0,'免稅小舖 →'],[l-.58,Math.PI,'← 免稅小舖']]){
  const plate=sign?.(group,label,a-.86,2.47,z,1.56,'#674d3b');
  if(plate?.rotation){plate.rotation.y=yaw;plate.scale.y=.66;}
 }
 for(const z of [l+1.40,m,r-1.40])c('recessed shop light',0xffedcf,5.82,2.697,z,1.12,.045,.21,true,lid);
 c('spill of light by entrance',0xe5d8bb,a-.48,.005,m,.75,.004,d-.8);
 const colours=[0xb77761,0x497969,0xd6ac5f,0x607b91,0xe8c896,0x82686e],back=fixtures[0];
 c('back shelf lining',0x836650,b-.09,1.10,back.z,.11,2.20,back.d,false,backdrop);
 for(const y of [.20,.66,1.13,1.61]){
  c('open oak shelf',0xcbaa83,back.x,y,back.z,back.w,.075,back.d);
  c('warm shelf strip',0xf9dfaa,back.x-.29,y-.037,back.z,.036,.029,back.d-.22,true);
  for(let k=0;k<13;k++){
   const z=l+.48+k*.60+(k%3)*.026;
   const h=.13+(k%4)*.047,w=.19+(k%3)*.037;
   c('boxed display',colours[(k+Math.round(y*10))%colours.length],back.x-.04,y+.037+h/2,z,w,h,.26+(k%3)*.038);
   if(k%2)c('paper package label',0xf2dfba,back.x-.045-w/2,y+.059+h/2,z,.008,.044,.105);
  }
 }
 for(const [i,p] of fixtures.slice(1).entries()){
  const h=i?.52:.80;
  c(i?'low merchandise stand':'checkout frontage',i?0xb88f67:0x80604b,p.x,h/2,p.z,p.w,h,p.d);
  c('stone display top',0xf8e6cd,p.x,h,p.z,p.w,.070,p.d);
  if(i)for(let k=0;k<5;k++)c('gift box',colours[k],p.x-.12+(k%2)*.23,h+.14,p.z-.36+k*.17,.20,.18,.16);
  else c('register terminal',0x3b4850,p.x+.27,h+.15,p.z,.25,.21,.31);
 }
 return {view(eye){
  lid.visible=eye.y<2.68&&eye.x<b+.15&&eye.z>=l-.5&&eye.z<=r+.5;
  backdrop.visible=eye.x<b+.034;
 }};
}
