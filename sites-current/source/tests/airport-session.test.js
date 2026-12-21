import test from 'node:test';
import assert from 'node:assert/strict';
import {createAirportSession} from '../engine/airport-session.js';
import {createAirportRegistry} from '../engine/airport-registry.js';
import {createOrderedProgress} from '../engine/ordered-progress.js';
import {airportSession,liveAirportRegistry} from '../airports/registry.js';
import {tpeBaggageHall,tpeMeetingHall} from '../airports/taoyuan-journey.js';
test('one route engine preserves airport-specific rules across walk, map and launch',()=>{
 const state={gameplayMode:'formal',journey:{flight:'new'},tpeJourney:'pass'};
 for(const via of ['walk','map','url']){
  assert.equal(airportSession.route({to:'khh-east',state,via}).destination,'khh-checkin');
  assert.equal(airportSession.route({to:'gateWalk',state,via}).destination,'t2hall');
  assert.equal(airportSession.route({to:'gateWalk',state:{...state,gameplayMode:'debug'},via}).allowed,true);
 }
 const bag=airportSession.route({from:tpeBaggageHall,to:tpeMeetingHall,state:{tpeJourney:'admitted'}});
 assert.equal(bag.allowed,false);assert.equal(bag.destination,tpeBaggageHall);assert.match(bag.notice,/領行李/);
 assert.equal(airportSession.changeMode('gateWalk','debug','formal',state).relocateTo,'t2hall');
 assert.equal(airportSession.changeMode('khh-east','debug','formal',state).relocateTo,'khh-departure');
 assert.equal(airportSession.resume({startAirport:'tpe',tpeJourney:'admitted'},{fallback:'plaza'}),tpeBaggageHall);
 assert.equal(airportSession.resume({startAirport:'tpe',tpeJourney:'admitted'},{requested:'t2hall',fallback:'t2hall'}),'t2hall');
 assert.ok(airportSession.markers('t2hall',{tpeJourney:'new'}).some(p=>p.id==='tpe-game-checkin'));
 assert.ok(airportSession.mapLinks('plaza',['transfer']).includes(tpeMeetingHall));
});
test('a new airport can add its own route and checkpoint without editing the controller',()=>{
 const create=(id,passenger)=>({id,status:'playable',entryZone:id+'-curb',rooms:{[id+'-curb']:{title:'入口'},[id+'-gate']:{title:'候機'}},map:{stations:[[id+'-curb'],[id+'-gate']]},passenger});
 const a=create('sample',{normalize:s=>({samplePass:s.samplePass===true}),
  route:({to,state})=>!state.samplePass&&to==='sample-gate'?'sample-curb':to,
  markers:(id,state)=>id==='sample-curb'&&!state.samplePass?[{id:'find-pass',kind:'offer'}]:[]});
 const bad=create('other',{route:()=> 'sample-gate'});
 const locked={id:'locked',status:'planned',rooms:{'locked-demo':{title:'未開放'}}};
 const runtime=createAirportSession(createAirportRegistry([a,bad,locked]));
 assert.equal(runtime.route({to:'sample-gate',state:{}}).destination,'sample-curb');
 assert.equal(runtime.route({to:'sample-gate',state:{samplePass:true}}).allowed,true);
 assert.equal(runtime.route({to:'other-gate',state:{samplePass:true}}).destination,'other-curb');
 assert.equal(runtime.route({to:'locked-demo',from:'sample-curb'}).allowed,false);
 assert.ok(runtime.markers('sample-curb',{}).length);
 assert.equal(runtime.normalize({samplePass:1}).samplePass,false);
 assert.equal(liveAirportRegistry.owner('tpe-meet-1f').airport.passenger.hint('tpe-meet-1f',{tpeJourney:'complete'}).includes('完成'),true);
 assert.throws(()=>createAirportRegistry([{...a,passenger:{route:false}}]),/Invalid passenger adapter/);
});
test('ordered journey transitions reject repeats and invalid jumps',()=>{
 const flow=createOrderedProgress(['start','has-pass','done'],{take:['start','has-pass'],leave:['has-pass','done']});
 assert.equal(flow.advance('start','leave'),'start');
 assert.equal(flow.advance('has-pass','leave'),'done');
 assert.equal(flow.advance('done','take'),'done');
 assert.equal(flow.read('unrecognized'),'start');
 assert.throws(()=>createOrderedProgress(['a','b'],{reverse:['b','a']}),/Invalid journey transition/);
});

test('airport task actions carry only the allowed step and do not mutate the incoming save',()=>{
 const state={tpeJourney:'pass',coins:60};
 const task=airportSession.interaction('tpe-departure-checkpoint',{id:'tpe-game-screen',h:'安檢引導'},state);
 assert.equal(task.action.label,'完成遊戲安檢');
 assert.deepEqual(task.action.patch,{tpeJourney:'screened'});
 assert.equal(state.tpeJourney,'pass');
 assert.equal(airportSession.interaction('gateWalk',{id:'tpe-game-board',h:'遊戲登機門'},state).action,null);
 assert.equal(airportSession.interaction('gateWalk',{id:'tpe-game-board',h:'遊戲登機門'},{tpeJourney:'boarded'}).action.destination,'tpe-arrival-2f');
 assert.equal(airportSession.interaction('khh-east',{id:'tpe-game-board',h:'遊戲登機門'},state),null);
});
