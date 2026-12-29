import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three/webgpu';
import {buyWardrobe,equippedOutfit,setWardrobeEquipped} from '../paper-doll.js';
import {makeCFigurine,cLookIds} from '../c-figurine.js';
import {setCToonPlayer} from '../c-toon.js';
import {newWalkCycle,updateWalkCycle} from '../chibi-rig.js';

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
