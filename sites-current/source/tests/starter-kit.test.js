import test from 'node:test';
import assert from 'node:assert/strict';
import {looks} from '../character-looks.js';
import {starterKitFor,starterCatalog,starterPieceId} from '../starter-kit.js';
import {issueStarterKit,equippedWardrobe,ownsWardrobe,setWardrobeEquipped,buyWardrobe} from '../paper-doll.js';
import {prepareStarterProfile} from '../starter-profile.js';
import {characterStatus} from '../character-menu.js';
import {catalogVisual} from '../item-catalog-ui.js';

test('all eight starter choices grant only their own distinct items, equip them and show their thumbnails',()=>{
 assert.equal(starterCatalog.length,34);
 assert.equal(new Set(starterCatalog.map(p=>p.id)).size,34);
 for(const look of Object.keys(looks)){
  const state={profilePhase:'new',coins:87};
  assert.equal(issueStarterKit(state),false);
  assert.ok(prepareStarterProfile(state,{appearance:look,name:'驗收旅人'}));
  const kit=starterKitFor(look);
  assert.deepEqual(state.wardrobeOwned,kit.map(p=>p.id));
  assert.equal(state.coins,87);
  for(const p of kit){
   assert.equal(equippedWardrobe(state,p.slot),p.id);
   assert.ok(catalogVisual(p.id));
   assert.equal(buyWardrobe(state,'terminal',p.id),'not-sold');
  }
  const other=starterCatalog.find(p=>p.look!==look);
  state.wardrobeOwned.push(other.id);
  assert.equal(ownsWardrobe(state,other.id),false);
  assert.equal(characterStatus(state).items.filter(p=>p.id.startsWith('starter:')).length,kit.length);
 }
});

test('old saves retain purchases and currency, and removed starter clothing is not restored after reload',()=>{
 const state={appearance:'male-sport',profilePhase:'settled',coins:231,hat:true,hatEquipped:true,
  outfit:{top:'berry-bomber',leftHand:'jade-bracelet'},wardrobeOwned:['berry-bomber','jade-bracelet']};
 assert.equal(issueStarterKit(state),true);
 assert.equal(state.coins,231);
 assert.equal(equippedWardrobe(state,'head'),'hat');
 assert.equal(equippedWardrobe(state,'top'),'berry-bomber');
 assert.equal(equippedWardrobe(state,'leftHand'),'jade-bracelet');
 const bottom=starterPieceId(state.appearance,'bottom');
 assert.equal(equippedWardrobe(state,'bottom'),bottom);
 assert.ok(setWardrobeEquipped(state,bottom,false));
 const restored=JSON.parse(JSON.stringify(state));
 assert.equal(issueStarterKit(restored),false);
 assert.equal(equippedWardrobe(restored,'bottom'),null);
 assert.equal(ownsWardrobe(restored,bottom),true);
 assert.ok(setWardrobeEquipped(restored,bottom,true));
 assert.equal(equippedWardrobe(restored,'bottom'),bottom);
});
