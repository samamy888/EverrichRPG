import test from 'node:test';
import assert from 'node:assert/strict';
import {presenceRosterState,presenceBadgeText,createPresenceRoster,worldRosterState} from '../live-player-roster.js';
const doc={createElement(){return {children:[],attrs:{},setAttribute(k,v){this.attrs[k]=v;},append(...items){this.children.push(...items);},replaceChildren(...items){this.children=items;}};}};

test('the badge includes self; roster adds same-room peers only and removes them on scene change or dropout',()=>{
 const alone=presenceRosterState('自己',[],{count:0});
 assert.equal(presenceBadgeText(alone),'線上 1 人');
 const view=createPresenceRoster(doc);view.update(alone);
 const [status,list]=view.root.children;
 assert.equal(status.textContent,'目前只有你在線上');
 assert.deepEqual([list.children[0].children[1].children[0].textContent,list.children[0].children[2].textContent],['自己','你']);
 const online=presenceRosterState('自己',[{id:'p1',name:'第二位',uid:'not-visible'},{id:'p1',name:'duplicate'},{id:'p2',name:'<b>名字</b>'}],{count:2});
 view.update(online);
 assert.equal(presenceBadgeText(online),'線上 3 人');
 assert.equal(list.children.length,3);
 assert.ok(list.children.some(row=>row.children[1].children[0].textContent==='<b>名字</b>'));
 assert.ok(!JSON.stringify(view.root).includes('not-visible'));
 view.update(presenceRosterState('自己',[],null));
 assert.equal(list.hidden,true);assert.equal(list.children.length,0);
 view.update(presenceRosterState('自己',[],{offline:true}));
 assert.match(status.textContent,/重試/);
});

test('world roster keeps location labels separate from names and never renders sensitive fields',()=>{
 const roster=worldRosterState({players:[{name:'島上旅人',room:'public-island',uid:'secret',x:300,self:false},{name:'我',room:'khh-east',self:true}],more:false},zone=>zone==='public-island'?'島嶼':'高雄東翼');
 assert.deepEqual(roster.players,[{name:'我',location:'高雄東翼',self:true},{name:'島上旅人',location:'島嶼',self:false}]);
 const view=createPresenceRoster(doc);view.update(roster);
 assert.match(view.root.children[0].textContent,/全區/);
 assert.equal(view.root.children[1].children[1].children[1].children[1].textContent,'島嶼');
 assert.ok(!JSON.stringify(view.root).includes('secret'));
});
