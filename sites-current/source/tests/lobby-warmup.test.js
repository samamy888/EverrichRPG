import test from 'node:test';
import assert from 'node:assert/strict';
import {createLobbyWarmup,safeWarmupPaths,warmupPolicy,warmupRevision} from '../public/portal/lobby-warmup.mjs';
const revision=warmupRevision,manifest={revision,airportCore:['/assets/airport-ABCD123.css','/assets/airport-ZYXW321.js'],knowledgeCore:['/portal/flight.css?v='+revision,'/portal/flight.mjs?v='+revision,'/portal/security-bank.mjs?v='+revision]};
test('network and device guardrails prevent excessive preloading',()=>{
 assert.equal(warmupPolicy({connection:{saveData:true}}),'off');
 assert.equal(warmupPolicy({connection:{effectiveType:'2g'}}),'off');
 assert.equal(warmupPolicy({connection:{effectiveType:'3g'}}),'light');
 assert.equal(warmupPolicy({pointerCoarse:true}),'light');
 assert.equal(warmupPolicy({deviceMemory:2}),'light');
 assert.equal(warmupPolicy({connection:{effectiveType:'4g'},deviceMemory:8}),'full');
});
test('preload allowlist accepts current built files only, never APIs, credentials or external URLs',()=>{
 const bad={...manifest,airportCore:[...manifest.airportCore,'/api/auth/status','https://example.com/a.js','/assets/../a.js'],knowledgeCore:[...manifest.knowledgeCore,'/api/flight/rooms','/portal/flight.mjs?v='+String(Number(revision)-1),'/portal/flight.mjs?v='+revision+'&bad=1']};
 assert.deepEqual(safeWarmupPaths(bad),{airport:manifest.airportCore,knowledge:manifest.knowledgeCore});
 assert.deepEqual(safeWarmupPaths({...bad,revision:String(Number(revision)-1)}),{airport:[],knowledge:[]});
});
function fakeFetcher(){
 const calls=[];let active=0,maxActive=0;
 return {calls,peak:()=>maxActive,fetcher:async(path,opts)=>{
  calls.push({path,opts});active++;maxActive=Math.max(maxActive,active);
  const finish=()=>{active--};
  return {ok:true,async json(){finish();return manifest},async arrayBuffer(){finish();return new ArrayBuffer(8)}};
 }};
}
test('full mode warms static resources once across concurrent hover and idle requests',async()=>{
 const f=fakeFetcher(),c=createLobbyWarmup({fetcher:f.fetcher});
 await Promise.all([c.warm('all'),c.warm('airport'),c.warm('knowledge')]);
 assert.equal(f.calls.length,6);assert.equal(f.peak(),1);
 for(const call of f.calls)assert.equal(call.opts.priority,'low');
});
test('light mode skips heavy airport JS, off mode sends no request, hidden tab skips work',async()=>{
 const f=fakeFetcher();await createLobbyWarmup({fetcher:f.fetcher,policy:'light'}).warm('all');
 assert.deepEqual(f.calls.map(c=>c.path),['/portal/warmup-manifest.json?v='+revision,manifest.knowledgeCore[0],manifest.knowledgeCore[1],manifest.airportCore[0]]);
 const g=fakeFetcher();await createLobbyWarmup({fetcher:g.fetcher,policy:'off'}).warm('all');await createLobbyWarmup({fetcher:g.fetcher,visible:()=>false}).warm('all');assert.equal(g.calls.length,0);
});
