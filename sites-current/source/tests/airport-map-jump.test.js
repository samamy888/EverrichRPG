import test from 'node:test';
import assert from 'node:assert/strict';
import {airportMapJump} from '../airport-map-jump.js';
import {renderTpeFloorplan} from '../airports/taoyuan-floorplan.js';
import {renderKhhFloorplan} from '../airports/kaohsiung-floorplan.js';
import {renderHeadquartersDirectory} from '../headquarters-ui.js';

test('only playable destinations in the same registered region can be reached by map',()=>{
 for(const [from,to] of [['plaza','t1hall'],['t2hall','north'],['khh-curb','khh-domestic'],['khh-pickup','khh-checkin'],['hq-street','hq-7f'],['hq-rooftop','hq-street']]){
  assert.deepEqual(airportMapJump({from,to}),{destination:to,allowed:true,notice:null});
 }
 for(const [from,to] of [['plaza','khh-curb'],['khh-curb','hq-street'],['hq-1f','t2hall'],['starter-island','plaza'],['plaza','starter-island'],['plaza','unknown'],['khh-curb','khh-curb']]){
  const result=airportMapJump({from,to});
  assert.equal(result.allowed,false);
  assert.ok(result.notice);
 }
});

test('formal-mode checks and one-way story routes still block map jumps',()=>{
 assert.equal(airportMapJump({from:'khh-checkin',to:'khh-east',state:{gameplayMode:'formal'}}).allowed,false);
 assert.equal(airportMapJump({from:'khh-checkin',to:'khh-east',state:{gameplayMode:'debug'}}).allowed,true);
 assert.equal(airportMapJump({from:'t2hall',to:'gateWalk',state:{gameplayMode:'formal',tpeJourney:'screened'}}).allowed,false);
 assert.equal(airportMapJump({from:'t2hall',to:'gateWalk',state:{gameplayMode:'formal',tpeJourney:'cleared'}}).allowed,true);
 assert.equal(airportMapJump({from:'khh-checkin',to:'khh-arrival-corridor'}).allowed,false);
 assert.equal(airportMapJump({from:'khh-baggage-claim',to:'khh-arrival'}).allowed,false);
 assert.equal(airportMapJump({from:'tpe-baggage-1f',to:'plaza',state:{tpeJourney:'admitted'}}).allowed,false);
 assert.equal(airportMapJump({from:'tpe-baggage-1f',to:'tpe-meet-1f',state:{tpeJourney:'claimed'}}).allowed,true);
 assert.equal(airportMapJump({from:'terminal',to:'forest'}).allowed,false);
});

const all=(n,p)=>[...(p(n)?[n]:[]),...n.children.flatMap(c=>all(c,p))];
const doc={createElement(tag){return this.createElementNS('',tag)},createElementNS(_ns,tag){
 return {tag,children:[],attrs:{},dataset:{},handlers:{},classList:{add(){}},append(...nodes){this.children.push(...nodes);},replaceChildren(...nodes){this.children=nodes;},
  insertBefore(a,b){this.children=this.children.filter(c=>c!==a);this.children.splice(this.children.indexOf(b),0,a);},
  querySelector(s){const m=s.match(/^\[([^=]+)="([^"]+)"\]$/);return m?all(this,n=>n.attrs[m[1]]===m[2])[0]:null;},
  setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,v){this.handlers[k]=v;}};
}};
const click={preventDefault(){},stopPropagation(){}};
test('direct Taoyuan map selection still works without duplicate buttons; locked areas cannot be selected',()=>{
 const hits=[],onTravel=id=>hits.push(id);
 const tpe=renderTpeFloorplan(doc,{current:'plaza',title:id=>id,onTravel,travelStatus:to=>airportMapJump({from:'plaza',to,state:{gameplayMode:'formal'}})});
 all(tpe,n=>n.attrs['data-area']==='t2hall')[0].handlers.click(click);
 assert.equal(all(tpe,n=>n.attrs['data-jump']).length,0);
 assert.equal(all(tpe,n=>n.attrs['data-terminal']==='traffic').length,0);
 assert.equal(all(tpe,n=>n.attrs['data-area']==='gateWalk')[0].handlers.click,undefined);
 all(tpe,n=>n.attrs['data-terminal']==='T1')[0].handlers.click();
 all(tpe,n=>n.attrs['data-area']==='t1hall')[0].handlers.keydown({...click,key:'Enter'});
 const khh=renderKhhFloorplan(doc,{current:'khh-curb',onTravel,travelStatus:to=>airportMapJump({from:'khh-curb',to,state:{gameplayMode:'formal'}})});
 all(khh,n=>n.tag==='button'&&n.attrs['data-zone']==='khh-checkin')[0].handlers.click();
 assert.equal(all(khh,n=>n.tag==='button'&&n.attrs['data-zone']==='khh-east')[0].disabled,true);
 const hq=renderHeadquartersDirectory(doc,{current:'hq-1f',onTravel});
 all(hq,n=>n.dataset.hqFloor==='hq-rooftop')[0].handlers.click();
 assert.deepEqual(hits,['t2hall','t1hall','khh-checkin','hq-rooftop']);
});
