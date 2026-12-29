import test from 'node:test';
import assert from 'node:assert/strict';
import {airportMapJump,mapResumeDestination} from '../airport-map-jump.js';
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

test('terminal map travel ignores journey gates without mutating any progress',()=>{
 const state=Object.freeze({gameplayMode:'formal',tpeJourney:'screened',tpeT1Departure:'new',expedition:Object.freeze({stage:'hall'})});
 for(const [from,to] of [
  ['khh-checkin','khh-east'],['khh-checkin','khh-arrival-corridor'],['khh-baggage-claim','khh-arrival'],
  ['khh-arrival','khh-checkin'],['t2hall','gateWalk'],['t2hall','tpe-arrival-2f'],['t2hall','tpe-baggage-1f'],
  ['tpe-baggage-1f','plaza'],['tpe-t1-meet','t1gates'],['atriumDeck','tpe-public-dining-4f'],['garden','observation'],
 ])assert.deepEqual(airportMapJump({from,to,state}),{allowed:true,destination:to,notice:null});
 assert.equal(state.tpeJourney,'screened');
 assert.equal(state.tpeT1Departure,'new');
 assert.equal(airportMapJump({from:'terminal',to:'forest'}).allowed,false);
 assert.equal(airportMapJump({from:'forest',to:'terminal'}).allowed,false);
});
test('only a still-current, ordinary map arrival can be restored without story gating',()=>{
 assert.equal(mapResumeDestination('tpe-arrival-2f','tpe-arrival-2f'),'tpe-arrival-2f');
 assert.equal(mapResumeDestination('gateWalk','gateWalk'),'gateWalk');
 for(const [saved,marker] of [['t2hall','gateWalk'],['forest','forest'],['void','void'],['t2hall',null]])assert.equal(mapResumeDestination(saved,marker),null);
});

const all=(n,p)=>[...(p(n)?[n]:[]),...n.children.flatMap(c=>all(c,p))];
const doc={createElement(tag){return this.createElementNS('',tag)},createElementNS(_ns,tag){
 return {tag,children:[],attrs:{},dataset:{},handlers:{},classList:{add(){}},append(...nodes){this.children.push(...nodes);},replaceChildren(...nodes){this.children=nodes;},
  insertBefore(a,b){this.children=this.children.filter(c=>c!==a);this.children.splice(this.children.indexOf(b),0,a);},
  querySelector(s){const m=s.match(/^\[([^=]+)="([^"]+)"\]$/);return m?all(this,n=>n.attrs[m[1]]===m[2])[0]:null;},
  setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,v){this.handlers[k]=v;}};
}};
const click={preventDefault(){},stopPropagation(){}};
test('Taoyuan and KHH maps wire public, airside and arrival shapes to travel without duplicate controls',()=>{
 const hits=[],onTravel=id=>hits.push(id);let zoom=0;
 const tpe=renderTpeFloorplan(doc,{current:'plaza',title:id=>id,onTravel,onZoomOut:()=>zoom++,travelStatus:to=>airportMapJump({from:'plaza',to,state:{gameplayMode:'formal'}})});
 const header=tpe.children[0];
 assert.equal(header.children[0].children[1].attrs.id,'terminalMapLocation');
 assert.equal(all(tpe,n=>n.className==='wm-caption').length,0);
 all(tpe,n=>n.className==='wm-zoom-out')[0].handlers.click();
 assert.equal(zoom,1);assert.deepEqual(hits,[]);
 all(tpe,n=>n.attrs['data-area']==='t2hall')[0].handlers.click(click);
 assert.equal(all(tpe,n=>n.attrs['data-jump']).length,0);
 assert.equal(all(tpe,n=>n.attrs['data-terminal']==='traffic').length,0);
 all(tpe,n=>n.attrs['data-area']==='gateWalk')[0].handlers.click(click);
 all(tpe,n=>n.attrs['data-level']==='2F')[0].handlers.click();
 all(tpe,n=>n.attrs['data-area']==='tpe-arrival-2f')[0].handlers.click(click);
 all(tpe,n=>n.attrs['data-terminal']==='T1')[0].handlers.click();
 const checkin=all(tpe,n=>n.attrs['data-area']==='t1hall')[0];
 checkin.handlers.keydown({...click,key:'Enter',repeat:true});
 checkin.handlers.keydown({...click,key:'Enter'});
 const khh=renderKhhFloorplan(doc,{current:'khh-curb',onTravel,travelStatus:to=>airportMapJump({from:'khh-curb',to,state:{gameplayMode:'formal'}})});
 all(khh,n=>n.tag==='button'&&n.attrs['data-zone']==='khh-checkin')[0].handlers.click();
 all(khh,n=>n.tag==='button'&&n.attrs['data-zone']==='khh-east')[0].handlers.click();
 all(khh,n=>n.attrs['data-floor']==='1F')[0].handlers.click();
 all(khh,n=>n.tag==='button'&&n.attrs['data-zone']==='khh-baggage-claim')[0].handlers.click();
 const hq=renderHeadquartersDirectory(doc,{current:'hq-1f',onTravel});
 all(hq,n=>n.dataset.hqFloor==='hq-rooftop')[0].handlers.click();
 assert.deepEqual(hits,['t2hall','gateWalk','tpe-arrival-2f','t1hall','khh-checkin','khh-east','khh-baggage-claim','hq-rooftop']);
});
