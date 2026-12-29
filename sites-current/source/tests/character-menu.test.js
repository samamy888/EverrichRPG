import assert from 'node:assert/strict';
import test from 'node:test';
import {characterStatus,normalizeLook,renderCharacterMenu} from '../character-menu.js';

const e=tag=>({tag,kids:[],attrs:{},events:{},append(...n){this.kids.push(...n);},replaceChildren(...n){this.kids=n;},focus(){this.focused=true;},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,v){this.events[k]=v;}});
const doc={createElement:e};
const walk=(n,p)=>{if(p(n))return n;for(const c of n.kids){const m=walk(c,p);if(m)return m;}};
test('character sheet shows only earned possessions and the actual game wallet',()=>{
 const state={coins:1234,crystals:3,hat:true,stamp:true,appearance:'female'};
 const r=characterStatus(state);
 assert.equal(r.name,'旅人');
 assert.equal(r.balance,'1,234');
 assert.equal(r.appearance,'female');
 assert.deepEqual(r.items.map(i=>[i.id,i.qty]),[['hat',1],['crystal',3],['stamp',1]]);
 assert.deepEqual(characterStatus({shopTrial:true,coins:60}).items,[]);
 assert.equal(normalizeLook('constructor'),'male');
});
test('the Kaohsiung lookout stamp is independent of the Taoyuan stamp',()=>{
 assert.deepEqual(characterStatus({khhStamp:true}).items.map(i=>i.id),['khh-stamp']);
 const dom=renderCharacterMenu(doc,{stamp:true,khhStamp:true},null);
 assert.ok(walk(dom,n=>n.attrs['data-item']==='stamp'));
 assert.ok(walk(dom,n=>n.attrs['data-item']==='khh-stamp'));
 assert.ok(walk(dom,n=>n.textContent==='高雄賞機紀念章'));
});

test('bag toggles owned hat without leaving the page, charging again or changing appearance',()=>{
 const state={appearance:'male-city',hat:true,coins:30};const events=[];
 const dom=renderCharacterMenu(doc,state,null,(item,worn)=>events.push([item,worn]));
 walk(dom,n=>n.attrs['data-character-nav']==='bag').events.click();
 const item=walk(dom,n=>n.attrs['data-item']==='hat');
 assert.equal(walk(dom,n=>n.attrs['data-equip-item']==='hat'),undefined);
 assert.equal(walk(item,n=>n.className==='bag-card-meta').textContent,'已穿戴');
 item.events.click();
 const toggle=walk(dom,n=>n.attrs['data-equip-item']==='hat');
 const detail=walk(dom,n=>n.attrs.role==='status'&&n.className?.split(' ').includes('bag-detail-worn'));
 const card=walk(dom,n=>n.className==='bag-product-card');
 assert.equal(card.kids[0].attrs.src,item.kids[0].attrs.src);
 assert.equal(card.kids[1].className,'bag-detail-copy');
 assert.equal(walk(card.kids[1],n=>n.attrs['data-equip-item']==='hat'),toggle);
 assert.equal(toggle.attrs['aria-label'],'取下夕陽旅行帽');
 assert.equal(detail.textContent,'已穿戴');
 toggle.events.click();
 assert.equal(toggle.attrs['aria-label'],'戴上夕陽旅行帽');
 assert.equal(detail.textContent,'未穿戴');
 assert.equal(dom.attrs['data-section'],'bag-detail');
 assert.equal(walk(item,n=>n.className==='bag-card-meta').textContent,'× 1');
 toggle.events.click();
 assert.equal(toggle.attrs['aria-label'],'取下夕陽旅行帽');
 assert.deepEqual(events,[['hat',false],['hat',true]]);
 assert.equal(dom.returnToOverview(),true);
 assert.equal(dom.attrs['data-section'],'bag');
 assert.equal(walk(dom,n=>n.attrs['data-doll-slot']==='head').focused,true);
 assert.equal(dom.returnToOverview(),true);
 assert.equal(dom.attrs['data-section'],'overview');
 assert.deepEqual(state,{appearance:'male-city',hat:true,coins:30,hatEquipped:true});
 const unowned=renderCharacterMenu(doc,{hat:false,coins:30,shopTrial:true},null,()=>{});
 assert.equal(walk(unowned,n=>n.attrs['data-equip-item']==='hat'),undefined);
});

test('collectibles open an accessible image-and-description view with no equipment action',()=>{
 const dom=renderCharacterMenu(doc,{crystals:3,khhMirrorReward:true},null,()=>{});
 walk(dom,n=>n.attrs['data-character-nav']==='bag').events.click();
 const tile=walk(dom,n=>n.attrs['data-item']==='crystal');
 assert.match(tile.kids[0].attrs.src,/^data:image\/svg\+xml,/);
 assert.equal(tile.kids[2].textContent,'× 3');
 assert.equal(tile.attrs['aria-expanded'],'false');
 assert.equal(walk(dom,n=>n.className==='bag-detail-description'),undefined);
 tile.events.click();
 assert.equal(tile.attrs['aria-expanded'],'true');
 const detail=walk(dom,n=>n.className==='bag-item-detail');
 assert.equal(detail.hidden,false);
 assert.equal(walk(detail,n=>n.className?.split(' ').includes('bag-detail-image')).attrs.src,tile.kids[0].attrs.src);
 assert.equal(walk(detail,n=>n.className?.split(' ').includes('bag-detail-category')).textContent,'收藏品');
 assert.match(walk(detail,n=>n.className==='bag-detail-description').textContent,/霧林秘境/);
 assert.equal(walk(detail,n=>n.className?.split(' ').includes('bag-detail-qty')).textContent,'數量 3');
 assert.equal(walk(detail,n=>n.attrs['data-equip-item']),undefined);
 const back=walk(detail,n=>n.attrs['data-bag-detail-back']);
 assert.equal(back.focused,true);
 back.events.click();
 assert.equal(detail.hidden,true);
 assert.equal(tile.attrs['aria-expanded'],'false');
 assert.equal(tile.focused,true);
 assert.equal(walk(dom,n=>n.attrs['data-item']==='tide-shell').hidden,false);
});

test('collectible rewards and slotless shop goods retain distinct categories, descriptions and quantities',()=>{
 const state={crystals:3,stamp:true,khhStamp:true,khhMirrorReward:true,
  wardrobeOwned:['terminal-coffee'],coins:100};
 const before=structuredClone(state),equipment=[];
 const dom=renderCharacterMenu(doc,state,null,(...args)=>equipment.push(args));
 const node=(root,cls)=>walk(root,n=>n.className?.split(' ').includes(cls));
 walk(dom,n=>n.attrs['data-character-nav']==='bag').events.click();
 const cases=[
  ['crystal','收藏品',3],
  ['stamp','收藏品',1],
  ['khh-stamp','收藏品',1],
  ['tide-shell','收藏品',1],
  ['terminal-coffee','旅行物品',1],
 ];
 const images=new Set();
 for(const [id,category,qty] of cases){
  const tile=walk(dom,n=>n.attrs['data-item']===id);
  tile.events.click();
  const detail=node(dom,'bag-item-detail');
  assert.equal(node(detail,'bag-detail-category').textContent,category,id);
  assert.ok(node(detail,'bag-detail-description').textContent.length>0,id);
  assert.equal(node(detail,'bag-detail-qty').textContent,'數量 '+qty,id);
  const image=node(detail,'bag-detail-image').attrs.src;
  assert.equal(image,tile.kids[0].attrs.src,id);
  images.add(image);
  assert.equal(walk(detail,n=>n.attrs['data-equip-item']),undefined,id);
  assert.equal(tile.attrs['aria-expanded'],'true',id);
  walk(detail,n=>n.attrs['data-bag-detail-back']).events.click();
  assert.equal(tile.attrs['aria-expanded'],'false',id);
 }
 assert.equal(images.size,cases.length);
 assert.deepEqual(equipment,[]);
 assert.deepEqual(state,before);
});

test('backpack starts with a wallet even at zero and reads the actual existing balance',()=>{
 const state={coins:0};
 const dom=renderCharacterMenu(doc,state,null,()=>{});
 walk(dom,n=>n.attrs['data-character-nav']==='bag').events.click();
 const grid=walk(dom,n=>n.attrs['aria-label']==='隨身物品');
 assert.deepEqual(grid.kids.map(n=>n.attrs['data-item']),['wallet']);
 const tile=grid.kids[0];
 assert.match(tile.kids[0].attrs.src,/^data:image\/svg\+xml,/);
 tile.events.click();
 const detail=walk(dom,n=>n.className==='bag-item-detail');
 assert.equal(walk(detail,n=>n.className==='bag-wallet-amount').textContent,'0 旅費');
 assert.equal(walk(detail,n=>n.attrs['data-equip-item']),undefined);
 assert.equal(state.coins,0);
 const card=walk(detail,n=>n.className==='bag-product-card');
 assert.equal(card.kids[0].attrs.src,tile.kids[0].attrs.src);
 dom.returnToOverview();
 state.coins=1234;
 tile.events.click();
 assert.equal(walk(detail,n=>n.className==='bag-wallet-amount').textContent,'1,234 旅費');
 assert.equal(state.coins,1234);
 const stocked=renderCharacterMenu(doc,{hat:true,coins:20},null,()=>{});
 assert.deepEqual(walk(stocked,n=>n.attrs['aria-label']==='隨身物品').kids.map(n=>n.attrs['data-item']),['wallet']);
 assert.equal(walk(stocked,n=>n.attrs['data-doll-slot']==='head').attrs['data-equipped'],'hat');
});

test('seven paper-doll positions show current gear while inventory hides equipped duplicates',()=>{
 const state={appearance:'female-campus',hat:true,coins:41,wardrobeOwned:['blue-trousers','jade-bracelet','navy-watch','sand-camera-bag','sand-trousers'],outfit:{leftHand:'jade-bracelet',bag:'sand-camera-bag',bottom:'blue-trousers'}};
 const changes=[],renders=[];let disposed=false;
 const dom=renderCharacterMenu(doc,state,null,(id,on)=>changes.push([id,on]),{createDollPreview:()=>({show:(id,outfit)=>renders.push([id,outfit]),dispose:()=>{disposed=true;}})});
 const slot=id=>walk(dom,n=>n.attrs['data-doll-slot']===id);
 const item=id=>walk(dom,n=>n.attrs['data-item']===id);
 walk(dom,n=>n.attrs['data-character-nav']==='bag').events.click();
 const rack=walk(dom,n=>n.className==='doll-rack');
 assert.deepEqual(rack.kids.slice(1).map(n=>n.attrs['data-doll-slot']),['head','top','rightHand','leftHand','bottom','feet','bag']);
 assert.equal(slot('bag').attrs['data-equipped'],'sand-camera-bag');
 assert.equal(item('sand-camera-bag').hidden,true);
 assert.equal(slot('rightHand').attrs['data-equipped'],'');
 slot('rightHand').events.click();
 assert.equal(item('navy-watch').hidden,false);
 assert.equal(item('sand-trousers').hidden,true);
 const before=renders.at(-1)[1];
 item('navy-watch').events.click();
 walk(dom,n=>n.attrs['data-equip-item']==='navy-watch').events.click();
 dom.returnToOverview();
 assert.equal(before.rightHand,null);
 assert.equal(renders.at(-1)[0],'female-campus');
 assert.equal(renders.at(-1)[1].rightHand,'navy-watch');
 assert.equal(slot('rightHand').attrs['data-equipped'],'navy-watch');
 assert.equal(slot('leftHand').attrs['data-equipped'],'jade-bracelet');
 slot('bag').events.click();
 walk(dom,n=>n.attrs['data-equip-item']==='sand-camera-bag').events.click();
 dom.returnToOverview();
 assert.equal(slot('bag').attrs['data-equipped'],'');
 assert.equal(item('sand-camera-bag').hidden,false);
 assert.equal(walk(dom,n=>n.className==='bag-clear-filter').hidden,true);
 assert.deepEqual(changes,[['navy-watch',true],['sand-camera-bag',false]]);
 assert.equal(state.coins,41);
 dom.dispose();assert.ok(disposed);
});

test('held quest objects have a separate tile, a detailed hint and no equipment action',()=>{
 const dom=renderCharacterMenu(doc,{journey:{errand:'carrying'},expedition:{stage:'hall',runs:0}},null,()=>{});
 walk(dom,n=>n.attrs['data-character-nav']==='bag').events.click();
 const grid=walk(dom,n=>n.attrs['aria-label']==='任務物品');
 assert.deepEqual(grid.kids.map(n=>n.attrs['data-item']),['quest-luggage-tag','quest-return-pass','quest-tide-stone']);
 assert.equal(grid.kids[0].attrs['aria-label'],'遺落的行李吊牌');
 assert.ok(grid.kids.every(tile=>!walk(tile,n=>n.className==='bag-card-meta')));
 const tag=grid.kids[0];tag.events.click();
 const detail=walk(dom,n=>n.className==='bag-item-detail');
 assert.match(walk(detail,n=>n.className==='bag-detail-description').textContent,/林映禾/);
 assert.match(walk(detail,n=>n.className==='bag-quest-hint').textContent,/23 號門/);
 assert.equal(walk(detail,n=>n.attrs['data-equip-item']),undefined);
 dom.returnToOverview();
 grid.kids.at(-1).events.click();
 assert.match(walk(detail,n=>n.className==='bag-quest-hint').textContent,/交付潮紋石/);
});

test('locked profiles expose only the current backpack flow, with an explicit return',()=>{
 const state={appearance:'male-trail',coins:80,hat:true};
 const dom=renderCharacterMenu(doc,state,null,()=>{});
 const bag=walk(dom,n=>n.attrs.id==='char-page-bag');
 assert.equal(walk(dom,n=>n.attrs['data-character-nav']==='wardrobe'),undefined);
 assert.equal(walk(dom,n=>n.attrs['data-look-option']),undefined);
 assert.equal(dom.attrs['data-section'],'overview');
 assert.equal(bag.hidden,true);assert.equal(dom.returnToOverview(),false);
 walk(dom,n=>n.attrs['data-character-nav']==='bag').events.click();
 assert.equal(dom.attrs['data-section'],'bag');assert.equal(bag.hidden,false);
 assert.ok(walk(bag,n=>n.attrs['data-item']==='hat'));
 assert.equal(dom.returnToOverview(),true);assert.equal(bag.hidden,true);
 assert.deepEqual(state,{appearance:'male-trail',coins:80,hat:true});
});

test('the issued boarding pass has no redundant tile label but still opens its details',()=>{
 const dom=renderCharacterMenu(doc,{journey:{flight:'checked-in'}},null,()=>{});
 walk(dom,n=>n.attrs['data-character-nav']==='bag').events.click();
 const heading=walk(dom,n=>n.className==='bag-list-heading'&&n.textContent==='任務物品');
 const tile=walk(dom,n=>n.attrs['data-item']==='quest-boarding-pass');
 assert.ok(heading);
 assert.equal(tile.attrs['aria-label'],'ER021 遊戲登機證');
 assert.equal(walk(tile,n=>n.className==='bag-card-meta'),undefined);
 tile.events.click();
 const detail=walk(dom,n=>n.className==='bag-item-detail');
 assert.match(walk(detail,n=>n.className==='bag-detail-description').textContent,/12A/);
 assert.match(walk(detail,n=>n.className==='bag-quest-hint').textContent,/待安檢/);
});

test('equipping a second bag shows the original and new wearables together, with a single inline Return',()=>{
 const state={appearance:'female',wardrobeOwned:['sand-camera-bag','tide-satchel','jade-bracelet'],outfit:{bag:'sand-camera-bag',leftHand:'jade-bracelet'}};
 const renders=[];let disposed=0;
 const dom=renderCharacterMenu(doc,state,null,()=>{},{createDollComparison:()=>({
  compare:(...args)=>renders.push(args),dispose:()=>disposed++,
 })});
 walk(dom,n=>n.attrs['data-character-nav']==='bag').events.click();
 walk(dom,n=>n.attrs['data-item']==='tide-satchel').events.click();
 const detail=walk(dom,n=>n.className==='bag-item-detail');
 const actions=walk(detail,n=>n.className==='bag-detail-actions');
 assert.deepEqual(actions.kids.map(b=>b.textContent),['裝備','返回']);
 const compare=walk(detail,n=>n.className==='bag-outfit-compare');
 assert.equal(compare.hidden,true);
 actions.kids[0].events.click();
 assert.equal(compare.hidden,false);
 assert.equal(renders[0][0],'female');
 assert.equal(renders[0][1].bag,'sand-camera-bag');assert.equal(renders[0][2].bag,'tide-satchel');
 assert.equal(renders[0][1].leftHand,renders[0][2].leftHand);
 assert.ok(walk(compare,n=>n.textContent==='沙丘相機包'));
 assert.ok(walk(compare,n=>n.textContent==='海風潮紋包'));
 actions.kids[0].events.click();
 assert.equal(renders[1][1].bag,'tide-satchel');assert.equal(renders[1][2].bag,null);
 actions.kids[1].events.click();
 assert.equal(disposed,1);
 assert.equal(dom.attrs['data-section'],'bag');
 assert.equal(walk(dom,n=>n.attrs['data-item']==='sand-camera-bag').hidden,false);
});

test('player card has its own tile directly beside the backpack',()=>{
 let count=0;
 const dom=renderCharacterMenu(doc,{appearance:'male-city'},null,()=>{},{onOpenPlayerCard:()=>count++});
 const nav=walk(dom,n=>n.className==='char-section-nav');
 assert.deepEqual(nav.kids.map(b=>b.attrs['data-character-nav']),['bag','player-card']);
 nav.kids[1].events.click();
 assert.equal(count,1);
 assert.equal(dom.attrs['data-section'],'overview');
 nav.kids[0].events.click();
 assert.equal(dom.attrs['data-section'],'bag');
 assert.equal(nav.hidden,true);
});
