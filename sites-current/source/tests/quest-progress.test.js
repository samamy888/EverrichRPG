import test from 'node:test';
import assert from 'node:assert/strict';
import {questLogEntries,renderQuestLog} from '../quest-log.js';
import {advanceTpeJourney,tpeStates} from '../airports/taoyuan-journey.js';
import {expeditionEvent,expeditionStages} from '../airports/sea-expedition.js';
test('Taoyuan trip exposes real step numbers and reaches full progress only after meeting hall handoff',()=>{
 let tpeJourney='new';
 for(const [i,event] of ['checkin','screen','passport','board','return','admit','bag','meet'].entries()){
  const old=tpeJourney;tpeJourney=advanceTpeJourney(tpeJourney,event);assert.notEqual(old,tpeJourney);
  const list=questLogEntries({tpeJourney}),last=i===7;
  assert.equal(tpeJourney,tpeStates[i+1]);
  assert.deepEqual((last?list.completed:list.active)[0].progress,{done:i+1,total:8,step:last?null:i+2});
 }
});
test('repeat flights reset active progress without changing completed expedition history',()=>{
 let expedition={stage:'ready',runs:1};
 for(const [i,event] of ['board','landIsland','defeat','boardReturn','landKhh','descend','exitClaim','redeem'].entries()){
  expedition=expeditionEvent(expedition,event).value;
  const {active,completed}=questLogEntries({expedition});
  assert.deepEqual(completed[0].progress,{done:8,total:8,step:null});
  if(i<7){
   assert.equal(expedition.stage,expeditionStages[i+1]);
   assert.match(active[0].title,/第 2 趟/);
   assert.deepEqual(active[0].progress,{done:i+1,total:8,step:i+2});
  }else{assert.equal(expedition.runs,2);assert.equal(active.length,0);}
 }
});
test('starter pickup and luggage tag count accepting and turning in as two steps',()=>{
 for(const [isDone,starterPractice,errand] of [[false,32,'carrying'],[true,96,'delivered']]){
  const rows=questLogEntries({starterPractice,journey:{errand}});
  const assertions=isDone?{done:2,total:2,step:null}:{done:1,total:2,step:2};
  assert.deepEqual(rows[isDone?'completed':'active'].map(q=>q.progress),[assertions,assertions]);
 }
});
test('rendered tabs expose numeric progress without implying the pending step is complete',()=>{
 const node=tag=>({tag,children:[],attr:{},events:{},append(...c){this.children.push(...c)},replaceChildren(...c){this.children=c},setAttribute(k,v){this.attr[k]=v},addEventListener(k,v){this.events[k]=v}});
 const root=renderQuestLog({createElement:node},{tpeJourney:'pass',journey:{errand:'delivered'}});
 const [tabs,panel]=root.children;
 const complete=tabs.children[1];
 const getCard=()=>panel.children[0].children[0];
 const tracker=()=>getCard().children[2];
 let [header,bar]=tracker().children;
 assert.match(header.children[0].textContent,/第 2／8 步/);
 assert.equal(bar.tag,'progress');assert.equal(bar.value,1);assert.equal(bar.max,8);
 assert.match(bar.attr['aria-valuetext'],/目前第 2 步/);
 complete.events.click();
 [header,bar]=tracker().children;
 assert.match(header.children[0].textContent,/已完成 2／2 步/);
 assert.equal(bar.value,bar.max);
});

test('KHH departure is independently tracked from check-in through boarding',()=>{
 const stages=['new','checked-in','screened','cleared','boarded'];
 for(const [i,flight] of stages.entries()){
  const rows=questLogEntries({journey:{flight}},{airportId:'khh'});
  const row=(i===4?rows.completed:rows.active).find(q=>q.id==='khh-departure');
  assert.deepEqual(row.progress,{done:i,total:4,step:i===4?null:i+1});
  assert.equal(row.steps.length,4);
 }
 assert.equal(questLogEntries({}, {airportId:'tpe'}).active.some(q=>q.id==='khh-departure'),false);
});

test('quest detail is a keyboard-native row, shows only selected steps, and restores focus on back',()=>{
 let focus;
 const node=tag=>({tag,children:[],attr:{},events:{},append(...c){this.children.push(...c)},replaceChildren(...c){this.children=c},setAttribute(k,v){this.attr[k]=v},addEventListener(k,v){this.events[k]=v},focus(){focus=this}});
 const state={tpeJourney:'pass',journey:{errand:'carrying',flight:'boarded'},expedition:{stage:'island',runs:2}};
 const doc={createElement:node};
 const root=renderQuestLog(doc,state);
 const [tabs,panel]=root.children;
 const cardButton=id=>panel.children[0].children.find(x=>x.attr['data-quest-id']===id).children[0].children[0];
 const luggage=cardButton('luggage-tag');
 assert.equal(luggage.tag,'button');assert.equal(luggage.type,'button');
 luggage.events.click();
 assert.equal(root.attr['data-quest-view'],'detail');assert.equal(tabs.hidden,true);
 const detail=panel.children[0],list=detail.children[4];
 assert.equal(list.tag,'ol');
 assert.deepEqual(list.children.map(x=>x.attr['data-step-state']),['done','current']);
 assert.equal(list.children[1].attr['aria-current'],'step');
 assert.equal(detail.children[0].textContent,'遺落的行李吊牌');
 detail.children[5].events.click();
 assert.equal(root.attr['data-quest-view'],'list');assert.equal(tabs.hidden,false);
 assert.equal(focus,cardButton('luggage-tag'));
 assert.equal(root.returnToList(),false);
 const history=renderQuestLog(doc,state,{questId:'khh-departure'});
 assert.equal(history.attr['data-quest-tab'],'completed');
 assert.equal(history.children[1].children[0].children[4].children.every(x=>x.attr['data-step-state']==='done'),true);
 assert.equal(history.returnToList(),true);
 const expedition=renderQuestLog(doc,state,{questId:'sea-breeze-run'});
 assert.match(expedition.children[1].children[0].children[0].textContent,/第 3 趟/);
 assert.equal(expedition.children[1].children[0].children[4].children.filter(x=>x.attr['aria-current']==='step').length,1);
});
