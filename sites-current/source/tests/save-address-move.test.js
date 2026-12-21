import test from 'node:test';
import assert from 'node:assert/strict';
import {moveLink,receiveMove,saveKey,oldOrigin,newOrigin,cleanSave} from '../public/save-move-format.mjs';
const target={pathname:'/airport-rpg-webgpu.html',search:'?zone=khh-arrival-corridor',hash:'#map'};
const sample={coins:124,gameplayMode:'formal',appearance:'female-long',khhMirrorReward:true,wardrobeOwned:['tide-satchel'],outfit:{bag:'tide-satchel'},journey:{flight:'boarded',errand:'delivered'},expedition:{stage:'island',runs:1},unrelated:'do not move'};
const raw=JSON.stringify(sample);
test('old URL with no save redirects to same path query and hash',()=>{
 assert.equal(moveLink(target,null).href,newOrigin+'/airport-rpg-webgpu.html?zone=khh-arrival-corridor#map');
 assert.equal(moveLink({pathname:'//other.example/stuff'},null).origin,newOrigin);
});
test('prior browser save moves locally without a network query and preserves the requested scene',()=>{
 const link=moveLink(target,raw),storage=new Map();
 const box={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
 assert.equal(link.search,'');
 assert.ok(link.hash.startsWith('#move='));
 assert.equal(receiveMove(link.hash,oldOrigin+'/foo',box).href,newOrigin+'/airport-rpg-webgpu.html?zone=khh-arrival-corridor#map');
 assert.deepEqual(JSON.parse(storage.get(saveKey)),cleanSave(raw));
 assert.equal(JSON.parse(storage.get(saveKey)).unrelated,undefined);
});
test('migration never overwrites a new save and ignores untrusted referrers',()=>{
 const link=moveLink(target,raw);let writes=0;
 const box={getItem:()=>raw,setItem:()=>writes++};
 receiveMove(link.hash,oldOrigin,box);
 assert.equal(receiveMove(link.hash,'https://example.com/',box).href,newOrigin+'/');
 assert.equal(writes,0);
});
