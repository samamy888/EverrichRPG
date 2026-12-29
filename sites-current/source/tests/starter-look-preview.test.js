import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {looks} from '../character-looks.js';
import {normalizeLook,renderLookChoices} from '../character-menu.js';
import {createStarterLookPreview,fullBodyLookSource} from '../starter-look-preview.js';
import {animateStarterPage,renderStarterProgress,starterDirection} from '../starter-motion.js';

const element=()=>({
 kids:[],attrs:{},events:{},style:{},animations:[],
 append(...children){this.kids.push(...children);},
 replaceChildren(...children){this.kids=children;},
 setAttribute(key,value){this.attrs[key]=value;},
 addEventListener(key,callback){this.events[key]=callback;},
 animate(frames,options){this.animations.push({frames,options});return {finished:Promise.resolve()};}
});
const doc={createElement:element};

test('the eight starter cards use distinct full-body assets rendered from the game rigs',()=>{
 const state={appearance:'female-campus',coins:74,crystals:2};
 const choices=renderLookChoices(doc,state.appearance,id=>{state.appearance=id;},{fullBody:true});
 const buttons=choices.kids.flatMap(bucket=>bucket.kids[1].kids);
 const thumbs=buttons.map(button=>button.kids[0]);
 assert.equal(buttons.filter(b=>b.attrs['data-look-option'].startsWith('female')).length,4);
 assert.equal(buttons.find(b=>b.attrs['aria-pressed']==='true').attrs['data-look-option'],'female-campus');
 for(const b of buttons){
  const id=b.attrs['data-look-option'];
  assert.equal(normalizeLook(id),id);
  b.events.click();
  assert.deepEqual(state,{appearance:id,coins:74,crystals:2});
  assert.equal(buttons.filter(n=>n.attrs['aria-pressed']==='true').length,1);
 }
 assert.equal(thumbs.length,8);
 assert.equal(new Set(thumbs.map(x=>x.attrs.src)).size,8);
 assert.deepEqual(new Set(thumbs.map(x=>x.attrs.src)),new Set(Object.keys(looks).map(fullBodyLookSource)));
 for(const thumbnail of thumbs){
  const image=readFileSync(new URL('../public/'+thumbnail.attrs.src,import.meta.url));
  assert.equal(image.subarray(1,4).toString(),'PNG');
  assert.equal(image.readUInt32BE(16),340);assert.equal(image.readUInt32BE(20),420);
 }
});
test('selecting a different avatar updates the full-body feature and descriptive label',()=>{
 const {root,choose}=createStarterLookPreview(doc,'male',{reduced:()=>true});
 const [stage,copy]=root.kids;
 assert.equal(stage.kids[0].attrs.src,fullBodyLookSource('male'));
 choose('female-trip');
 assert.equal(stage.kids.length,1);
 assert.equal(stage.kids[0].attrs.src,fullBodyLookSource('female-trip'));
 assert.equal(copy.kids[1].textContent,looks['female-trip'].label);
 assert.equal(stage.kids[0].animations.length,0);
});
test('onboarding movement advances, reverses and respects reduced motion',()=>{
 assert.equal(starterDirection(1,2),1);assert.equal(starterDirection(3,2),-1);
 const a=element(),b=element();animateStarterPage([a],1,2);animateStarterPage([b],3,2);
 assert.match(a.animations[0].frames[0].transform,/30px/);
 assert.match(b.animations[0].frames[0].transform,/-30px/);
 animateStarterPage([a,b],2,3,{reduced:true});assert.equal(a.animations.length,1);
 const bar=renderStarterProgress(doc,2,1,{motion:false});
 assert.equal(bar.kids[1].kids[1].attrs['aria-current'],'step');
 assert.equal(bar.kids[0].kids[0].style.transform,'scaleX(1)');
});
