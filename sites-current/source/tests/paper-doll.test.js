import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three/webgpu';
import {buyWardrobe,equippedOutfit,setWardrobeEquipped} from '../paper-doll.js';
import {makeCFigurine} from '../c-figurine.js';
import {setCToonPlayer} from '../c-toon.js';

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
