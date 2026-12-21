import test from 'node:test';
import assert from 'node:assert/strict';
import {renderControlsHelp} from '../controls-help.js';

test('the controls guide provides separate, scannable desktop and phone descriptions',()=>{
 const createElement=tag=>({tag,children:[],append(...nodes){this.children.push(...nodes);}});
 const root=renderControlsHelp({createElement});
 const expected=['移動','轉鏡頭','切換人稱','互動','地圖','聊天室','戰鬥'];
 const groups=root.children.map(section=>{
  const [heading,list]=section.children;
  assert.equal(section.tag,'section');
  assert.equal(heading.tag,'h3');
  assert.equal(list.tag,'dl');
  assert.deepEqual(list.children.map(row=>row.children[0].textContent),expected);
  assert.ok(list.children.every(row=>row.children[0].tag==='dt'&&row.children[1].tag==='dd'));
  return [heading.textContent,Object.fromEntries(list.children.map(row=>row.children.map(c=>c.textContent)))];
 });
 assert.deepEqual(groups.map(([label])=>label),['電腦','手機']);
 assert.match(groups[0][1]['聊天室'],/Enter.*送出/);
 assert.match(groups[0][1]['戰鬥'],/空白鍵.*Q/);
 assert.match(groups[1][1]['移動'],/左下搖桿/);
 assert.match(groups[1][1]['聊天室'],/同區.*送出/);
});
