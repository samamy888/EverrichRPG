import test from 'node:test';
import assert from 'node:assert/strict';
import {mainMenuActions,settingsMenuActions,returnToLobby} from '../menu-navigation.js';

test('main menu has no separate flight, sources, weather, or reset entry',()=>{
 assert.deepEqual(mainMenuActions({}).map(([label])=>label),['委託','好友與訪島','機場地圖','設定','返回遊戲']);
});
test('settings leads to gameplay, instructions, and reset confirmation through separate callbacks',()=>{
 const called=[];
 const actions=settingsMenuActions(Object.fromEntries(['gameplay','controls','reset','back'].map(key=>[key,()=>called.push(key)])));
 assert.deepEqual(actions.map(([label])=>label),['玩法設定','操作說明','重新開始','回選單']);
 actions.forEach(([,fn])=>fn());
 assert.deepEqual(called,['gameplay','controls','reset','back']);
});

test('back from airport settings writes the game save before navigating to lobby',()=>{
 const order=[];
 const actions=settingsMenuActions({back:()=>returnToLobby({save:()=>order.push('save'),navigate:()=>order.push('lobby')})});
 actions.find(([label])=>label==='回選單')[1]();
 assert.deepEqual(order,['save','lobby']);
});
