import test from 'node:test';
import assert from 'node:assert/strict';
import {drawTpeOtherLevel,tpeOtherLevelPosition} from '../airports/taoyuan-other-levels.js';
const doc={createElementNS(_ns,tag){return {tag,attrs:{},children:[],setAttribute(k,v){this.attrs[k]=String(v)},append(n){this.children.push(n)}}}};
// Public upper floors now use drawT2PublicLevel via the live dispatcher.
const cases={'1F':'tpe-baggage-1f','2F':'tpe-arrival-2f'};
test('only the displayed active floor shows the current pin, with no route controls',()=>{
 for(const [level,current] of Object.entries(cases)){
  const active=drawTpeOtherLevel(doc,{current,level});
  assert.equal(active.attrs.viewBox,'0 0 420 289');
  assert.equal(active.children.filter(n=>n.attrs.class==='tpe3f-pin').length,1);
  assert.equal(active.children.find(n=>n.attrs.class==='tpe3f-pin').attrs['data-player-marker'],'true');
  const elsewhere=drawTpeOtherLevel(doc,{current:'t2hall',level});
  assert.equal(elsewhere.children.filter(n=>n.attrs.class==='tpe3f-pin').length,0);
  assert.ok(elsewhere.children.every(n=>!['a','button'].includes(n.tag)&&!Object.hasOwn(n.attrs,'tabindex')));
 }
 assert.equal(drawTpeOtherLevel(doc,{current:'t2hall',level:'RF'}),null);
});
test('marker projects using world position and remains inside its mapped room',()=>{
 const bounds={minX:-10,maxX:10,minZ:-5,maxZ:5};
 const a=tpeOtherLevelPosition('tpe-meet-1f',{x:-20,z:-10},bounds,'1F');
 const b=tpeOtherLevelPosition('tpe-meet-1f',{x:20,z:10},bounds,'1F');
 assert.ok(a.x>=30&&b.x<=198&&a.y>=52&&b.y<=236&&a.x<b.x&&a.y<b.y);
 assert.equal(tpeOtherLevelPosition('tpe-meet-1f',{},bounds,'2F'),null);
});
