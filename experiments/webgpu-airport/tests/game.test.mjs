import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {belt,bRailBlocks,onBelt} from '../b-concourse.js';
import {airportWorld,linksFor,poiFor} from '../airport-world.js';
import {arrival,endOfWalk,isBlocked} from '../route.js';

test('airport graph and public route data',()=>{
 const ids=new Set([...Object.keys(airportWorld),'terminal','gateWalk','forest']);
 assert.equal(ids.size,14);
 for(const id of ids)for(const dst of linksFor(id))assert.ok(ids.has(dst),`${id} → ${dst}`);
 assert.equal(poiFor('atrium').find(p=>p.id==='escalator').target,'atriumDeck');
 assert.equal(poiFor('atriumDeck').find(p=>p.id==='escalator').target,'atrium');
 assert.equal(endOfWalk('terminal',9.3,.25),'gateWalk');
 assert.equal(endOfWalk('gateWalk',-14.7,.25),'terminal');
 assert.equal(isBlocked('terminal',arrival.fromForest.x,arrival.fromForest.z),false);
 assert.equal(onBelt({x:0,z:0}),true);
 assert.equal(onBelt({x:belt.maxX,z:0}),false);
 assert.equal(onBelt({x:0,z:1.34}),false);
 assert.equal(bRailBlocks(0,belt.maxZ+.15),true);
});

test('scene transitions, belt carrier, escalator, and perfume mirror', async()=>{
 const entries=new Map();
 const el=()=>({attrs:{},listeners:{},childNodes:[],dataset:{},style:{},classList:{toggle(){}},
  append(...e){this.childNodes.push(...e)},replaceChildren(...e){this.childNodes=e},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,v){this.listeners[k]=v},
  before(){},showModal(){this.open=true},close(){this.open=false},querySelector(){},
  getContext(){return new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(a,k)=>a[k]??(()=>{})});},
 });
 globalThis.document={addEventListener(){},body:el(),querySelector(k){if(!entries.has(k))entries.set(k,el());return entries.get(k);},createElement:el,createElementNS:el};
 globalThis.addEventListener=()=>{};globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};globalThis.localStorage={setItem(){}};
 const sourceURL=new URL('../game.js',import.meta.url);
 const source=await readFile(sourceURL,'utf8');
 const boot=source.indexOf('boot().catch(');assert.ok(boot>0);
 const js=source.slice(0,boot).replace(/from '([^']+)'/g,(_,p)=>`from '${p.startsWith('.')?new URL(p,sourceURL).href:import.meta.resolve(p)}'`) +
  '\nstate=initial();export {start,tick,ui,mini,stage,interact,playerPos,mode,player};';
 const game=await import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
 const {start,tick,ui,mini,stage,interact,player}=game;
 const at=(x,z,enter=true)=>{Object.assign(game.playerPos,{x,z});tick(0);if(enter)interact();};
 const click=title=>{const button=ui.actions.childNodes.find(n=>n.textContent===title);assert.ok(button,title);button.onclick();};
 for(const id of [...Object.keys(airportWorld),'terminal','gateWalk','forest']){
  start(id);tick(0);assert.equal(mini.button.hidden,false);
 }
 start('t1gates');at(-3,-.16,false);tick(.05);assert.ok(game.playerPos.x>-3);assert.equal(player.position.y,.092);
 at(-3,1.34,false);tick(.05);assert.equal(game.playerPos.x,-3);
 at(-12.12,2.55);assert.equal(game.mode,'t1hall');
 start('t2hall');at(7.4,-2.3);assert.equal(game.mode,'atrium');
 at(-9.35,-1.77);for(let i=0;i<50;i++)tick(.05);assert.equal(game.mode,'atriumDeck');assert.equal(player.position.y,3.14);
 at(-1.70,-3.18);for(let i=0;i<50;i++)tick(.05);assert.equal(game.mode,'atrium');
 at(8.30,.30);assert.equal(game.mode,'terminal');
 at(4.7,-2.65);click('拿起試香紙');click('在櫃前看看');
 const mirror=stage.getObjectByName('C · mirror glimpse');
 assert.equal(mirror.material.opacity,0);for(let i=0;i<50;i++)tick(.05);assert.ok(mirror.material.opacity>.9);
 at(4.7,-2.65);click('走進鏡子');assert.equal(game.mode,'forest');
 at(-5.1,3.25);assert.equal(game.mode,'terminal');
});
