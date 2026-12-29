import {defineTerminalSpace} from '../engine/terminal-space.js';
export const t1Control='tpe-t1-departure-control';
export const t1ControlBounds=Object.freeze({minX:-14,maxX:14,minZ:-15,maxZ:15});
const p=(id,x,z,footX,footZ,h)=>({id,x,z,npcFoot:{x:footX,z:footZ},h,radius:1.63});
const f=(id,x,z,width,depth)=>({id,x,z,width,depth,height:.08,y:-.087,color:0xdadbd3,kind:'floor',collision:false});
const shoulder=(x,z,width,depth)=>({x,z,width,depth,render:false,kind:'void'});
// The game uses authored flared shoulders at the public-map junction,
// retaining the existing branch centre, doorway and saved room bounds.
export const t1StemSections=Object.freeze([-1,1].flatMap(dir=>Array.from({length:8},(_,i)=>{
 const d=9+i*.75,w=6.2+(7-i)*.76;
 return Object.freeze({dir,z:dir*(d+.375),depth:.75,left:5.8-w/2,right:5.8+w/2,width:w});
})));
export const t1ControlOutline=Object.freeze([
 {x:-14,z:-9},{x:t1StemSections[0].left,z:-9},
 ...t1StemSections.filter(s=>s.dir<0).flatMap(s=>[{x:s.left,z:s.z+.375},{x:s.left,z:s.z-.375}]),
 ...t1StemSections.filter(s=>s.dir<0).reverse().flatMap(s=>[{x:s.right,z:s.z-.375},{x:s.right,z:s.z+.375}]),
 {x:14,z:-9},{x:14,z:9},
 ...t1StemSections.filter(s=>s.dir>0).flatMap(s=>[{x:s.right,z:s.z-.375},{x:s.right,z:s.z+.375}]),
 ...t1StemSections.filter(s=>s.dir>0).reverse().flatMap(s=>[{x:s.left,z:s.z+.375},{x:s.left,z:s.z-.375}]),
 {x:-14,z:9}
].map(Object.freeze));
const display=(id,x,z,width,depth,color)=>({id,x,z,width,depth,height:.92,color,kind:'fixture'});
const b=t1ControlBounds;
const branch=(id,to,dir)=>({id,to,axis:'z',dir,edge:dir<0?b.minZ+.16:b.maxZ-.16,center:5.8,kind:'door',width:1.3});
const toHall=(center,i)=>({id:'down-'+i,to:'t1hall',axis:'x',dir:-1,edge:b.minX+.16,center,kind:'lift',
 pair:'t1-boarding-'+i,escalator:true,width:.78,fromFloor:'3F',toFloor:'1F',label:'1F 報到大廳'});
// Public route and orientation from handoff map. Geometry, fixtures and game
// checkpoint interaction are stylized; exact dimensions/equipment are not modeled.
export const t1ControlSpace=defineTerminalSpace({
 id:t1Control,floor:'3F',bounds:b,map:{originX:130,originY:126,width:160,height:174},
 solids:[
  f('central floor',0,0,28,18),
  ...t1StemSections.flatMap((s,i)=>[
    f('flared stem '+i,5.8,s.z,s.width,s.depth),
    shoulder((-14+s.left)/2,s.z,s.left+14,s.depth+.002),
    shoulder((14+s.right)/2,s.z,14-s.right,s.depth+.002)
  ]),
  display('game security desk',-7.4,-1.55,4.25,.9,0x829da1),
  display('game passport desk',2.65,-1.55,4.15,.9,0x9691a2),
  display('concourse shop counter',11.45,-3.65,2.55,1.08,0x728b81),
  display('concourse island display',10.9,4.35,2.05,1.15,0xa4a396),
 ],
 fixtures:[
  p('tpe-t1-screen',-7.4,.25,-7.4,-1.05,'一航遊戲安檢'),
  p('tpe-t1-passport',2.65,.25,2.65,-1.05,'一航遊戲證照查驗'),
  {...p('tpe-t1-retail',11.45,-1.78,11.45,-3.05,'一航旅行選物'),mapStoreName:'一航旅行選物',shop:{key:'tpe-t1-travel',title:'一航旅行選物'}},
 ],
 portals:[toHall(3.4,0),toHall(-3.4,1),branch('north-a','t1a',-1),branch('south-b','t1gates',1)],
 paths:[{id:'arriving',x:-12,z:2.7,toX:-7.4,toZ:2.7},{id:'main',x:-7.4,z:2.7,toX:5.8,toZ:2.7},
 {id:'north-a',x:5.8,z:2.7,toX:5.8,toZ:-14.4},{id:'south-b',x:5.8,z:2.7,toX:5.8,toZ:14.4}],
});
