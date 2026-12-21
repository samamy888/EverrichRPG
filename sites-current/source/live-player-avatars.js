import {makeCFigurine,cLookIds} from './c-figurine.js';
import {setCToonPlayer} from './c-toon.js';
import {newWalkCycle,updateWalkCycle,C_WALK_STRIDE} from './chibi-rig.js';
import {wardrobeItem} from './paper-doll.js';
import {lerpAngle} from './live-presence.js';
import {nearestOnlineAvatar} from './player-card.js';

export function dressForPresence(wear,look){
 const outfit={starterKit:true};
 for(const id of (Array.isArray(wear)?wear:[]).slice(0,7)){
  const item=typeof id==='string'?wardrobeItem(id):null;
  if(item&&(!item.starter||item.look===look))outfit[item.slot]=id;
 }
 return outfit;
}
const maxAvatars=8;
export function createLiveAvatars(T,parent,clock=()=>performance.now()){
 const group=new T.Group();group.name='線上旅人';parent.add(group);
 const models=new Map();
 function makeLabel(name){
  const cv=document.createElement('canvas');cv.width=352;cv.height=64;
  const cx=cv.getContext('2d');
  cx.font='600 23px sans-serif';
  const w=Math.min(348,Math.ceil(cx.measureText(name).width)+46);
  const x=(352-w)*.5;
  cx.fillStyle='#123650';cx.beginPath();
  cx.roundRect(x,6,w,50,12);cx.fill();
  cx.strokeStyle='#85d9f6';cx.lineWidth=2;cx.stroke();
  cx.fillStyle='#8fe5ff';cx.beginPath();cx.arc(x+16,31,4,0,2*Math.PI);cx.fill();
  cx.fillStyle='#fff';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(name,184,31,Math.max(20,w-42));
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
  const sprite=new T.Sprite(new T.SpriteMaterial({map:tex,toneMapped:false,transparent:true,depthWrite:false}));
  sprite.position.y=1.81;sprite.scale.set(2.55,.46,1);
  return sprite;
 }
 function dispose(m){
  m.node.removeFromParent();
  const mats=new Set(),geo=new Set(),textures=new Set();
  m.node.traverse(o=>{
   if(o.geometry&&!o.isSprite)geo.add(o.geometry);
   for(const mat of (Array.isArray(o.material)?o.material:[o.material])){
    if(!mat)continue;mats.add(mat);
    if(mat.map)textures.add(mat.map);
   }
  });
  for(const list of [textures,mats,geo])for(const item of list)item.dispose();
 }
 function clear(){for(const m of models.values())dispose(m);models.clear();}
 function sync(peers,from){
  const now=clock();
  const list=peers.filter(p=>typeof p.id==='string'&&typeof p.name==='string'&&[p.x,p.y,p.z,p.yaw].every(Number.isFinite))
   .sort((a,b)=>rank(a)-rank(b)).slice(0,maxAvatars);
  function rank(p){return Math.hypot(p.x-from.x,p.z-from.z)-(models.has(p.id)?1.8:0);}
  const keep=new Set(list.map(p=>p.id));
  for(const [id,m] of models)if(!keep.has(id)){dispose(m);models.delete(id);}
  for(const p of list){
   const look=cLookIds.includes(p.look)?p.look:'male';
   const name=[...p.name.replace(/\p{C}/gu,'')].slice(0,12).join('')||'旅人';
   let m=models.get(p.id);
   if(m&&(m.look!==look||m.name!==name)){dispose(m);models.delete(p.id);m=null;}
   if(!m){
    const rig=makeCFigurine(T,look);setCToonPlayer(rig.root);
    const node=new T.Group();node.position.set(p.x,p.y,p.z);node.rotation.y=p.yaw;
    node.add(rig.root,makeLabel(name));group.add(node);
    m={rig,node,gait:newWalkCycle(),name,look,appearance:null,target:p,segment:null,receivedAt:now};
    models.set(p.id,m);
   }
   const outfit=dressForPresence(p.wear,look),key=JSON.stringify(outfit);
   if(key!==m.appearance){m.rig.dress(outfit);m.appearance=key;}
   const {node,target}=m;
   if(p.x!==target.x||p.y!==target.y||p.z!==target.z||p.yaw!==target.yaw){
    const {x,y,z}=node.position;
    if(Math.hypot(p.x-x,p.z-z)>9||Math.abs(p.y-y)>3){
     node.position.set(p.x,p.y,p.z);node.rotation.y=p.yaw;m.segment=null;
    }else{
     // Move steadily between samples instead of rushing toward each packet,
     // slowing almost to a stop, then jumping forward again.
     const duration=Math.max(.46,Math.min(.88,(now-m.receivedAt)/1000||.55));
     m.segment={x,y,z,yaw:node.rotation.y,duration,elapsed:0};
    }
    m.receivedAt=now;
   }
   m.target=p;
  }
 }
 function step(dt,reduced=false){
  for(const m of models.values()){
   const {node,target,rig,gait,segment}=m;
   let distance=0;
   if(segment){
    const {x,z}=node.position;
    segment.elapsed+=dt;
    const blend=Math.min(1,segment.elapsed/segment.duration);
    node.position.set(segment.x+(target.x-segment.x)*blend,segment.y+(target.y-segment.y)*blend,segment.z+(target.z-segment.z)*blend);
    node.rotation.y=lerpAngle(segment.yaw,target.yaw,blend);
    distance=Math.hypot(node.position.x-x,node.position.z-z);
    if(blend===1)m.segment=null;
   }
   updateWalkCycle(gait,distance,dt,reduced,C_WALK_STRIDE);
   rig.pose(gait);
  }
 }
 return {sync,step,clear,nearby:(position,blocked,floorY,yaw)=>nearestOnlineAvatar(models,position,blocked,floorY,yaw)};
}
