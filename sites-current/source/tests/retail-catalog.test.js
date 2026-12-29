import test from 'node:test';
import assert from 'node:assert/strict';
import {wardrobeCatalog,wardrobeStock,buyWardrobe,equippedOutfit,ownsWardrobe,setWardrobeEquipped} from '../paper-doll.js';
import {expeditionPrize} from '../airports/sea-expedition.js';
import {characterStatus} from '../character-menu.js';
import {catalogVisual} from '../item-catalog-ui.js';
import {retailStoreIds} from './support/retail-fixtures.mjs';
test('per-store assortment only sells its own stock',()=>{
 assert.equal(new Set(wardrobeCatalog.map(x=>x.id)).size,wardrobeCatalog.length);
 assert.ok(wardrobeCatalog.filter(p=>p.slot).length>=13);
 assert.ok(wardrobeCatalog.filter(p=>!p.slot).length>=11);
 assert.deepEqual(wardrobeStock('central-kitchen').map(p=>p.id),['terminal-coffee','travel-noodles']);
 const state={coins:60};
 assert.equal(buyWardrobe(state,'west-tods','harbor-cap'),'not-sold');
 assert.deepEqual(state,{coins:60});
 assert.equal(buyWardrobe(state,'west-fashion','sage-bomber'),'purchased');
 assert.equal(buyWardrobe(state,'west-coach','sand-camera-bag'),'purchased');
 assert.equal(buyWardrobe(state,'west-tods','cloud-sneakers'),'insufficient');
 assert.equal(buyWardrobe(state,'west-fashion','sage-bomber'),'owned');
 assert.equal(state.coins,8);
 assert.equal(equippedOutfit(state).top,'sage-bomber');
 assert.equal(equippedOutfit(state).bag,'sand-camera-bag');
});

test('all retail catalog products can be bought only from stocked stores and reach the backpack',()=>{
 const stores=retailStoreIds();
 assert.ok(stores.length>=25,'all current retail districts must remain represented');
 // The expedition satchel is a quest reward, not available for purchase.
 const catalog=new Set(wardrobeCatalog.map(p=>p.id).filter(id=>id!==expeditionPrize)),covered=new Set();
 assert.ok(wardrobeCatalog.some(p=>p.id===expeditionPrize&&p.slot==='bag'));
 for(const store of stores){
  const products=wardrobeStock(store);
  assert.ok(products.length,store);
  assert.equal(buyWardrobe({coins:100},store,expeditionPrize),'not-sold',store);
  for(const product of products){
   const {id,price,slot}=product;
   assert.ok(catalog.has(id),id);covered.add(id);
   assert.ok(catalogVisual(id)?.thumb,id);
   const wrongStore=stores.find(key=>!wardrobeStock(key).some(p=>p.id===id));
   assert.ok(wrongStore,id);
   for(const coins of [0,price-1,-20,'100',null,NaN,Infinity]){
    const insufficient={coins};const before={...insufficient};
    assert.equal(buyWardrobe(insufficient,store,id),'insufficient',id);
    assert.deepEqual(insufficient,before,id);
   }
   const state={coins:100};
   assert.equal(buyWardrobe(state,wrongStore,id),'not-sold',id);
   assert.deepEqual(state,{coins:100},id);
   assert.equal(buyWardrobe(state,store,id),'purchased',id);
   assert.equal(state.coins,100-price,id);
   assert.ok(ownsWardrobe(state,id),id);
   const item=characterStatus(state).items.find(p=>p.id===id);
   assert.equal(item?.qty,1,id);
   if(slot)assert.equal(equippedOutfit(state)[slot],id);
   else{
    assert.equal(item.detail,'已放在背包',id);
    const before=structuredClone(state);
    assert.equal(setWardrobeEquipped(state,id,true),false,id);
    assert.deepEqual(state,before,id);
   }
   assert.equal(buyWardrobe(state,store,id),'owned',id);
   assert.equal(state.coins,100-price,id);
   if(slot){assert.equal(setWardrobeEquipped(state,id,false),true,id);assert.equal(buyWardrobe(state,store,id),'owned',id);assert.notEqual(equippedOutfit(state)[slot],id);assert.equal(state.coins,100-price,id);}
  }
 }
 assert.deepEqual(covered,catalog);
});

test('unowned merchandise cannot change the active outfit or wallet',()=>{
 const state={coins:60,hat:true,wardrobeOwned:['cloud-sneakers'],outfit:{feet:'cloud-sneakers'}};
 const before=structuredClone(state);
 assert.deepEqual(equippedOutfit(state,'harbor-cap'),{head:'hat',top:null,bottom:null,feet:'cloud-sneakers',leftHand:null,rightHand:null,bag:null});
 assert.deepEqual(state,before);
 assert.equal(setWardrobeEquipped(state,'harbor-cap',true),false);
 assert.equal(ownsWardrobe(state,'harbor-cap'),false);
});

test('a replacement hat does not erase legacy ownership and no slot can double-equip',()=>{
 let state={coins:100,hat:true};
 assert.equal(equippedOutfit(state).head,'hat');
 assert.equal(buyWardrobe(state,'central-gifts','harbor-cap'),'purchased');
 assert.ok(ownsWardrobe(state,'hat'));
 assert.equal(equippedOutfit(state).head,'harbor-cap');
 assert.equal(setWardrobeEquipped(state,'hat',true),true);
 assert.equal(equippedOutfit(state).head,'hat');
 assert.equal(setWardrobeEquipped(state,'hat',false),true);
 assert.equal(equippedOutfit(state).head,null);
 buyWardrobe(state,'west-fashion','sage-bomber');
 buyWardrobe(state,'west-fashion','berry-bomber');
 state=JSON.parse(JSON.stringify({...state,appearance:'female-city'}));
 assert.equal(equippedOutfit(state).top,'berry-bomber');
 assert.equal(setWardrobeEquipped(state,'sage-bomber',true),true);
 assert.equal(equippedOutfit(state).top,'sage-bomber');
 assert.equal(state.coins,26);
});

