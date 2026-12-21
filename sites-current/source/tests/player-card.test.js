import test from 'node:test';
import assert from 'node:assert/strict';
import {nearestOnlineAvatar,preferOnlinePlayer,makePlayerCard} from '../player-card.js';
import {npcRingAnchor} from '../engine/npc-focus-ring.js';

test('nearby player follows the displayed character, with one focus target and no wall or floor crossover',()=>{
 const live={name:'海風旅人',node:{position:{x:1,y:0,z:0}}};
 const models=new Map([['a',live],['up',{name:'樓上',node:{position:{x:0,y:3,z:0}}}],['far',{name:'遠',node:{position:{x:3,y:0,z:0}}}]]);
 const position={x:0,z:0};
 const peer=nearestOnlineAvatar(models,position,()=>false);
 assert.equal(peer.id,'a');
 assert.equal(nearestOnlineAvatar(models,position,x=>x>.2&&x<.8),null);
 const only=preferOnlinePlayer(null,peer,position);assert.equal(only.id,'online-player-card');
 assert.deepEqual(npcRingAnchor(only),peer);
 const closeNpc={id:'khh-help',x:.9,z:0};
 assert.equal(preferOnlinePlayer(closeNpc,peer,position),closeNpc);
 live.node.position.x=2.3;
 assert.equal(nearestOnlineAvatar(models,position,()=>false),null);
});

test('the name card renders player-authored text as text, not HTML',()=>{
 const doc={createElement:tag=>({tag,children:[],append(...nodes){this.children.push(...nodes)}})};
 const card=makePlayerCard(doc,{uid:'AAAAAA222222',signature:'<b>看海</b>'});
 assert.deepEqual(card.children.map(i=>[i.tag,i.textContent]),[
  ['dt','UID'],['dd','AAAAAA222222'],['dt','個性簽名'],['dd','<b>看海</b>'],
 ]);
});

test('pointing at a close friend wins against an overlapping traveler without hiding a nearer NPC straight ahead',()=>{
 const here={x:0,z:0};
 const friend={id:'a',name:'旅人',x:0,z:.64,floorY:2};
 const npc={id:'traveler-talk',traveler:{name:'旅客',x:.08,z:.52}};
 assert.equal(preferOnlinePlayer(npc,friend,here,0).id,'online-player-card');
 const ahead={id:'khh-help',x:0,z:.31};
 assert.equal(preferOnlinePlayer(ahead,{...friend,x:0,z:-.55},here,0),ahead);
 const map=new Map([['a',{name:'旅人',node:{position:{x:0,y:2,z:1}}}]]);
 assert.equal(nearestOnlineAvatar(map,here,()=>false,0,0),null);
 assert.equal(nearestOnlineAvatar(map,here,(x,z)=>z>.48&&z<.52,2,0),null);
 assert.equal(nearestOnlineAvatar(map,here,()=>false,2,0).id,'a');
});

test('the same peer selected for E interaction places the actual Three light ring at their displayed feet',async()=>{
 const {createNpcFocusRing}=await import('../engine/npc-focus-ring.js');
 const {hudAction}=await import('../hud-actions.js');
 const T=await import('three/webgpu');
 const player={x:0,z:0}, avatar={id:'x',name:'阿海',x:0,z:.6,floorY:2.3};
 const selected=preferOnlinePlayer({x:0,z:-.5},avatar,player,0);
 const ring=createNpcFocusRing(T);
 ring.update(npcRingAnchor(selected),0,true);
 assert.equal(hudAction(selected),'互動');
 assert.equal(ring.group.visible,true);
 assert.equal(ring.group.position.x,0);assert.equal(ring.group.position.z,.6);assert.ok(Math.abs(ring.group.position.y-2.325)<1e-10);
 ring.update(null,1,true);
 assert.equal(ring.group.visible,false);
});
