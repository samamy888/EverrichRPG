import {tpeTerminalTransferPoints,tpeBoardingOptions} from './taoyuan-terminal-ride.js';
import {tpeMrtPlatform,tpeMrtBounds,tpeMrtSpawn,tpeA12,tpeA13} from './taoyuan-transport.js';
import {walk,wait} from '../engine/crowd-model.js';
// Compressed playable motif; not the exact A12 or A13 platform.
export function dressTpeMrt({g,box,sign,id}){
 const here=tpeMrtPlatform(id),next=tpeBoardingOptions(id)[0];
 if(!here||!next)return;
 const c=(...args)=>box(g,...args);
 c(0x667584,0,.053,-4.52,20.4,.11,1.64);
 for(const z of [-4.17,-4.84])c(0x91a3a9,0,.123,z,20.2,.052,.081);
 for(let i=0;i<22;i++)c(0x414d58,-9.76+i*.925,.098,-4.49,.15,.054,1.17);
 c(0xe9ebeb,0,1.34,-4.55,16.2,2.10,1.78).name='TPE · Airport MRT body';
 c(0x536581,0,2.29,-4.51,16.12,.19,1.80);
 c(0x76539b,0,.92,-3.63,16.12,.27,.12);
 c(0x8a6bb2,0,.70,-3.62,16.12,.085,.10);
 for(let i=0;i<8;i++){
  const x=-7.10+i*2.03;
  c(0x476479,x,1.60,-3.593,1.49,.64,.055);
  c(0x6a849a,x,1.58,-3.559,1.34,.53,.052);
 }
 for(const x of [-4.78,0,4.78]){
  c(0xc4c9ca,x,1.37,-3.53,1.08,1.74,.11);
  c(0x658299,x-.25,1.66,-3.462,.33,.58,.050);
  c(0x658299,x+.25,1.66,-3.462,.33,.58,.050);
  c(0x626476,x,1.31,-3.427,.035,1.63,.041);
 }
 c(0x8b969c,0,.06,-2.95,20.41,.12,1.08);
 c(0xe1b84c,0,.136,-2.53,19.3,.028,.086,true);
 for(let i=0;i<15;i++)c(0xbebbb3,-9.01+i*1.285,.125,-2.35,.95,.031,.055);
 for(const x of [-5.29,5.29])sign(g,here.station+'　'+here.name,x,2.96,-3.41,4.02,'#533d76');
 for(const p of tpeTerminalTransferPoints[id]){
  c(0x62507b,p.x,.024,p.z,1.45,.018,.63).name='TPE · MRT boarding marker';
  sign(g,'往 '+next.station,p.x,1.11,p.z-.46,1.31,'#533d76');
 }
 sign(g,'桃園機場捷運　'+here.station,0,3.42,-4.44,4.73,'#49386b');
}
// Outer waiting pockets and rear walkway leave the train markers, spawn,
// central landing and all side-door approaches clear (game-scale layout).
const platformCrowd=()=>Object.freeze([
 walk(-8.1,3.18,-5.9,3.18,1),walk(5.65,3.7,8.05,3.7,2),
 wait(-8.3,-1.34,Math.PI,1),wait(8.3,-1.34,Math.PI,2)
].map(Object.freeze));
const platform=id=>{
 const here=tpeMrtPlatform(id),other=tpeBoardingOptions(id)[0];
 return Object.freeze({template:'terminal',title:here.station+' '+here.name+'月台',
  tag:here.station+' / AIRPORT MRT',subtitle:'搭機捷往 '+other.station+' '+other.name,
  bounds:tpeMrtBounds,spawn:tpeMrtSpawn,style:{roof:false,rearWall:false,floor:0xa1a9af,sky:0x8297a8},
  blocks:[],crowd:platformCrowd(),points:tpeTerminalTransferPoints[id],decorate:dressTpeMrt});
};
export const tpeMrtRooms=Object.freeze({[tpeA12]:platform(tpeA12),[tpeA13]:platform(tpeA13)});
