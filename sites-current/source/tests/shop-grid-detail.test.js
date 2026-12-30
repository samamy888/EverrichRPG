import test from 'node:test';
import assert from 'node:assert/strict';
import {renderShopCards,renderShopItemDetail,catalogVisual,shopImageMotion,shopItemActions} from '../item-catalog-ui.js';
import {wardrobeStock,buyWardrobe} from '../paper-doll.js';
const doc={createElement:tag=>({tag,kids:[],attrs:{},events:{},
 append(...n){this.kids.push(...n);},
 setAttribute(k,v){this.attrs[k]=v;},
 addEventListener(k,v){this.events[k]=v;}
})};
const find=(n,f)=>f(n)?n:n.kids.map(c=>find(c,f)).find(Boolean);
const by=(n,cls)=>find(n,x=>x.className===cls);
test('shop grid lists only name, price and needed state; details open for the clicked tile',()=>{
 const stock=wardrobeStock('arrivals-duty-free'),state={coins:60};
 let picked=null;
 const area=renderShopCards(doc,stock,state,p=>{picked=p;});
 assert.equal(area.kids.length,3);
 const hat=area.kids[0];assert.equal(by(hat,'shop-card-meta').textContent,'30 旅費');
 assert.ok(!find(hat,n=>n.textContent===catalogVisual('hat').description));
 assert.equal(by(hat,'shop-card-state'),undefined);
 hat.events.click();assert.equal(picked.id,'hat');
 let returned=false;
 const actions=doc.createElement('div');actions.id='actions';
 const detail=renderShopItemDetail(doc,picked,state,{actions});
 const [image,copy]=by(detail,'shop-product-card').kids;
 assert.equal(image.className,'item-thumbnail');
 assert.equal(copy.className,'shop-detail-copy');
 assert.equal(by(copy,'shop-product-name').textContent,picked.title);
 assert.equal(copy.kids.at(-1),actions);
 assert.equal(by(detail,'item-thumbnail').attrs.src,by(hat,'item-thumbnail').attrs.src);
 assert.equal(by(detail,'shop-detail-description').textContent,catalogVisual('hat').description);
 assert.equal(by(detail,'shop-detail-back'),undefined);
 assert.deepEqual(by(detail,'shop-detail-nav').kids.map(n=>n.textContent),['錢包 60 旅費']);
 let purchased=false;
 const choices=shopItemActions(picked,state,{purchase:()=>{purchased=true;},back:()=>{returned=true;}});
 assert.deepEqual(choices.map(([label])=>label),['購買 · 30 旅費','暫不購買']);
 choices[1][1]();assert.equal(returned,true);assert.equal(purchased,false);assert.equal(state.coins,60);
 choices[0][1]();assert.equal(purchased,true);
 assert.equal(buyWardrobe(state,'arrivals-duty-free','hat'),'purchased');
 const owned=renderShopItemDetail(doc,picked,state);
 assert.equal(by(owned,'shop-detail-wallet').textContent,'錢包 30 旅費');
 assert.equal(by(owned,'shop-detail-state').textContent,'已裝備');
 assert.deepEqual(shopItemActions(picked,state).map(([label])=>label),['取下','返回']);
 const insufficient=shopItemActions(picked,{coins:0});
 assert.deepEqual(insufficient.map(([label])=>label),['旅費不足 · 30 旅費','暫不購買']);
 assert.equal(insufficient[0][1],null);
 assert.equal(by(renderShopCards(doc,stock,{coins:0},()=>{}),'shop-card-state').textContent,'旅費不足');
});

test('shop selection flies from the chosen tile rect to the left image rect',()=>{
 const initial={left:240,top:390,width:82,height:82};
 const left={left:44,top:180,width:104,height:104};
 const frames=shopImageMotion(initial,left);
 assert.equal(frames[0].transform,'translate(0px, 0px) scale(1, 1)');
 assert.equal(frames[1].transform,`translate(-196px, -210px) scale(${104/82}, ${104/82})`);
 assert.equal(shopImageMotion(initial,initial),null);
 assert.equal(shopImageMotion(undefined,left),null);
 assert.equal(shopImageMotion({...initial,width:0},left),null);
});

test('store has no temporary fitting controls; checkout stays available',async()=>{
 const {readFileSync}=await import('node:fs');
 const game=readFileSync(new URL('../game.js',import.meta.url),'utf8');
 const html=readFileSync(new URL('../airport.html',import.meta.url),'utf8');
 assert.doesNotMatch(game+html,/shopTrial|fittingBar|免費試穿|試穿中/);
 assert.ok(shopItemActions(wardrobeStock('arrivals-duty-free')[0],{coins:60},{purchase:()=>{}})[0][1]);
 assert.match(game,/visibleFigurine\?\.dress\(equippedOutfit\(state\)\)/);
});
