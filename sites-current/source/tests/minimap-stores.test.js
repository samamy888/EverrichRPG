import assert from 'node:assert/strict';
import test from 'node:test';
import {airsideU} from '../airports/kaohsiung-u.js';
import {liveAirportRegistry} from '../airports/registry.js';
import {createMinimap,localStoreLabels,mapProjection} from '../minimap.js';
function el(tag){return {tag,attrs:{},children:[],setAttribute(k,v){this.attrs[k]=String(v)},replaceChildren(...kids){this.children=kids},append(...kids){this.children.push(...kids)}};}
const room=id=>liveAirportRegistry.owner(id).room;
test('each KHH shop map labels exactly and only the shops in its own local bounds',()=>{
 const groups={};
 for(const [id,count] of [['khh-lounge',9],['khh-east',6],[airsideU,2],['khh-checkin',0]]){
  const {bounds,points}=room(id);
  const labels=localStoreLabels(bounds,points,mapProjection(bounds,148,220,72));
  assert.equal(labels.length,count,id);
  groups[id]=labels.map(x=>x.title);
  const rows=Object.groupBy(labels,l=>l.y);
  for(const row of Object.values(rows)){
   row.sort((a,b)=>a.x-b.x);
   assert.ok(row.every((p,i)=>p.x-p.width/2>=4&&p.x+p.width/2<=216&&(!i||p.x-p.width/2>=row[i-1].x+row[i-1].width/2)));
  }
 }
 assert.ok(!groups['khh-east'].some(x=>x.startsWith('西翼')));
 assert.ok(!groups['khh-lounge'].some(x=>x.startsWith('東翼')));
 assert.deepEqual(groups[airsideU],['好饗廚房','港都旅途選物']);
});
test('switching local minimap clears previous labels, resets projection and tracks native coordinates',()=>{
 const layout=el('g'),player=el('g'),svg=el('svg'),button=el('button');
 button.classList={toggle(k,on){this[k]=on}};
 button.querySelector=()=>svg;
 const els={'#miniMap':button,'#miniPlayer':player,'#miniLayout':layout};
 const mini=createMinimap({querySelector:k=>els[k],createElementNS:(_,tag)=>el(tag)});
 const show=id=>{const r=room(id);mini.setZone(r.bounds,r.points,r.blocks??[],r.title);return r};
 const west=show('khh-lounge');
 assert.equal(layout.children.filter(n=>n.attrs.class==='mini-store-name').length,9);
 assert.equal(svg.attrs.viewBox,'0 0 220 148');
 assert.deepEqual(layout.children.filter(n=>n.attrs['data-gate']).map(n=>n.textContent),['27','28','29','30','31','32']);
 const [x,y]=mapProjection(west.bounds,148,220,72).point(west.spawn.x,west.spawn.z);
 mini.move(west.spawn,0);
 assert.ok(player.attrs.transform.startsWith(`translate(${x} ${y})`));
 show('khh-east');
 assert.equal(layout.children.filter(n=>n.attrs.class==='mini-store-name').length,6);
 assert.ok(!button.attrs['aria-label'].includes('西翼'));
 assert.deepEqual(layout.children.filter(n=>n.attrs['data-gate']).map(n=>n.textContent),['21','22','23','24','25','26']);
 show('khh-checkin');
 assert.equal(svg.attrs.viewBox,'0 0 160 100');
 assert.equal(button.classList['mini-retail-map'],false);
 assert.ok(!layout.children.some(n=>n.tag==='text'));
});

test('yellow mainline marker follows the same world coordinates and clears across bounds',()=>{
 const layout=el('g'),player=el('g'),svg=el('svg'),button=el('button');
 button.classList={toggle(){}};
 button.querySelector=()=>svg;
 const mini=createMinimap({querySelector:id=>({'#miniMap':button,'#miniLayout':layout,'#miniPlayer':player})[id],createElementNS:(_,tag)=>el(tag)});
 const bounds={minX:0,maxX:20,minZ:0,maxZ:20};
 mini.setZone(bounds,[],[],'教學區');
 const mark=layout.children.at(-1);
 assert.equal(mark.attrs.display,'none');
 mini.move({x:1,z:2},0);
 const initial=player.attrs.transform;
 mini.setQuest({x:2,z:9});
 assert.equal(mark.attrs.display,'inline');
 assert.equal(mark.attrs.transform,`translate(${mapProjection(bounds).point(2,9).join(' ')})`);
 assert.match(button.attrs['aria-label'],/黃圈/);
 assert.equal(player.attrs.transform,initial);
 mini.setQuest({x:12,z:3});
 assert.equal(mark.attrs.transform,`translate(${mapProjection(bounds).point(12,3).join(' ')})`);
 mini.setZone({minX:-30,maxX:-10,minZ:-15,maxZ:15},[],[],'另一區');
 assert.equal(mark.attrs.display,'none');
 assert.doesNotMatch(button.attrs['aria-label'],/黃圈/);
 mini.setZone(bounds,[],[],'教學區');
 assert.equal(mark.attrs.display,'inline');
 mini.setQuest(null);
 assert.equal(mark.attrs.display,'none');
});

test('Taoyuan shop labels clear when entering other zones and preserve the scent interaction',async()=>{
 const {tpeStorePoint}=await import('../airports/taoyuan-store-map.js');
 const b={minX:-18,maxX:18,minZ:-4.5,maxZ:7.15},projection=mapProjection(b,148,220,72);
 const pointsByZone={
  terminal:[{id:'shop',x:-4,z:-2.5},{id:'portal',x:4.7,z:-2.65}],
  gateWalk:[{id:'beauty',x:-9.02,z:-2.72},{id:'cinema',x:-4.7,z:-2.33}],
  dPier:[{id:'lounge',x:8.8,z:-2.5}]
 };
 const names=(zone)=>localStoreLabels(b,pointsByZone[zone].map(p=>tpeStorePoint(zone,p)),projection).map(x=>x.title);
 assert.deepEqual(names('terminal'),['二航精品櫃','香氛・雨後森林']);
 assert.deepEqual(names('gateWalk'),['美妝選物']);
 assert.deepEqual(names('dPier'),[]);
 assert.equal(tpeStorePoint('terminal',pointsByZone.terminal[1]).id,'portal');
});
