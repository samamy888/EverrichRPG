import { atriumRidePoint } from './atrium.js';
// Fictional, compressed player route. References explain real places, not
// travel directions. No area depends on access to a real restricted place.
const defs={
 plaza:['航站前廣場','TPE / ARRIVALS','從入口走進報到大廳，或到車站換航廈','旅客入口與接駁意象',['t2hall','transfer']],
 t2hall:['二航報到大廳','T2 / CHECK-IN','看航班牌、領紀念章，再選擇逛二航或去轉乘','二航報到大廳・區域示意',['plaza','transfer','atrium']],
 atrium:['二航挑高中庭','T2 / ATRIUM','往右逛免稅街，或搭電扶梯到上層看看','藍色採光頂・鋼桁架・瀑布牆',['t2hall','terminal','atriumDeck']],
 atriumDeck:['二航中庭上層','T2 / ATRIUM DECK','沿著玻璃欄杆看中庭，從左側搭電扶梯下樓','挑空上層・遊戲縮尺',['atrium']],
 transfer:['航廈轉乘站','T1 · T2 / SKYTRAIN','上電車可在第一航廈和第二航廈之間移動','公共交通意象・遊戲接駁',['t1hall','t2hall','plaza']],
 t1hall:['一航出境大廳','T1 / DEPARTURE','沿屋架走向 A／B 候機區，或返回電車','第一航廈・高挑開放大廳',['transfer','t1gates']],
 t1gates:['一航 A／B 候機區','T1 / GATES A · B','繞著玻璃窗走，在候機座椅休息','A、B 區概念場景・非逐門復刻',['t1hall']],
 garden:['二航 4F 空中花園','T2 / SKY GARDEN','沿植栽繞一圈，可從另一側回到 3F 候機區','4F 綠意休息區・樓梯位置暫估',['terminal','gateWalk','observation']],
 observation:['二航 5F 觀景台','T2 / OBSERVATION','走到落地窗前，看一架飛機滑過窗外','5F 觀景台意象・與 4F 分開',['garden']],
 dPier:['二航 D 區候機廊','T2 / GATES D','看窗景、在木石色候機角休息，或繼續往北廊廳','D 區與 D10 材質參考・路線縮短',['gateWalk','north']],
 north:['三航北廊廳','T3 / NORTH CONCOURSE','參觀已開放的北廊廳意象，主體航廈只展示預告','北廊廳已啟用・三航主體不開放',['dPier']]
};
export const airportWorld=Object.fromEntries(Object.entries(defs).map(([id,[title,tag,objective,subtitle,links]])=>[id,{title,tag,objective,subtitle,links}]));
export const extraBounds=Object.fromEntries(Object.keys(defs).map(id=>[id,{minX:-10.2,maxX:10.2,minZ:-5.35,maxZ:5.35}]));
extraBounds.atrium={minX:-11.5,maxX:11.5,minZ:-5.65,maxZ:5.65};
extraBounds.atriumDeck={minX:-2.02,maxX:9.62,minZ:-5.49,maxZ:-2.92};
export const extraArrival=Object.freeze({x:0,z:3.0});
const nameOf=id=>airportWorld[id]?.title||({terminal:'二航免稅街',gateWalk:'二航 C 區候機走廊'}[id]||id);
export const linksFor=(id,previous=false)=>id==='terminal'?[previous?'t2hall':'atrium','garden','gateWalk']:id==='t2hall'&&previous?['plaza','transfer','terminal']:id==='gateWalk'?['terminal','garden','dPier']:airportWorld[id]?.links||[];
export function poiFor(id,previous=false){
 if(id==='atrium')return [
  {x:-8.45,z:.30,h:'往二航報到大廳',id:'travel',target:'t2hall'},
  {x:8.30,z:.30,h:'往免稅街・香氛櫃',id:'travel',target:'terminal'},
  {...atriumRidePoint.atrium,h:'搭電扶梯上樓',id:'escalator',target:'atriumDeck'}
 ];
 if(id==='atriumDeck')return [{...atriumRidePoint.atriumDeck,h:'搭電扶梯回中庭',id:'escalator',target:'atrium'}];
 const exits=linksFor(id,previous).map((target,i)=>({x:[-7.4,0,7.4][i],z:-2.3,h:'往'+nameOf(target),id:'travel',target}));
 const landmark=({plaza:['service','看看接駁資訊'],t2hall:['stamp','領旅客紀念章'],transfer:['train','上電車'],t1hall:['board','看出境資訊牌'],t1gates:['lounge','坐下休息'],garden:['lounge','到花園座位休息'],observation:['look','走到觀景窗前'],dPier:['lounge','在候機椅休息'],north:['future','查看主體航廈預告']})[id];
 if(landmark)exits.push({x:0,z:.0,id:landmark[0],h:landmark[1]});
 return exits;
}
export function buildAirportZone(id,{g,scene,T,box,sphere,disc,cone,sign,person,legacyArt=true,previousArt=false,refined=false}){
 const row=airportWorld[id];const palette={
  plaza:[0xc7d0d3,0x3a626e,0x9caeb2],t2hall:[0xc0d5df,0x33526f,0x657f9a],transfer:[0x9bbabd,0x264b60,0x58a8ab],
  t1hall:[0xddd8c6,0x526a75,0xa49687],t1gates:[0xc1c8bd,0x426270,0x7b9b84],garden:[0xb9c3a0,0x416a59,0x89a66b],
  observation:[0x9cb8c6,0x4383a0,0x83b9ce],dPier:[0xb4c2bf,0x3f5c62,0x7d8f86],north:[0xd9e4e5,0x53879b,0x88afc1]
 };
 const [floor,bg,trim]=palette[id];scene.background=new T.Color(bg);scene.fog=null;
 box(g,0x526771,0,-.39,0,22,.66,12);
 for(let x=-10;x<=10;x+=2)for(let z=-5;z<=5;z+=2){
  const c=new T.Color(floor).multiplyScalar(((x+z)%4===1)?1:.92);
  box(g,c.getHex(),x,-.047,z,1.982,.094,1.981);
 }
 // Waterfall glass and wayfinding frame.
 for(let i=0;i<=10;i++){
  const x=-10+i*2;
  box(g,trim,x,1.59,-5.58,.16,3.18,.18);
  if(i<10&&legacyArt)box(g,id==='plaza'?0x83aab8:0x7db2c1,x+1,1.65,-5.69,1.88,3.15,.12);
 }
 box(g,trim,0,3.27,-5.62,20.25,.16,.38);
 for(const [i,target] of linksFor(id,previousArt).entries()){
  const x=[-7.4,0,7.4][i];box(g,0x527675,x,.027,-2.25,2.4,.055,1.15);
  box(g,0x2b5760,x-1.0,1.06,-2.82,.11,2.12,.11);box(g,0x2b5760,x+1,1.06,-2.82,.11,2.12,.11);
  sign(g,refined&&target==='t1gates'?'往一航 B 區':nameOf(target),x,2.07,-2.78,3.65);
 }
 function planter(x,z,variant=0){
  box(g,variant?0x686969:0x9b8062,x,.26,z,1.36,.52,1.02);
  sphere(g,0x6e9d75,x,.91,z,1.04,1.25,.86);
  sphere(g,0xa1b387,x+.32,1.05,z+.13,.68,.68,.65);
 }
 function bench(x,z,c=0x5d817a){
  for(let i=-1;i<=1;i++){
   box(g,c,x+i*.77,.43,z,.70,.28,.66);box(g,c,x+i*.77,.71,z-.26,.70,.56,.16);box(g,0x5d6261,x+i*.77,.16,z,.56,.26,.52);
  }
 }
 function plane(x,z){
  const p=new T.Group();p.position.set(x,.25,z);p.rotation.y=.85;g.add(p);
  sphere(p,0xe5eef0,0,.47,0,.8,.67,5.28);sphere(p,0x416778,0,.62,1.94,.51,.22,.64);
  const w=box(p,0xd0e3e6,0,.35,-.28,4.88,.11,.73);w.rotation.y=.17;
  sphere(p,0x84acb8,-1.13,.27,.13,.42,.42,.70);sphere(p,0x84acb8,1.13,.27,.13,.42,.42,.70);
  box(p,0x488f96,0,.88,-1.87,.13,.82,.68);
 }
 function counter(x,z,accent,number){
  box(g,0x627780,x,.45,z,1.36,.88,1.04);box(g,accent,x,.92,z,1.44,.17,1.11);
  box(g,0x243d48,x,1.15,z-.18,.55,.34,.14);sign(g,number,x,1.70,z+.03,1.02);
 }
 switch(id){
 case 'plaza':
  if(legacyArt){box(g,0x667c83,0,.03,4.8,22,.09,2.1);for(let i=0;i<9;i++)box(g,0xfbe3a4,-9+2.22*i,.096,4.81,.85,.02,.08);}
  for(const x of [-9,9])planter(x,1.84);
  sign(g,'抵達桃園機場',0,2.83,-4.94,5.4);bench(2.4,1.27);
  break;
 case 't2hall':
  for(let i=0;i<6;i++)counter(i*1.47-3.69,-4.25,(legacyArt?0x9f86d2:0x678ea5),String(i+11));
  for(let i=0;i<16;i++)box(g,(legacyArt?[0x77a9cf,0xb2b7e4]:[0xa7c8d4,0xe1e8d8])[i%2],(i-7.5)*1.18,3.78,-5.05,.94,.105,.96,true);
  sign(g,'出境報到 DEPARTURES',0,3.54,-4.97,5.8);break;
 case 't1hall':
  for(const x of [-8.7,-3.1,3.1,8.7]){
   box(g,0xe8e2d2,x,1.9,-4.8,.41,3.77,.40);
   const a=box(g,0xede8d9,x-.34,3.53,-4.77,.16,1.22,.15);a.rotation.z=.61;
   const b=box(g,0xe9e7de,x+.34,3.53,-4.77,.16,1.22,.15);b.rotation.z=-.61;
  }
  for(let i=0;i<4;i++)counter(-2.45+i*1.60,-4.22,0xd9b895,'ABCD'[i]);sign(g,'第一航廈・出境',0,3.48,-4.96,4.7);break;
 case 'transfer':
  box(g,0x496576,0,.22,-4.36,15.65,.41,1.77);
  box(g,0xe4eeeb,0,1.07,-4.36,15.6,1.67,1.61);box(g,0x2b6d75,0,.77,-3.52,15.61,.16,.04);
  for(let i=0;i<8;i++)box(g,0x4c7f92,i*1.8-6.24,1.40,-3.54,1.4,.53,.018);
  sign(g,'T1 ↔ T2  航廈電車',0,2.88,-4.52,5.1);break;
 case 't1gates':
  sign(g,'A 區・B 區',0,3.59,-5.18,4.5);
  for(const x of [-6,0,6]){bench(x,-3.85,0x61898a);bench(x,1.35,0x6e8c79);}break;
 case 'garden':
  box(g,0xb49b74,0,.012,0,10.6,.052,6.75);
  for(const x of [-4.5,4.5])for(const z of [-3.5,0,3.4])planter(x,z);
  for(const x of [-2,2]){disc(g,0xd3b387,x,.84,-.62,.84,.09,.84);disc(g,0x5e7172,x,.41,-.62,.11,.82,.11);bench(x,1.0,0x718569);}
  sign(g,'SKY GARDEN',0,3.28,-4.59,4.45,'#34564a');break;
 case 'observation':
  for(let x=-8;x<=8;x+=4)bench(x,-3.36,0x6b9caf);
  box(g,0x54717c,0,-.09,-8.05,32,.08,5.95);plane(-1.0,-7.5);sign(g,'5F・觀景台',0,3.18,-4.77,4.28);planter(6.4,1.23);
  break;
 case 'dPier':
  box(g,0x947857,0,.045,-3.88,20,.09,2.28);
  for(const x of [-5.7,0,5.7]){bench(x,-3.52,0x426c5e);box(g,0xb79774,x,.06,-2.89,2.8,.085,.37);}
  for(let i=0;i<6;i++)box(g,0xbde7e9,i*3.3-8.25,3.7,-4.55,2.1,.08,.19,true);
  sign(g,'D 區・候機廊',0,3.22,-4.85,4.28,'#2e514b');break;
 case 'north':
  for(let i=0;i<20;i++){
   const x=i-9.5;box(g,0xe6efed,x,3.83+Math.sin(i*.31)*.22,-4.87,.71,.38,.69);
   box(g,0xc7e8e9,x,3.58+Math.sin(i*.31)*.22,-4.86,.49,.05,.49,true);
  }
  for(const x of [-5.4,5.4]){bench(x,1.2,0x638b98);planter(x,-4.14,1);}
  sign(g,'第三航廈・北廊廳',0,3.11,-4.72,4.62);break;
 }
}
