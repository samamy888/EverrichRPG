import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three/webgpu';
import {looks} from '../character-looks.js';
import {starterKitFor,starterCatalog,starterPieceId} from '../starter-kit.js';
import {issueStarterKit,equippedOutfit,equippedWardrobe,ownsWardrobe,setWardrobeEquipped,buyWardrobe} from '../paper-doll.js';
import {prepareStarterProfile} from '../starter-profile.js';
import {characterStatus} from '../character-menu.js';
import {makeCFigurine} from '../c-figurine.js';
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

const visible=(rig,ids=false)=>{const out=[];rig.root.traverseVisible(o=>{if(o.isMesh)out.push(ids?o.uuid:o.name)});return out;};
test('each real 3D rig keeps the original silhouette when equipped, and removes only the requested layer',()=>{
 for(const look of Object.keys(looks)){
  const rig=makeCFigurine(T,look),original=visible(rig,true);
  const state={appearance:look,profilePhase:'settled',coins:999};
  issueStarterKit(state);rig.dress(equippedOutfit(state));
  assert.deepEqual(visible(rig,true),original,look);
  setWardrobeEquipped(state,starterPieceId(look,'top'),false);rig.dress(equippedOutfit(state));
  const topOff=visible(rig);
  assert.ok(topOff.includes('Opaque cream undershirt'),look);
  assert.ok(topOff.includes('Rounded shoe upper'),look);
  assert.ok(!topOff.includes('Rounded sleeve')&&!topOff.includes('Starter underwear opaque shorts'),look);
  for(const p of starterKitFor(look))setWardrobeEquipped(state,p.id,false);
  rig.dress(equippedOutfit(state));
  const off=visible(rig);
  for(const name of ['Opaque cream undershirt','Starter underwear opaque waistband','Starter underwear opaque shorts','Bare foot'])assert.ok(off.includes(name),look+' '+name);
  for(const name of ['Rounded travel shorts','Rounded travel satchel','Rounded travel backpack','Separate midsole','Rounded shoe upper','Molded knife pleats','Ankle-length dress with soft folds','Denim hips','Rounded sleeve','Fabric cap','Swept peak'])assert.ok(!off.includes(name),look+' '+name);
  assert.equal(buyWardrobe(state,'terminal','blue-trousers'),'purchased');
  rig.dress(equippedOutfit(state));
  assert.ok(!visible(rig).includes('Starter underwear opaque shorts'),look);
  for(const p of starterKitFor(look))setWardrobeEquipped(state,p.id,true);
  rig.dress(equippedOutfit(state));assert.deepEqual(visible(rig,true),original,look);
  rig.root.traverse(o=>{o.geometry?.dispose();o.material?.dispose?.();});
 }
});
