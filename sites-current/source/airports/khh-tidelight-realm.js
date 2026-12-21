// Original game fantasy, not a physical or operational airport space.
export const khhTidelightRealm='khh-tidelight-realm';
export const khhTidelightRewardName='潮光貝';
export const arrivalMirror=Object.freeze({x:-10.65,z:2.70,radius:.85,id:'khh-mirror-entry',h:'查看角落的潮光鏡'});
export const arrivalMirrorReturn=Object.freeze({x:-10.53,z:2.70,yaw:Math.PI/2});
export const arrivalMirrorBlock=Object.freeze({minX:-12.04,maxX:-11.52,minZ:1.78,maxZ:3.62});
const bounds=Object.freeze({minX:-7.60,maxX:7.60,minZ:-9,maxZ:8.25});
const spawn=Object.freeze({x:0,z:6.65,yaw:Math.PI});
const returnPoint=Object.freeze({x:0,z:7.29,id:'khh-mirror-return',radius:1.26,h:'碰觸潮光鏡，返回 1F'});
export const newKhhMirrorMob=(claimed=false)=>({x:0,z:-3.85,hp:claimed?0:3,flash:0});
export const grantKhhTidelight=value=>value===true?{changed:false,coins:0}:{changed:true,coins:30};
function mirror({T,g,box,disc,sign},x,z,yaw,caption){
 const m=new T.Group();m.name='KHH FANTASY · 潮光鏡';m.position.set(x,0,z);m.rotation.y=yaw;g.add(m);
 box(m,0x59756e,0,.085,-.06,1.86,.17,.47);
 box(m,0x365f69,0,1.09,.02,1.72,1.92,.115);
 for(const side of [-1,1])box(m,0xc6bb83,side*.81,1.04,.095,.054,1.89,.052);
 for(const [x,y,z,w,d,c] of [[0,1.87,.086,1.71,1.24,0x728d7f],[0,1.47,.114,1.48,1.56,0x60a8aa],[-.19,1.4,.143,.72,.87,0x8dc8b9],[.24,1.63,.164,.25,.25,0xeaf0bd]]){
  disc(m,c,x,y,z,w,.025,d,true).rotation.x=Math.PI/2;
 }
 sign(m,caption,0,2.64,.13,1.75,'#235d63').scale.y=.66;
}
export const dressArrivalMirror=ctx=>mirror(ctx,-11.82,arrivalMirror.z,Math.PI/2,'潮光鏡');
export function buildKhhMirrorEnemy({T,g,disc,sphere,box}){
 const body=new T.Group();body.name='KHH FANTASY · 珠潮靈';g.add(body);body.visible=false;
 disc(body,0x2f5969,0,.027,0,1.46,.025,1.10);
 const bob=new T.Group();body.add(bob);
 sphere(bob,0x4e9894,0,.53,0,1.25,.85,1.06);
 sphere(bob,0x679d93,0,.78,-.11,1.17,.50,.92);
 for(const side of [-1,1]){
  sphere(bob,0x75bdad,side*.68,.55,.22,.42,.35,.63).rotation.y=side*.58;
  sphere(bob,0x3a6474,side*.205,.69,.46,.155,.163,.12);
  sphere(bob,0xffeca4,side*.207,.715,.523,.084,.089,.041,true);
 }
 box(bob,0xb5dec9,0,1.04,-.08,.26,.26,.26,true).rotation.z=Math.PI/4;
 return {body,bob};
}
function dressTidelightRoom(ctx){
 const {T,g,box,disc,sphere,sign,own,texture}=ctx;
 const water=texture(768,1024,(a,w,h)=>{
  const grad=a.createLinearGradient(0,0,w,h);grad.addColorStop(0,'#307487');grad.addColorStop(.52,'#3c6e82');grad.addColorStop(1,'#6aa6a8');
  a.fillStyle=grad;a.fillRect(0,0,w,h);
  for(let i=0;i<34;i++){const y=i*61%h;a.beginPath();a.moveTo(0,y);a.bezierCurveTo(w*.31,y-25,w*.62,y+28,w,y-7);a.lineWidth=i%5?1.25:2.8;a.strokeStyle=i%5?'#78aca89e':'#a5d4c499';a.stroke();}
 });
 const shallows=new T.Mesh(own(new T.PlaneGeometry(48,50)),own(new T.MeshStandardMaterial({map:water,roughness:.83})));
 shallows.name='KHH FANTASY · blue shallows';shallows.rotation.x=-Math.PI/2;shallows.position.y=.011;g.add(shallows);
 for(let i=0;i<18;i++){
  const z=-8.3+i*.91,w=4.6-Math.abs(i-9)*.16;
  box(g,i%3===0?0xa88762:0x8c765d,0,.031,z,w,.050,.80);
  for(const x of [-w*.38,w*.38])disc(g,0x4d605c,x,.067,z,.055,.021,.055);
 }
 const grove=new T.Group();grove.name='KHH FANTASY · blue mangroves';g.add(grove);
 for(const side of [-1,1])for(let i=0;i<8;i++){
  const x=side*(5.5+(i%3)*.66),z=-8.4+i*2.14,s=i%4;
  box(grove,0x506f69,x,.99,z,.29,1.90+s*.16,.32).rotation.z=side*.13;
  for(let j=0;j<4;j++){
   box(grove,0x597b74,x+(j-1.49)*.25,.33,z+.13,.08,.77,.12).rotation.z=(j-1.48)*.54;
   sphere(grove,[0x39757f,0x458c8f,0x65a39d][(i+j)%3],x+(j-1.5)*.34,2.28+s*.16+(j%2)*.25,z+(j%2)*.35,1.66,.80,1.36);
  }
 }
 const lamps=new T.Group();lamps.name='KHH FANTASY · shoreline lanterns';g.add(lamps);
 for(const side of [-1,1])for(const [i,z] of [-7.2,-4.2,-1.2,1.8,4.8,7.59].entries()){
  const x=side*(i%2===0?2.68:2.94);
  disc(lamps,0x435a59,x,.078,z,.38,.12,.37);box(lamps,0x56645b,x,.47,z,.085,.83,.079);
  box(lamps,0x884f4c,x,.89,z,.33,.065,.33);box(lamps,0xf4ce7c,x,1.025,z,.26,.245,.257,true);
  box(lamps,0x385962,x,1.17,z,.35,.067,.35);disc(lamps,0x92bea8,x,.021,z,.97,.015,.80);
 }
 for(const side of [-1,1])for(let i=0;i<4;i++)sphere(g,0x536f79,side*(.8+i*.86),.23,-9.30,.84+i*.18,.50,.91);
 // Small sea shrine anchors the sightline; the hills are scenery outside the playable area.
 const shrine=new T.Group();shrine.name='KHH FANTASY · moon shrine';g.add(shrine);
 for(const side of [-1,1]){
  const x=side*1.66;
  box(shrine,0x435b62,x,.095,-8.67,.56,.19,.58);
  box(shrine,0x456369,x,1.36,-8.67,.24,2.64,.32);
  box(shrine,0x7d9788,x,2.49,-8.67,.35,.15,.41);
 }
 box(shrine,0x37575d,0,2.71,-8.67,3.93,.25,.48);
 box(shrine,0x5c8981,0,2.885,-8.68,3.48,.11,.41);
 box(shrine,0xbda768,0,2.69,-8.403,3.64,.043,.021,true);
 for(const [i,[x,z,h,w]] of [[-10.8,-15.2,1.4,9],[-6.0,-17.5,2.5,9.4],[1.7,-20,1.5,10],[7.5,-18,2.25,9.6],[15,-16,1.4,11]].entries()){
  sphere(g,[0x395b66,0x42656d,0x57777b][i%3],x,h*.16,z,w,h,4.4);
  sphere(g,0x294e60,x+.52,h*.16,z-.66,w*.64,h*1.28,3.7);
 }
 const moon=disc(g,0xaed4c8,2.2,6.7,-19.7,3.22,.035,3.22,true);
 moon.rotation.x=Math.PI/2;moon.name='KHH FANTASY · tide moon';
 mirror(ctx,0,7.94,Math.PI,'返回 1F');sign(g,'潮光秘境',0,2.26,-8.48,2.92,'#285a68');
}
export const khhTidelightRoom=Object.freeze({
 title:'高雄潮光秘境',tag:'潮光鏡內',template:'terminal',bounds,spawn,points:[returnPoint],blocks:[],crowd:[],
 style:{floor:0x457884,rearWall:false,roof:false,sky:0x4c7383},decorate:dressTidelightRoom,
 subtitle:'虛構潮岸 · 迎客大廳的鏡中異域',objective:'循燈籠探索，入口潮光鏡可回 1F',
 referenceNote:'原創幻想場景，與海風島航程和真實機場空間無關。',
});
