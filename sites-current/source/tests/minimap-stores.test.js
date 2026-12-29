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

test('merged Taoyuan central shops and rotated local wings retain labels and correct marker orientation',async()=>{
 const {tpeStorePoint}=await import('../airports/taoyuan-store-map.js');
 const {centralBounds,centralRetailPoints}=await import('../airports/taoyuan-central-layout.js');
 const {t2WingSpace}=await import('../airports/taoyuan-t2-wing-space.js');
 const {c5BrowsePoint}=await import('../airports/taoyuan-c5-street.js');
 const {dBelt}=await import('../airport-finish.js');
 const layout=el('g'),player=el('g'),svg=el('svg'),button=el('button');
 button.classList={toggle(){}};button.querySelector=()=>svg;
 const mini=createMinimap({querySelector:id=>({'#miniMap':button,'#miniLayout':layout,'#miniPlayer':player})[id],createElementNS:(_,tag)=>el(tag)});
 const names=()=>layout.children.filter(n=>n.attrs.class==='mini-store-name').map(n=>n.textContent);
 mini.setZone(centralBounds,centralRetailPoints,[],'中央免稅中庭');
 assert.deepEqual(names(),['二航精品櫃','香氛・雨後森林']);
 mini.setZone(t2WingSpace.dPier.bounds,[],[],'D 區',dBelt,1);
 assert.deepEqual(names(),[]);
 mini.move({x:0,z:.25},0);const before=player.attrs.transform;
 mini.move({x:5,z:.25},0);const after=player.attrs.transform;
 const coords=s=>s.match(/translate\(([^ )]+) ([^ )]+)/).slice(1).map(Number);
 assert.equal(coords(before)[0],coords(after)[0]);assert.ok(coords(after)[1]<coords(before)[1]);
 assert.ok(layout.children.some(n=>n.attrs.class==='mini-belt-arrow'));
 mini.setZone(t2WingSpace.gateWalk.bounds,[tpeStorePoint('gateWalk',c5BrowsePoint)],[],'C 區',null,-1);
 assert.deepEqual(names(),['美妝選物']);
 mini.move({x:0,z:.25},0);const start=coords(player.attrs.transform);
 mini.move({x:5,z:.25},0);const end=coords(player.attrs.transform);
 assert.equal(start[0],end[0]);assert.ok(end[1]>start[1]);
 mini.setQuest({x:5,z:.25,kind:'route'});
 assert.ok(button.attrs['aria-label'].includes('黃圈'));
 mini.setZone(centralBounds,centralRetailPoints,[],'中央免稅中庭');
 assert.deepEqual(names(),['二航精品櫃','香氛・雨後森林']);
});

test('reflected terminal floor axes align compact map position, heading and walkway arrows',()=>{
 const layout=el('g'),player=el('g'),svg=el('svg'),button=el('button');button.classList={toggle(){}};button.querySelector=()=>svg;
 const mini=createMinimap({querySelector:id=>({'#miniMap':button,'#miniLayout':layout,'#miniPlayer':player})[id],createElementNS:(_,tag)=>el(tag)});
 const b={minX:-8,maxX:8,minZ:-12,maxZ:12};
 mini.setZone(b,[],[],'入境走廊',null,{xx:1,xz:0,zx:0,zz:-1});
 mini.move({x:0,z:4},0);
 const [x,y]=mapProjection(b).point(0,-4);
 assert.match(player.attrs.transform,new RegExp(`translate\\(${x} ${y}\\) rotate\\(0\\)`));
});
