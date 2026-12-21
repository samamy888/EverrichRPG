import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three/webgpu';
import {createLiveDollPreview} from '../live-doll-preview.js';

function surface(main='WebGL 2'){
 const jobs=new Map();let frame=0;
 const node=()=>({textContent:'',classList:{add(){}},setAttribute(){}});
 const body={dataset:{renderer:main}};
 const win={
  devicePixelRatio:2,
  requestAnimationFrame:fn=>{jobs.set(++frame,fn);return frame;},
  cancelAnimationFrame:id=>jobs.delete(id),addEventListener(){},removeEventListener(){},
 };
 const host={isConnected:true,clientWidth:103,clientHeight:140,children:[],ownerDocument:{defaultView:win,body,createElement:node},
  replaceChildren(...nodes){this.children=nodes;for(const n of nodes)n.parentNode=this;}
 };
 const tick=async()=>{
  const list=[...jobs.values()];jobs.clear();for(const cb of list)cb();
  await new Promise(r=>setImmediate(r));
 };
 return {host,node,tick};
}
test('preview mounts the matching C model and renders new equipment in the same GPU canvas',async()=>{
 const {host,node,tick}=surface();const frames=[];let removed=false,opts;
 const canvas=node();
 const p=createLiveDollPreview(T,host,{createRenderer:incoming=>{opts=incoming;return {
  domElement:canvas,init:async()=>{},setClearColor(){},setPixelRatio(){},setSize(){},
  render(scene,camera){
   frames.push({rig:scene.children.find(n=>n.name.startsWith('C miniature')).name,
    hat:scene.getObjectByName('Paper doll wide hat').visible,
    bag:scene.getObjectByName('Paper doll camera bag').visible,
    hand:scene.getObjectByName('Paper doll right wrist').visible,
    validFrame:camera.right>0&&camera.top>0});
  },dispose(){removed=true;}
 };}});
 p.show('female-city',{head:'hat',bag:'navy-camera-bag',rightHand:'navy-watch'});
 await tick();await tick();
 assert.equal(opts.forceWebGL,true);
 assert.equal(host.children[0],canvas);
 assert.deepEqual(frames[0],{rig:'C miniature · female-city',hat:true,bag:true,hand:true,validFrame:true});
 p.show('female-city',{bag:'navy-camera-bag'});
 await tick();
 assert.deepEqual(frames[1],{rig:'C miniature · female-city',hat:false,bag:true,hand:false,validFrame:true});
 p.dispose();assert.ok(removed);assert.deepEqual(host.children,[]);
});
test('an unavailable 3D backend leaves a status, never a painted substitute',async()=>{
 const {host,tick}=surface('unavailable');
 const p=createLiveDollPreview(T,host,{createRenderer:()=>assert.fail('no second attempt on unavailable graphics')});
 p.show('male',{});
 await tick();await tick();
 assert.equal(host.children[0].textContent,'無法啟用 3D 預覽');
 p.dispose();
});

test('comparison frames two matching 3D rigs in one view with actual changed equipment meshes',async()=>{
 const {host,node,tick}=surface();
 host.clientWidth=240;
 let output, disposed=0, renderers=0;
 const p=createLiveDollPreview(T,host,{createRenderer:()=>{renderers++;return {
  domElement:node(),init:async()=>{},setClearColor(){},setPixelRatio(){},setSize(){},dispose(){disposed++;},
  render(scene,camera){
   scene.updateMatrixWorld(true);
   output=scene.children.filter(r=>r.name.startsWith('C miniature')).map(r=>({
    name:r.name,bag:r.getObjectByName('Paper doll camera bag').visible,
    hat:r.getObjectByName('Paper doll wide hat').visible,
    position:r.getWorldPosition(new T.Vector3()).project(camera),
   }));
  }
 };}});
 p.compare('female-city',{head:'hat'},{head:'hat',bag:'tide-satchel'});
 await tick();await tick();
 assert.equal(renderers,1);
 assert.deepEqual(output.map(o=>[o.name,o.hat,o.bag]),[['C miniature · female-city',true,false],['C miniature · female-city',true,true]]);
 assert.ok(output[0].position.x<-.4&&output[1].position.x>.4);
 assert.ok(Math.abs(output[0].position.y-output[1].position.y)<.00001);
 p.dispose();assert.equal(disposed,1);
});
