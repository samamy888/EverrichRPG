import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three/webgpu';
import {wardrobeCatalog,wardrobeStock,buyWardrobe,equippedOutfit,ownsWardrobe,setWardrobeEquipped} from '../paper-doll.js';
import {expeditionPrize} from '../airports/sea-expedition.js';
import {characterStatus} from '../character-menu.js';
import {catalogVisual} from '../item-catalog-ui.js';
import {makeCFigurine,cLookIds} from '../c-figurine.js';
import {setCToonPlayer} from '../c-toon.js';
import {newWalkCycle,updateWalkCycle} from '../chibi-rig.js';

test('per-store assortment only sells its own stock',()=>{
 assert.equal(new Set(wardrobeCatalog.map(x=>x.id)).size,wardrobeCatalog.length);
 assert.equal(wardrobeCatalog.filter(p=>p.slot).length,13);
 assert.equal(wardrobeCatalog.filter(p=>!p.slot).length,11);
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
 const stores=['tpe-t1-travel','terminal','arrivals-duty-free','central-gifts','west-fashion','west-tods','west-coach','east-coach','west-tumi','central-kitchen','east-beauty','east-jomalone','east-gifts','east-craft','east-liquor','west-beauty','west-watch','west-gifts','west-care','west-liquor','tpe-c5-beauty','tpe-4f-dining','tpe-4f-coffee','tpe-4f-tea','tpe-4f-snacks'];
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

test('all eight 3D rigs layer four wearables and restore their original parts',()=>{
 for(const id of cLookIds){
  const rig=makeCFigurine(T,id);
  setCToonPlayer(rig.root);
  const body=rig.root.getObjectByName('Paper doll bomber');
  const hat=rig.root.getObjectByName('Paper doll wide hat');
  const cap=rig.root.getObjectByName('Paper doll cap');
  const bag=rig.root.getObjectByName('Paper doll camera bag');
  const bodyBase=rig.root.getObjectByName('Molded denim jacket')??rig.root.getObjectByName('Rounded knit cardigan');
  const shoe=rig.root.getObjectByName('Rounded shoe upper'),baseColor=shoe.material.color.getHex();
  const shoeParent=shoe.parent;
  const defaultSleeve=rig.root.getObjectByName('Rounded sleeve');
  assert.equal(body.visible,false);
  assert.equal(bodyBase.visible,true);
  rig.dress({head:'hat',top:'sage-bomber',feet:'cloud-sneakers',bag:'navy-camera-bag'});
  assert.ok(hat.visible&&body.visible&&bag.visible&&!cap.visible&&!bodyBase.visible&&!defaultSleeve.visible,id);
  assert.equal(shoe.material.color.getHex(),0xfff0d9);
  assert.equal(shoe.parent,shoeParent);
  assert.equal(hat.parent,rig.head);
  assert.equal(bag.parent,rig.upper);
  const gait=newWalkCycle();updateWalkCycle(gait,.24,.15,false);rig.pose(gait);
  rig.dress({head:'harbor-cap',top:'berry-bomber',feet:'night-sneakers'});
  assert.ok(cap.visible&&!hat.visible&&!bag.visible);
  assert.equal(body.getObjectByName('Bomber body').material.color.getHex(),0xad596b);
  rig.dress();
  assert.ok(!cap.visible&&!body.visible&&!bag.visible&&bodyBase.visible&&defaultSleeve.visible);
  assert.equal(shoe.material.color.getHex(),baseColor);
 }
});

test('two wrist slots and pants are independent and original outfit is restored after removing them',()=>{
 const s={coins:60,wardrobeOwned:['sand-camera-bag'],outfit:{bag:'sand-camera-bag'}};
 assert.equal(buyWardrobe(s,'west-fashion','blue-trousers'),'purchased');
 assert.equal(buyWardrobe(s,'central-gifts','jade-bracelet'),'purchased');
 assert.equal(buyWardrobe(s,'central-gifts','navy-watch'),'purchased');
 assert.equal(s.coins,15);
 assert.deepEqual(equippedOutfit(JSON.parse(JSON.stringify(s))),{head:null,top:null,bottom:'blue-trousers',feet:null,leftHand:'jade-bracelet',rightHand:'navy-watch',bag:'sand-camera-bag'});
 const rig=makeCFigurine(T,'female-campus');setCToonPlayer(rig.root);
 const left=rig.root.getObjectByName('Paper doll left wrist'),right=rig.root.getObjectByName('Paper doll right wrist'),trouser=rig.root.getObjectByName('Paper doll travel trousers'),skirt=rig.root.getObjectByName('C · sculpted pleated skirt');
 assert.ok(skirt.visible&&!trouser.visible&&!left.visible&&!right.visible);
 rig.dress(equippedOutfit(s));
 assert.ok(!skirt.visible&&trouser.visible&&left.visible&&right.visible);
 assert.equal(left.parent,rig.arms[1]);assert.equal(right.parent,rig.arms[0]);
 assert.equal(trouser.getObjectByName('Travel trouser leg').material.color.getHex(),0x698298);
 assert.equal(setWardrobeEquipped(s,'jade-bracelet',false),true);
 assert.equal(setWardrobeEquipped(s,'blue-trousers',false),true);
 rig.dress(equippedOutfit(s));
 assert.ok(skirt.visible&&!trouser.visible&&!left.visible&&right.visible);
 assert.equal(equippedOutfit(s).bag,'sand-camera-bag');
});
