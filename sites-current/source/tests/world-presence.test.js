import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createPresencePopover,presenceBadgeText,worldRosterState} from '../live-player-roster.js';
import {createWorldPresence} from '../world-presence.js';
const who={players:[{name:'我',room:'plaza',self:true},{name:'其他人',room:'khh-east',self:false}],total:64,more:true};
const locationFor=x=>x;
test('global badge uses total, not the local scene or visible list cap',()=>{
 const d=worldRosterState(who,locationFor);
 assert.equal(presenceBadgeText(d),'線上 64 人');
 assert.equal(d.players.length,2);
 assert.equal(presenceBadgeText(worldRosterState({players:[],total:0},locationFor)),'線上 0 人');
});
function makeDoc(){
 const make=()=>({children:[],attrs:{},handlers:{},style:{},
  addEventListener(key,op){this.handlers[key]=op;},focus(){this.focused=true;},
  setAttribute(k,v){this.attrs[k]=v;},append(...nodes){this.children.push(...nodes);},
  replaceChildren(...nodes){this.children=nodes;}});
 return {createElement:make,body:make(),defaultView:{innerWidth:560,innerHeight:500,addEventListener(){}},addEventListener(){}};
}
test('popover opens on global first even after closing in same-scene mode',()=>{
 const doc=makeDoc(),anchor=doc.createElement();
 anchor.getBoundingClientRect=()=>({left:5,bottom:53});
 const pop=createPresencePopover(doc,{anchor,getLocal:()=>({kind:'online',players:[{name:'我',self:true}]}),getWorldState:()=>worldRosterState(who,locationFor)});
 pop.show();
 const [bar,tabs,roster]=doc.body.children[0].children;
 const [world,scene]=tabs.children;
 assert.equal(world.textContent,'全區');
 assert.equal(world.attrs['aria-pressed'],'true');
 assert.equal(roster.children[0].textContent,'線上 64 人 · 全區');
 scene.handlers.click();
 assert.equal(scene.attrs['aria-pressed'],'true');
 assert.equal(roster.children[1].attrs['aria-label'],'同場景線上玩家');
 bar.children[1].handlers.click();pop.show();
 assert.equal(world.attrs['aria-pressed'],'true');
 assert.equal(roster.children[1].attrs['aria-label'],'全區線上玩家');
});
test('one polling source serves the count and list; pauses hidden and respects rate limits',async()=>{
 const tasks=new Map(),updates=[];let inc=0,requests=0,now=0;
 const poll=createWorldPresence({locationFor,onChange:s=>updates.push(s),jitter:()=>0,clock:()=>now,
  fetchRoster:async()=>{requests++;if(requests===2)throw Object.assign(new Error('rate'),{retryAfterMs:24000});return who;},
  wait:(fn,ms)=>(tasks.set(++inc,{fn,ms}),inc),cancel:id=>tasks.delete(id)});
 const run=async delay=>{
  assert.equal(tasks.size,1);const [id,t]=[...tasks.entries()][0];tasks.delete(id);assert.equal(t.ms,delay);now+=delay;t.fn();
  await Promise.resolve();await Promise.resolve();
 };
 poll.setEnabled(true);poll.setEnabled(true);await run(0);
 assert.equal(presenceBadgeText(poll.state()),'線上 64 人');await run(9000);
 assert.equal(poll.state().kind,'offline');
 assert.equal([...tasks.values()][0].ms,24000);
 poll.setVisible(false);assert.equal(tasks.size,0);
 poll.setVisible(true);await run(24000);assert.equal(requests,3);
 poll.setEnabled(false);assert.equal(tasks.size,0);assert.equal(updates.at(-1).kind,'connecting');
});
