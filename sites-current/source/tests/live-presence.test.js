import test from 'node:test';
import assert from 'node:assert/strict';
import {createLivePresence,presenceRoomFor,lerpAngle,shouldJoinPresence} from '../live-presence.js';
import {createSocialClient} from '../social-client.js';
import * as T from 'three/webgpu';
import {createLiveAvatars,dressForPresence} from '../live-player-avatars.js';
import {liveAirportRegistry} from '../airports/registry.js';
import {starterKitFor} from '../starter-kit.js';

test('all registered playable scenes use distinct room IDs, including seven office floors and their street',()=>{
 const ids=liveAirportRegistry.values().filter(x=>x.status==='playable').flatMap(a=>Object.keys(a.rooms));
 const mapped=ids.map(zone=>presenceRoomFor({zone}));
 assert.equal(new Set(mapped).size,ids.length);
 assert.ok(mapped.includes('hq-7f')&&mapped.includes('hq-street')&&mapped.includes('khh-arrival-corridor'));
 for(const zone of ids)assert.ok(presenceRoomFor({zone}));
 assert.notEqual(presenceRoomFor({zone:'sea-expedition-cabin'}),presenceRoomFor({zone:'sea-expedition-cabin',returning:true}));
});
test('a home or guest island never falls back to a public room',()=>{
 const zone='starter-island',uid='AAAAAA222222',host='BBBBBB333333';
 assert.equal(presenceRoomFor({zone}),zone);
 assert.equal(presenceRoomFor({zone,home:true}),null);
 assert.equal(presenceRoomFor({zone,home:true,uid}),'home:'+uid);
 assert.equal(presenceRoomFor({zone,home:true,uid,host}),'home:'+host);
});
test('scene change clears avatars immediately and an old in-flight snapshot cannot draw on the new floor',async()=>{
 let room='hq-1f',visible=true,job=null,pending=null,now=0;
 const views=[],requests=[],leaves=[];
 const api=createLivePresence({
  exchange:data=>{requests.push(data);return new Promise(res=>pending=res);},remove:async()=>leaves.push('left'),
  identify:async()=>({uid:'AAAAAA222222'}),snapshot:()=>({room}),render:peers=>views.push(peers.map(p=>p.id)),
  live:()=>visible,clock:()=>now,schedule:(fn,ms)=>{job={fn,ms};return fn;},cancel:()=>{job=null;}
 });
 const flush=async()=>{for(let i=0;i<10;i++)await Promise.resolve();};
 assert.equal(job,null);
 api.setEnabled(true);job.fn();await flush();assert.deepEqual(requests,[{room:'hq-1f'}]);
 room='hq-2f';api.switchRoom();assert.deepEqual(views.at(-1),[]);
 pending({players:[{id:'old-room'}]});await flush();
 assert.deepEqual(views.at(-1),[]);assert.equal(job.ms,550);
 now+=job.ms;job.fn();await flush();pending({self:'self',players:[{id:'self'},{id:'new-room'}]});await flush();
 assert.deepEqual(views.at(-1),['new-room']);assert.equal(job.ms,550);
 visible=false;api.suspend();assert.equal(job,null);await flush();assert.deepEqual(leaves,['left']);assert.deepEqual(views.at(-1),[]);
 assert.equal(api.state().enabled,true);
});
test('remote wardrobe uses catalog slots, rejects another character’s starter gear, and turns by the shorter arc',()=>{
 const [gear]=starterKitFor('male');const valid=gear.id;
 assert.equal(dressForPresence([valid,'harbor-cap','fake-web-path'],'male')[gear.slot],valid);
 assert.equal(dressForPresence([valid,'harbor-cap'],'female')[gear.slot],undefined);
 assert.equal(dressForPresence(['harbor-cap'],'female').head,'harbor-cap');
 const a=lerpAngle(Math.PI-.09,-Math.PI+.09,.5);
 assert.ok(Math.abs(a-Math.PI)<.00001);
});

test('a real remote C rig follows position and can be removed without leaving a label',()=>{
 const original=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>({measureText:()=>({width:110}),beginPath(){},roundRect(){},fill(){},stroke(){},arc(){},fillText(){}})})};
 try{
  const stage=new T.Group(),avatars=createLiveAvatars(T,stage);
  const remote={id:'remote',name:'測試旅人',look:'female-city',x:1,y:0,z:2,yaw:0,wear:['harbor-cap'],moving:false};
  avatars.sync([remote],{x:0,z:0});
  const actor=stage.children[0].children[0];
  assert.equal(actor.children.length,2);
  assert.equal(actor.children[0].name,'C miniature · female-city');
  assert.equal(actor.children[1].isSprite,true);
  avatars.sync([{...remote,x:2,yaw:Math.PI/2,moving:true}],{x:0,z:0});
  avatars.step(.1);
  assert.ok(actor.position.x>1&&actor.position.x<2);
  assert.ok(actor.rotation.y>0&&actor.rotation.y<Math.PI/2);
  const first=actor.position.x-1;
  avatars.sync([{...remote,x:2,yaw:Math.PI/2,moving:true}],{x:0,z:0});
  const x=actor.position.x;
  avatars.step(.1);
  assert.ok(Math.abs(actor.position.x-x-first)<1e-9,'duplicate samples do not restart the segment');
  avatars.step(1);
  assert.equal(actor.position.x,2);
  avatars.sync([{...remote,x:40}],{x:0,z:0});
  assert.equal(actor.position.x,40,'physical discontinuities never interpolate across the scene');
  avatars.clear();
  assert.equal(stage.children[0].children.length,0);
 }finally{globalThis.document=original;}
});

test('a playable profile automatically joins; an uncreated profile or unavailable 3D never announces presence',()=>{
 for(const phase of ['training','departing','settled']){
  assert.equal(shouldJoinPresence(phase,'WebGPU'),true);
  assert.equal(shouldJoinPresence(phase,'WebGL 2'),true);
  assert.equal(shouldJoinPresence(phase,'unavailable'),false);
 }
 assert.equal(shouldJoinPresence('new','WebGPU'),false);
 assert.equal(shouldJoinPresence(undefined,'WebGL 2'),false);
});

test('minimizing keeps presence, publishes an idle heartbeat, and resumes quickly',async()=>{
 let job=null,now=0;
 const packets=[],leaves=[],views=[];
 const api=createLivePresence({
  exchange:async data=>{packets.push(data);return {players:[{id:'other'}]};},
  remove:async()=>leaves.push('left'),identify:async()=>({uid:'AAAAAA222222'}),
  snapshot:()=>({room:'hq-1f',moving:true}),render:(peers,result)=>views.push({peers,result}),
  clock:()=>now,schedule:(fn,ms)=>{job={fn,ms};return fn;},cancel:()=>{job=null;}
 });
 const run=async()=>{now+=job.ms;job.fn();for(let i=0;i<10;i++)await Promise.resolve();};
 api.setEnabled(true);await run();assert.equal(job.ms,550);
 api.setBackground(true);assert.equal(job.ms,550);await run();assert.equal(job.ms,6000);
 assert.deepEqual(packets.at(-1),{room:'hq-1f',moving:false,background:true});
 assert.deepEqual(leaves,[]);assert.equal(views.at(-1).peers[0].id,'other');
 api.setBackground(false);assert.equal(job.ms,550);await run();assert.equal(job.ms,550);
 assert.deepEqual(packets.at(-1),{room:'hq-1f',moving:true});
 api.suspend();assert.deepEqual(leaves,['left']);
});

test('429 from either app or edge observes Retry-After and survives tab and room events',async()=>{
 let now=0,job,room='hq-1f',attempt=0;
 const packets=[],views=[];
 const social=createSocialClient({storage:()=>({getItem:()=>null}),request:async(_path,options)=>{
  packets.push({t:now,...JSON.parse(options.body)});
  attempt++;
  if(attempt===2)return new Response('Too many requests',{status:429,headers:{'Retry-After':'3'}});
  if(attempt===3)return Response.json({error:'presence_rate_limit'},{status:429});
  return Response.json({players:[{id:'peer'}]});
 }});
 const live=createLivePresence({exchange:social.presence,remove:async()=>{},identify:async()=>({}),snapshot:()=>({room}),render:(p,r)=>views.push({p,r}),
  clock:()=>now,random:()=>0,schedule:(fn,ms)=>{job={fn,ms};return fn;},cancel:()=>{job=null;}});
 const run=async()=>{const next=job;now+=next.ms;next.fn();for(let i=0;i<24;i++)await Promise.resolve();await new Promise(setImmediate);};
 live.setEnabled(true);await run();
 assert.equal(views.at(-1).p[0].id,'peer');
 await run();assert.equal(job.ms,3000);assert.equal(views.at(-1).p[0].id,'peer');
 live.setBackground(true);live.setBackground(false);live.resume();
 room='hq-2f';live.switchRoom();assert.equal(job.ms,3000);
 await run();assert.equal(packets.at(-1).room,'hq-2f');assert.equal(job.ms,2000);
 await run();assert.equal(job.ms,550);assert.equal(views.at(-1).p[0].id,'peer');
 assert.deepEqual(packets.map(p=>p.t),[0,550,3550,5550]);
});
