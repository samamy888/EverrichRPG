import {readTpeDiscovery,tpeDiscoveryCatalog,tpeDiscoveryReward} from './airports/taoyuan-discovery.js';
import {readT1Departure,t1DepartStates,t1DepartHint} from './airports/tpe-t1-journey.js';
import {readTpeJourney,tpeJourneyHint,tpeStates} from './airports/taoyuan-journey.js';
import {readJourney,progressText} from './airports/khh-journey.js';
import {starterQuestStage} from './starter-practice.js';
import {expeditionInstruction,readExpedition,expeditionStages} from './airports/sea-expedition.js';
// Use authoritative save stages; progress is never inferred from hint text or a timer.
const questProgress=(done,total)=>({done,total,step:done<total?done+1:null});
const localErrandStates=['new','carrying','delivered'];
const starterTaskStates=['new','ready','done'];
const orderedQuestProgress=(stages,current)=>questProgress(stages.indexOf(current),stages.length-1);

const khhStates=['new','checked-in','screened','cleared','boarded'];
const stepsById={
 'tpe-t1-departure':['在一航 1F 報到櫃台領登機證','搭登機手扶梯上 3F 安檢','完成證照查驗','在 A 或 B 區的遊戲登機門登機','在登機門選擇返抵桃園','在 2F 完成入境證照查驗','在 1F 行李轉盤領行李','到公共接機大廳回報'],
 'khh-departure':['在 3F A 櫃領登機證','通過模擬安檢','通過模擬證照查驗','到東翼 23 號門搭 ER021'],
 'tpe-round-trip':['在二航報到櫃台領登機證','找安檢引導員','到證照查驗服務台','在 C 區遊戲登機門登機','在登機門選擇返抵桃園','前往 2F 入境證照查驗','在 1F 行李轉盤領行李','到公共接機大廳回報'],
 'tpe-discovery':tpeDiscoveryCatalog.map(p=>'前往 '+p.hint+' 收集'+p.title),
 'starter-practice':['到接駁站接下委託','向接駁車旁的司機回報'],
 'luggage-tag':['向出境服務台接下委託並拿吊牌','把吊牌還給東翼 23 號門附近的旅客'],
 sea:['在東翼 23 號門搭 ER021','到 12A 就座，飛往海風島','擊敗潮汐守衛，取得潮紋石','帶潮紋石回棧橋登上返程航班','到 12A 就座，搭 ER022 返回高雄','沿 2F 入境走廊下樓','走出行李提領區，到公共迎客大廳','在委託櫃台交付潮紋石'],
};
export function questLogEntries(state={}, {airportId}={}){

 const active=[],completed=[];
 const t1=readT1Departure(state.tpeT1Departure);
 if(t1!=='new')(t1==='complete'?completed:active).push({id:'tpe-t1-departure',title:'桃園一航航程',location:'桃園機場 · 第一航廈',summary:t1DepartHint(t1)+'。',progress:orderedQuestProgress(t1DepartStates,t1)});
 const tpe=readTpeJourney(state.tpeJourney);
 if(tpe!=='new')(tpe==='complete'?completed:active).push({id:'tpe-round-trip',title:'桃園二航航程',location:'桃園機場 · 第二航廈',summary:tpeJourneyHint(tpe)+'。',progress:orderedQuestProgress(tpeStates,tpe)});
 const starter=starterQuestStage(state.starterPractice);
 if(starter==='ready')active.push({id:'starter-practice',title:'搭上機場接駁車',location:'初始之島',summary:'到有「？」的接駁車旁，向司機回報。',progress:orderedQuestProgress(starterTaskStates,starter)});
 if(starter==='done')completed.push({id:'starter-practice',title:'搭上機場接駁車',location:'初始之島',summary:'已在接駁車旁向司機回報。',progress:orderedQuestProgress(starterTaskStates,starter)});
 const journey=readJourney(state.journey);
 if(journey.flight!=='new'||airportId==='khh'){
  (journey.flight==='boarded'?completed:active).push({id:'khh-departure',title:'高雄出發 · ER021',location:'高雄機場 · 國際航廈',summary:progressText(journey),progress:orderedQuestProgress(khhStates,journey.flight)});
 }
 const errand=journey.errand;
 if(errand==='carrying')active.push({id:'luggage-tag',title:'遺落的行李吊牌',location:'高雄機場 · 東翼 23 號門',summary:'把吊牌交給東翼 23 號門附近靠窗的旅客。',progress:orderedQuestProgress(localErrandStates,errand)});
 if(errand==='delivered')completed.push({id:'luggage-tag',title:'遺落的行李吊牌',location:'高雄機場',summary:'已把行李吊牌還給旅客。',progress:orderedQuestProgress(localErrandStates,errand)});
 const expedition=readExpedition(state?.expedition);
 if(expedition.stage!=='ready'){
  const run=expedition.runs+1;
  active.push({id:'sea-breeze-run-'+run,title:expedition.runs?'海風島委託 · 第 '+run+' 趟':'海風島委託',location:'海風航線',summary:expeditionInstruction(expedition),progress:questProgress(expeditionStages.indexOf(expedition.stage),expeditionStages.length)});
 }
 if(expedition.runs>0)completed.push({id:'sea-breeze-history',title:'海風島委託 · 已完成 '+expedition.runs+' 趟',location:'高雄機場 · 公共迎客大廳',summary:'已交付潮紋石並領取旅費。',progress:questProgress(expeditionStages.length,expeditionStages.length)});
 const discovered=readTpeDiscovery(state);
 if(discovered.length||airportId==='tpe'){
  const done=discovered.length,total=tpeDiscoveryCatalog.length,complete=done===total;
  (complete?completed:active).push({id:'tpe-discovery',title:'航廈探索章',location:'桃園機場 · A／B／C／D 區',summary:complete?'已收集四枚探索章及 '+tpeDiscoveryReward+' 旅費。':'自由走訪四區的特色展覽，集齊四枚探索章。',progress:questProgress(done,total),unordered:true,stepDone:tpeDiscoveryCatalog.map(p=>discovered.includes(p.id))});
 }
 const withSteps=quest=>({...quest,steps:stepsById[quest.id]??stepsById.sea});
 return {active:active.map(withSteps),completed:completed.map(withSteps)};
}
let sequence=0;
export function renderQuestLog(doc,state,options){
 const entries=questLogEntries(state,options),uid='quest-log-'+(++sequence);
 const el=(tag,className,value)=>{
  const n=doc.createElement(tag);n.className=className;if(value!==undefined)n.textContent=value;return n;
 };
 const root=el('section','quest-log');root.setAttribute('aria-label','委託紀錄');
 const tabs=el('div','quest-log-tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','委託狀態');
 const panel=el('div','quest-log-panel');
 panel.setAttribute('role','tabpanel');panel.setAttribute('id',uid+'-panel');panel.tabIndex=0;
 const tabsByKey=new Map(),keys=['active','completed'];
 const labels={active:'進行中',completed:'已完成'};
 const empty={active:'目前沒有進行中的委託',completed:'目前沒有已完成的委託'};
 let currentTab='active',currentQuest=null;
 const trackerFor=quest=>{
  const {done,total,step}=quest.progress;
  const tracker=el('div','quest-log-tracker');
  const numbers=el('div','quest-log-progress-meta');
  numbers.append(el('span','quest-log-step',quest.unordered?'已收集 '+done+'／'+total:step===null?'已完成 '+total+'／'+total+' 步':'第 '+step+'／'+total+' 步'));
  if(step!==null&&!quest.unordered)numbers.append(el('span','quest-log-count','已完成 '+done+' 步'));
  const bar=el('progress','quest-log-progress');
  bar.max=total;bar.value=done;
  bar.setAttribute('aria-label',quest.title+'進度');
  bar.setAttribute('aria-valuetext','已完成 '+done+'／'+total+' 步'+(step===null?'':'，目前第 '+step+' 步'));
  tracker.append(numbers,bar);
  return tracker;
 };
 const display=(key,focus=false,restoredId=null)=>{
  currentTab=key;currentQuest=null;tabs.hidden=false;
  root.setAttribute('data-quest-view','list');
  root.setAttribute('data-quest-tab',key);
  for(const [name,b] of tabsByKey){b.setAttribute('aria-selected',String(name===key));b.tabIndex=name===key?0:-1;}
  panel.setAttribute('role','tabpanel');
  panel.setAttribute('aria-labelledby',uid+'-'+key);
  let restore;
  if(!entries[key].length)panel.replaceChildren(el('p','quest-log-empty',empty[key]));
  else{
   const list=el('ul','quest-log-list');
   for(const quest of entries[key]){
    const card=el('li','quest-log-card');card.setAttribute('data-quest-id',quest.id);
    const title=el('h3','quest-log-title');
    const button=el('button','quest-log-open-detail',quest.title);button.type='button';
    button.setAttribute('aria-label',quest.title+'，查看委託步驟');
    button.addEventListener('click',()=>showDetail(quest));
    if(quest.id===restoredId)restore=button;
    title.append(button);
    card.append(title,el('small','quest-log-location',quest.location),trackerFor(quest),el('p','quest-log-summary',quest.summary));list.append(card);
   }
   panel.replaceChildren(list);
  }
  if(restore)restore.focus?.();
  else if(focus)tabsByKey.get(key)?.focus?.();
 };
 const showDetail=quest=>{
  currentQuest=quest;tabs.hidden=true;
  root.setAttribute('data-quest-view','detail');
  const detail=el('section','quest-log-detail');
  const title=el('h3','quest-log-title',quest.title);title.id=uid+'-detail-title';title.tabIndex=-1;
  panel.setAttribute('role','region');panel.setAttribute('aria-labelledby',title.id);
  const steps=el('ol','quest-log-steps');
  for(const [i,label] of quest.steps.entries()){
   const status=quest.unordered?(quest.stepDone[i]?'done':'pending'):i<quest.progress.done?'done':i+1===quest.progress.step?'current':'pending';
   const step=el('li','quest-log-detail-step');step.setAttribute('data-step-state',status);
   if(status==='current')step.setAttribute('aria-current','step');
   step.append(el('span','quest-log-detail-step-number',String(i+1)),el('span','quest-log-detail-step-label',label),el('span','quest-log-detail-step-status',{done:'已完成',current:'下一步',pending:'待完成'}[status]));
   steps.append(step);
  }
  const summary=el('p','quest-log-summary',quest.unordered||quest.progress.step===null?quest.summary:'下一步：'+quest.summary);
  const back=el('button','quest-log-back','返回委託');back.type='button';
  back.addEventListener('click',()=>root.returnToList());
  detail.append(title,el('small','quest-log-location',quest.location),trackerFor(quest),summary,steps,back);
  panel.replaceChildren(detail);
  if(root.isConnected)title.focus?.();
  else queueMicrotask(()=>{if(root.isConnected&&currentQuest===quest)title.focus?.();});
 };
 root.returnToList=()=>{
  if(!currentQuest)return false;
  display(currentTab,false,currentQuest.id);return true;
 };
 for(const key of keys){
  const b=el('button','quest-log-tab',labels[key]);b.type='button';
  b.setAttribute('role','tab');b.setAttribute('id',uid+'-'+key);b.setAttribute('aria-controls',uid+'-panel');
  b.addEventListener('click',()=>display(key));
  b.addEventListener('keydown',e=>{
   let next;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight')next=keys.find(k=>k!==key);
   else if(e.key==='Home')next=keys[0];
   else if(e.key==='End')next=keys.at(-1);
   if(next){e.preventDefault();display(next,true);}
  });
  tabsByKey.set(key,b);tabs.append(b);
 }
 root.append(tabs,panel);
 const target=options?.questId;
 for(const key of keys){
  const quest=entries[key].find(q=>q.id===target||(target==='sea-breeze-run'&&q.id.startsWith('sea-breeze-run-')));
  if(quest){display(key);showDetail(quest);return root;}
 }
 display('active');return root;
}
