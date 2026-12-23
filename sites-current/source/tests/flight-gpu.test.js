import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildFlightGeometry} from '../gpu/flight-gpu.mjs';
import {createFlightRenderer} from '../public/portal/flight-renderer.mjs';
import {runwayModelAssets as assets,gateGeometry,sceneryTiles} from '../public/portal/runway-scene.mjs';
import {freshRunway} from '../public/portal/runway-motion.mjs';
function harness(){
 const counts={fills:0,loaded:0,rendered:0,disposed:0};
 const ctx={createLinearGradient:()=>({addColorStop(){}}),fillRect(){},beginPath(){},lineTo(){},moveTo(){},closePath(){},fill(){counts.fills++},stroke(){},fillText(){},globalAlpha:1};
 const doc={createElement:()=>({style:{},setAttribute(){},addEventListener(type,fn){this[type]=fn},getContext:()=>null,remove(){this.removed=true}})};
 const canvas={ownerDocument:doc,getContext:()=>ctx,style:{},dataset:{},after(c){this.gpu=c},parentElement:{append(){}}};
 const state={motion:freshRunway(),phase:'intro',flight:null,selected:-1,roadOffset:10};
 const makeCanvas=()=>({...doc.createElement(),getContext:()=>({isContextLost:()=>false})});
 const loadGPU=async()=>{counts.loaded++;return {createFlightGPU:()=>({render(){counts.rendered++},dispose(){counts.disposed++},info:()=>({calls:12,triangles:4000})})}};
 return {canvas,counts,state,makeCanvas,loadGPU};
}
test('GPU triangles are derived from exact CPU aircraft, terminal and gate models',()=>{
 const geometry=buildFlightGeometry(assets.aircraft,([x,y,z])=>[x*gateGeometry.aircraftXScale,y-.8,z]);
 const p=geometry.getAttribute('position'),color=geometry.getAttribute('color');
 assert.equal(p.count,color.count);assert.equal(p.count%3,0);
 assert(p.count>=assets.aircraft.length*3);assert([...p.array].every(Number.isFinite));
 for(const f of [...assets.sideTiles,assets.tower,assets.gate(2).fs,assets.gate(3).fs]){
  const g=buildFlightGeometry(f);assert(g.getAttribute('position').count>=36);
 }
 geometry.dispose();
});
test('missing WebGL2, forced CPU, and import failure keep full CPU fallback',async()=>{
 for(const options of [{makeCanvas:()=>({setAttribute(){},style:{},getContext:()=>null})},{search:'?renderer=cpu'},{loadGPU:async()=>{throw Error('bundle load failed')}}]){
  const h=harness(),r=createFlightRenderer(h.canvas,{makeCanvas:h.makeCanvas,loadGPU:h.loadGPU,...options});
  await r.start();r.render(900,500,1,h.state);
  assert.equal(r.mode(),'cpu');assert(h.counts.fills>100);assert.equal(h.canvas.style.visibility??'visible','visible');
 }
});
test('only first successful GPU frame swaps canvas; context loss restores CPU without blocking play',async()=>{
 const h=harness(),r=createFlightRenderer(h.canvas,{makeCanvas:h.makeCanvas,loadGPU:h.loadGPU});
 r.render(900,500,1,h.state);const fills=h.counts.fills;
 await r.start();assert.equal(r.mode(),'cpu');assert.equal(h.canvas.gpu.style.visibility,'hidden');
 r.render(900,500,1,h.state);assert.equal(r.mode(),'webgl2');assert.equal(h.canvas.style.visibility,'hidden');assert.equal(h.counts.fills,fills);
 h.canvas.gpu.webglcontextlost({preventDefault(){}});r.render(900,500,1,h.state);
 assert.equal(r.mode(),'cpu');assert(h.counts.fills>fills);assert.equal(h.counts.disposed,1);
});
test('GPU render failure in first frame falls back immediately and never hides software canvas',async()=>{
 const h=harness(),r=createFlightRenderer(h.canvas,{makeCanvas:h.makeCanvas,loadGPU:async()=>({createFlightGPU:()=>({render(){throw Error('GPU failure')},dispose(){}})})});
 await r.start();r.render(900,500,1,h.state);
 assert.equal(r.mode(),'cpu');assert(h.counts.fills>100);assert.equal(h.canvas.style.visibility,'visible');
});
test('proxy workload: stable geometry is uploaded once; painter has hundreds of path fills vs bounded batches',()=>{
 const h=harness(),r=createFlightRenderer(h.canvas,{search:'?renderer=cpu'});
 const state={...h.state,phase:'question',flight:{index:0,questions:[{options:['A','B','C']}]},motion:{...freshRunway(),gate:.3}};
 const before=performance.now();
 for(let i=0;i<20;i++)r.render(900,500,1,{...state,roadOffset:i*1.7});
 const cpuMs=(performance.now()-before)/20,paths=h.counts.fills/20;
 // Batch budget: ground, tower, plane, shadow, gate, 3 labels + 2
 // instanced stripe/light meshes + each visible reused scenery tile.
 const maxGPUBatches=10+Math.max(...Array.from({length:20},(_,i)=>sceneryTiles(i*1.7).length));
 assert(paths>200);assert(maxGPUBatches<25);
 console.info('CPU painter average path fills:',paths.toFixed(1),'mock CPU ms/frame:',cpuMs.toFixed(2),'GPU scene batch upper bound:',maxGPUBatches,'(not actual GPU FPS)');
});
test('pending WebGL2 renderer waits until a non-playing phase, so race visuals never change mid-flight',async()=>{
 const h=harness(),r=createFlightRenderer(h.canvas,{makeCanvas:h.makeCanvas,loadGPU:h.loadGPU});
 await r.start();
 r.render(900,500,1,{...h.state,phase:'question',flight:{index:0,questions:[{options:['A','B','C']}]}});assert.equal(r.mode(),'cpu');
 r.render(900,500,1,h.state);assert.equal(r.mode(),'webgl2');
});
test('sustained slow frame intervals reduce GPU pixel ratio only, never gameplay or model geometry',async()=>{
 const h=harness(),ratios=[];let clock=0;
 const r=createFlightRenderer(h.canvas,{makeCanvas:h.makeCanvas,now:()=>clock,loadGPU:async()=>({createFlightGPU:()=>({render(w,h,ratio){ratios.push(ratio)},dispose(){},info:()=>({calls:15})})})});
 await r.start();
 for(let i=0;i<160;i++){clock+=40;r.render(900,500,2,h.state)}
 assert.equal(r.mode(),'webgl2');assert.equal(ratios[0],2);assert(ratios.at(-1)<2);assert(ratios.every(v=>v>=1.3&&v<=2));
});
