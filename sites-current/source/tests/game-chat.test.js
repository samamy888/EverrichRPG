import test from 'node:test';
import assert from 'node:assert/strict';
import {chatPlacement,lockChatBackground} from '../game-chat.js';

test('collapsed chat reaches the midpoint; expanded chat starts just below info, without covering the joystick',()=>{
 const p=chatPlacement({height:800,infoBottom:86,stickTop:676});
 assert.deepEqual(p,{end:666,expandedTop:96,collapsedTop:400});
});
test('desktop footer, short layouts and onscreen keyboards retain clearance',()=>{
 assert.equal(chatPlacement({height:800,infoBottom:112,footerTop:736}).end,726);
 const short=chatPlacement({height:330,infoBottom:78,stickTop:222});
 assert.deepEqual(short,{end:212,expandedTop:88,collapsedTop:137});
 const keyboard=chatPlacement({height:800,infoBottom:86,stickTop:676,visibleBottom:515});
 assert.equal(keyboard.end,503);
 assert.ok(keyboard.collapsedTop>=keyboard.expandedTop);
});

test('chat makes outside controls inert, then restores only what it changed',()=>{
 const root={},veil={},play={inert:false},overlay={inert:true},deck={inert:false};
 const undo=lockChatBackground({children:[play,root,overlay,veil,deck]},root,veil);
 assert.equal(play.inert,true);assert.equal(deck.inert,true);
 assert.equal(root.inert,undefined);assert.equal(veil.inert,undefined);
 undo();assert.equal(play.inert,false);assert.equal(deck.inert,false);assert.equal(overlay.inert,true);
});
