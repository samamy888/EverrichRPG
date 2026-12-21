import test from 'node:test';
import assert from 'node:assert/strict';
import {cleanSignatureInput,signatureLength,signatureLimit} from '../player-card-editor.js';

test('signature editor counts characters consistently and turns pasted lines into a single line',()=>{
 assert.equal(cleanSignatureInput('  去看海\n\n然後喝咖啡  '),'去看海 然後喝咖啡');
 assert.equal(signatureLength(' 🌊 窗邊 '),4);
 assert.equal(signatureLength('🌊'.repeat(signatureLimit)),60);
 assert.equal(cleanSignatureInput(' \n '),'');
});

test('name card can copy its UID, save normalized text, and block over-limit edits',async()=>{
 const {renderPlayerCardEditor}=await import('../player-card-editor.js');
 const make=tag=>({tag,children:[],events:{},attributes:{},value:'',isConnected:true,classList:{toggle(){}},
  append(...xs){this.children.push(...xs);},setAttribute(k,v){this.attributes[k]=v;},addEventListener(k,fn){this.events[k]=fn;}});
 const find=(root,predicate)=>predicate(root)?root:root.children.map(x=>find(x,predicate)).find(Boolean);
 const saved=[],copied=[];
 const editor=renderPlayerCardEditor({createElement:make},{
  name:'旅人',portrait:'test.webp',load:async()=>({uid:'ABC234567HJK',signature:'原本的簽名'}),
  copy:async uid=>copied.push(uid),save:async signature=>{saved.push(signature);return {signature};}
 });
 await editor.load();
 const field=find(editor,n=>n.id==='playerSignature');
 const copy=find(editor,n=>n.attributes['aria-label']==='複製玩家 UID');
 const submit=find(editor,n=>n.type==='submit');
 assert.equal(field.value,'原本的簽名');
 assert.equal(copy.disabled,false);
 await copy.events.click();
 assert.deepEqual(copied,['ABC234567HJK']);
 field.value='到海邊\n看看';field.events.input();
 await editor.events.submit({preventDefault(){}});
 assert.deepEqual(saved,['到海邊 看看']);
 assert.equal(field.value,'到海邊 看看');
 field.value='海'.repeat(61);field.events.input();
 assert.equal(submit.disabled,true);
 await editor.events.submit({preventDefault(){}});
 assert.deepEqual(saved,['到海邊 看看']);
});
