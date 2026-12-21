import {walk,wait} from '../engine/crowd-model.js';
// An original luggage hall, compressed and intentionally not a facility map.
export const khhBaggage='khh-baggage-claim';
export const khhBaggageBounds=Object.freeze({minX:-12.5,maxX:12.5,minZ:-8.64,maxZ:8.3});
export const khhBaggageExit=-8.41;
const centers=[-6.05,6.05], beltZ=-.7, beltWidth=7.45,beltDepth=3.17;
const block=(x,z,w,d)=>({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
export const khhBaggageRoom=Object.freeze({
 title:'高雄 1F 行李提領大廳',tag:'1F ARRIVALS / BAGGAGE CLAIM',template:'terminal',bounds:khhBaggageBounds,
 spawn:{x:0,z:5.65,yaw:Math.PI},style:{roof:false,rearWall:false,clearHeight:3.82,sky:0xc8dae0},bareFloor:true,alignDoor:true,
 decorate:dressKhhBaggage,
 subtitle:'入境旅客區 · 行李轉盤與等候線',
 objective:'看完行李，直走到迎客大廳。出口不能折返',
 referenceNote:'銀邊黑色轉盤、黃色編號牌、紅色等候線和方格燈取材自畫面；轉盤編號、配置與尺寸皆為遊戲設計。',
 blocks:[...centers.map(x=>block(x,beltZ,beltWidth,beltDepth)),...centers.map(x=>block(x,-4.45,.6,.6)),
  block(-6.9,-8.38,10.17,.43),block(7.15,-8.38,10.36,.43)],
 points:centers.map((x,i)=>({x,z:1.70,h:'查看 '+(i?'B':'A')+' 號行李轉盤',id:'notice',radius:1.04,
  body:'一件件行李隨輸送帶繞過來。可以沿紅線等行李，或往前方出口走到公共迎客大廳。'})),
 crowd:[wait(-6.0,2.44,Math.PI,1),wait(6.35,2.42,Math.PI,2),wait(-9.0,-3.3,0,2),wait(8.3,-3.3,0,1),
  walk(-9.9,3.71,10.7,3.71,1),walk(10,-5.54,-9.8,-5.54,2)],
});
export function dressKhhBaggage({T,g,box,disc,sign,own}){
 const roof=new T.Group(),far=new T.Group(),side=new T.Group();g.add(roof,far,side);
 roof.name='1F baggage · square ceiling lights';far.name='1F baggage · public exit facade';
 const c=(...a)=>box(g,...a),r=(...a)=>box(roof,...a),d=(...a)=>disc(g,...a);
 const floor=c(0xe8e4d8,0,-.025,-.12,25.30,.05,17.30);
 floor.material=own(floor.material.clone());floor.material.roughness=.43;
 for(let x=-12;x<=12;x+=1.5)c(0xcfcfc4,x,.002,-.12,.012,.004,17.05);
 for(let z=-8.0;z<8.2;z+=1.49)c(0xcfcfc4,0,.002,z,25.1,.004,.012);
 for(const x of [-6,6])r(0xf0f0e8,x,3.94,-.13,13.0,.18,17.30);
 for(let x=-11.6;x<12;x+=1.45)for(let z=-7.55;z<8;z+=1.65){
  r(0xdaddd7,x,3.835,z,1.432,.047,1.632);
  if((Math.round((x+11.6)/1.45)+Math.round((z+7.55)/1.65))%2===0)r(0xffffed,x,3.79,z,.53,.034,.52,true);
 }
 const baggage=[];
 for(const [i,x] of centers.entries()){
  const key=i?'B':'A';
  d(0x9a5861,x,.004,beltZ,beltWidth+1.9,.011,beltDepth+1.65).name='Baggage '+key+' · red waiting line';
  d(0x9ca2a0,x,.019,beltZ,beltWidth+1.73,.020,beltDepth+1.48);
  d(0x3a474e,x,.247,beltZ,beltWidth-.055,.45,beltDepth-.055);
  d(0xafb7b8,x,.48,beltZ,beltWidth,.12,beltDepth).name='Baggage '+key+' · silver bumper';
  d(0x313e47,x,.548,beltZ,beltWidth-.14,.04,beltDepth-.10).name='Baggage '+key+' · black conveyor';
  d(0x748992,x,.67,beltZ,beltWidth-1.7,.20,beltDepth-1.38);
  d(0xadbec1,x,.775,beltZ,beltWidth-1.81,.035,beltDepth-1.50);
  for(let s=0;s<48;s++){
   const a=s*Math.PI/24,l=c(0x4d5b61,x+Math.cos(a)*3.24,.58,beltZ+Math.sin(a)*1.18,.25,.016,.031);
   l.rotation.y=-Math.atan2(Math.sin(a),Math.cos(a));
  }
  for(let j=0;j<5;j++){
   const q=new T.Group();q.name='Baggage '+key+' · moving suitcase';g.add(q);
   const tone=[0x2c5b74,0x9d555f,0x596277,0x59998d,0xbd8e57][(j+i)%5];
   box(q,tone,0,.145,0,.39,.28,.23);
   box(q,0x44545a,0,.301,0,.17,.041,.064);
   for(const k of [-.108,.108])box(q,0xd1c7a9,k,.148,.118,.025,.19,.018);
   baggage.push({q,x,phase:j/5+i*.17});
  }
  c(0x655c5b,x,1.91,-4.45,.60,3.83,.60);
  c(0x929a95,x,.17,-4.45,.70,.34,.70);
  const panel=sign(g,key+'  行李轉盤',x,2.82,-4.11,2.53,'#9a6b15');
  panel.name='Baggage '+key+' · yellow carousel number';
 }
 const fc=(...a)=>box(far,...a);
 fc(0xe1e3d8,-6.92,1.84,-8.57,10.20,3.71,.285);fc(0xe1e3d8,7.15,1.84,-8.57,10.50,3.71,.285);
 fc(0x657e85,.25,2.99,-8.39,3.63,.40,.29);
 for(const x of [-1.54,2.04])fc(0x738d92,x,1.31,-8.39,.18,2.74,.27);
 sign(g,'公共迎客大廳',.25,3.28,-8.08,3.37,'#245b6d');
 sign(g,'行李提領  BAGGAGE CLAIM',0,3.38,4.5,4.24,'#1c485e');
 c(0x7ea5a9,.25,.010,-7.46,3.49,.018,1.80);
 c(0x95b9b5,.25,-.040,-9.30,3.45,.080,1.95);
 c(0xd1e2db,.25,1.42,-10.36,3.48,2.96,.18);
 for(const x of [-1.38,1.88])c(0xdce4dd,x,1.44,-9.39,.22,2.87,1.82);
 c(0xfff9ea,.25,2.80,-9.95,2.84,.062,.22,true);
 for(const s of [-1,1])box(side,0xe4e6de,s*12.63,1.93,-.15,.26,3.85,17.30);
 function animate(t){for(const {q,x,phase} of baggage){
  const a=(phase+t*.050)*Math.PI*2;q.position.set(x+Math.cos(a)*3.23,.591,beltZ+Math.sin(a)*1.17);q.rotation.y=-a;
 }}
 animate(0);
 return {animate,view(_p,camera){roof.visible=camera.y<3.74;far.visible=camera.z>-8.4;side.visible=Math.abs(camera.x)<12.55;}};

}
