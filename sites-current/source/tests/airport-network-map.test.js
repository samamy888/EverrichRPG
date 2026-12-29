import test from 'node:test';
import assert from 'node:assert/strict';
import {airportMapSelection,renderAirportNetwork} from '../airport-network-map.js';
import {createAirportRegistry} from '../engine/airport-registry.js';
import {taxiChoices} from '../island-home.js';
import {taoyuanAirport,liveAirportRegistry} from '../airports/registry.js';
import {renderWorldMap} from '../world-map.js';

const element=tag=>({tag,style:{},attrs:{},kids:[],handlers:{},classList:{add(){}},append(...v){this.kids.push(...v);},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,v){this.handlers[k]=v;}});
const doc={createElement:element,createElementNS:(_,tag)=>element(tag)};
function find(node,predicate){
 if(predicate(node))return node;
 for(const c of node.kids){const hit=find(c,predicate);if(hit)return hit;}
}
const alternate=createAirportRegistry([taoyuanAirport,{...liveAirportRegistry.airport('khh'),status:'planned',entryZone:null,rooms:{},doors:{},map:null}]);
test('live KHH enters its own scene; unknown IDs cannot',()=>{
 assert.deepEqual(airportMapSelection('khh','tpe'),{kind:'enter-airport',airport:'khh',zone:'khh-curb'});
 assert.deepEqual(airportMapSelection('toString','tpe'),{kind:'locked'});
 assert.deepEqual(airportMapSelection('tpe','tpe'),{kind:'terminal-map',airport:'tpe'});
 assert.equal(airportMapSelection('tpe','khh').zone,'plaza');
});
test('top level has two keyboard-friendly airport buttons and announces undeveloped status',()=>{
 const selection=[];
 const map=renderAirportNetwork(doc,{current:'tpe',registry:alternate,onSelect:s=>selection.push(s)});
 const tpe=find(map,e=>e.attrs['data-airport']==='tpe'),khh=find(map,e=>e.attrs['data-airport']==='khh');
 assert.equal(tpe.tag,'button');assert.equal(khh.tag,'button');
 khh.handlers.click();
 assert.equal(selection.length,0);
 const live=find(map,e=>e.attrs['aria-live']==='polite');
 assert.equal(live.kids[0].textContent,'高雄機場');
 assert.equal(live.kids[1].textContent,'未開發');
 tpe.handlers.click();
 assert.deepEqual(selection,[{kind:'terminal-map',airport:'tpe'}]);
});
test('terminal map offers zoom-out without triggering local fast travel',()=>{
 let out=0,local=0;
 const m=renderWorldMap(doc,{current:'plaza',title:id=>id,linksFor:()=>[],forestKnown:false,onZoomOut:()=>out++,onTravel:()=>local++});
 const button=find(m,e=>e.className==='wm-zoom-out');button.handlers.click();
 assert.equal(out,1);assert.equal(local,0);
 assert.ok(find(m,e=>e.attrs['data-zone']==='atrium'));
 assert.equal(find(m,e=>e.attrs['data-zone']==='terminal'),undefined);
});

test('only the seven EVERRICH Group airport locations are mapped and all five undeveloped entries are locked',()=>{
 const codes=['TPE','TSA','KHH','HUN','MZG','KNH','RMQ'];
 const airports=liveAirportRegistry.values().filter(a=>a.kind!=='landmark');
 assert.deepEqual(airports.map(a=>a.code).sort(),codes.sort());
 assert.equal(airports.filter(a=>a.status==='playable').length,2);
 const selected=[];
 const map=renderAirportNetwork(doc,{current:'tpe',onSelect:a=>selected.push(a)});
 for(const a of airports){
  const pin=find(map,e=>e.attrs['data-airport']===a.id),row=find(map,e=>e.attrs['data-airport-row']===a.id);
  assert.ok(pin&&row);
  if(a.status==='planned'){
   assert.equal(a.entryZone,undefined);
   assert.equal(Object.keys(a.rooms).length,0);
   assert.match(pin.attrs['aria-label'],/未開發/);
   assert.equal(row.kids.at(-1).textContent,'未開發');
   assert.deepEqual(airportMapSelection(a.id,'tpe'),{kind:'locked'});
   pin.handlers.click();row.handlers.click();assert.equal(selected.length,0);
  }
 }
 assert.ok(find(map,e=>e.textContent==='2 座可探索 · 5 座未開發'));
 assert.deepEqual(airports.filter(a=>a.group==='離島').map(a=>a.code).sort(),['KNH','MZG']);
 for(const id of ['cyi','tnn','ttt','hcn','lzn','mfk','wot','cmj','gni','kyd']){
  assert.equal(find(map,e=>e.attrs['data-airport']===id||e.attrs['data-airport-row']===id),undefined);
  assert.deepEqual(airportMapSelection(id,'tpe'),{kind:'locked'});
 }
});

test('Neihu headquarters and other airports show directions, not teleport actions',()=>{
 const selected=[];
 const map=renderAirportNetwork(doc,{current:'tpe',onSelect:a=>selected.push(a)});
 const pin=find(map,e=>e.attrs['data-landmark']==='everrich-hq');
 const row=find(map,e=>e.attrs['data-landmark-row']==='everrich-hq');
 assert.ok(pin&&row);
 assert.equal(pin.attrs['data-airport'],undefined);
 assert.equal(liveAirportRegistry.airport('everrich-hq').kind,'landmark');
 const info=find(map,e=>e.attrs['aria-live']==='polite');
 const exterior=find(map,e=>e.className==='network-hq-exterior');
 assert.equal(exterior.hidden,true);
 for(const button of [pin,row]){
  button.handlers.click();
  assert.equal(info.kids[0].textContent,'昇恆昌總部');
  assert.equal(info.kids[1].textContent,'可探索');
  assert.match(info.kids[2].textContent,/新湖二路 289 號/);
  assert.equal(exterior.hidden,false);
  assert.match(find(exterior,e=>e.tag==='a').href,/pano=FsARAkwRfvIuNgNc2cfs1Q/);
 }
 assert.equal(selected.length,0);
 assert.equal(find(exterior,e=>e.className==='network-hq-enter'),undefined);
 assert.ok(info.kids[2].textContent.length>0);
 find(map,e=>e.attrs['data-airport']==='khh').handlers.click();
 assert.equal(selected.length,0);
 assert.ok(info.kids[2].textContent.length>0);
 find(map,e=>e.attrs['data-airport']==='tsa').handlers.click();
 assert.equal(info.kids[0].textContent,'臺北松山機場');
 assert.equal(exterior.hidden,true);
});

test('taxi map selects allowed destinations and both island controls without opening the normal map',()=>{
 const choices=taxiChoices('plaza'),selected=[];
 const map=renderAirportNetwork(doc,{current:'tpe',onSelect:()=>assert.fail('normal map action from taxi'),taxi:{choices,homeName:'初始之島',onDestination:d=>selected.push(d.id),onIslands:()=>selected.push('friends')}});
 const home=find(map,n=>n.attrs['data-taxi-island']==='home'),friends=find(map,n=>n.attrs['data-taxi-island']==='friends');
 home.handlers.click();friends.handlers.click();
 find(map,n=>n.attrs['data-airport']==='khh').handlers.click();
 find(map,n=>n.attrs['data-landmark']==='everrich-hq').handlers.click();
 find(map,n=>n.attrs['data-airport']==='rmq').handlers.click();
 assert.equal(find(map,n=>n.attrs['data-airport']==='tpe').disabled,true);
 assert.deepEqual(selected,['starter-island','friends','khh-curb','hq-street']);
 const island=renderAirportNetwork(doc,{current:'starter',taxi:{choices:taxiChoices('starter-island'),onDestination(){},onIslands(){}}});
 assert.equal(find(island,n=>n.attrs['data-taxi-island']==='home').disabled,true);
});

test('world-map controls can travel directly to public entrances or home without exposing island visits',()=>{
 const chosen=[];
 const choices=[{id:'khh-curb',area:'khh'},{id:'hq-street',area:'everrich-hq'},{id:'starter-island',area:'starter-island'}];
 const map=renderAirportNetwork(doc,{current:'tpe',quickTravel:{choices,homeName:'家',onDestination:d=>chosen.push(d.id)}});
 find(map,e=>e.attrs['data-airport']==='khh').handlers.click();
 find(map,e=>e.attrs['data-landmark']==='everrich-hq').handlers.click();
 find(map,e=>e.attrs['data-taxi-island']==='home').handlers.click();
 find(map,e=>e.attrs['data-airport']==='rmq').handlers.click();
 assert.deepEqual(chosen,['khh-curb','hq-street','starter-island']);
 assert.equal(find(map,e=>e.attrs['data-taxi-island']==='friends'),undefined);
 assert.ok(find(map,e=>e.textContent==='可傳送的據點'));
});
