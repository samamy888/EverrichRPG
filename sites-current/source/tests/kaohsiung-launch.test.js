import assert from 'node:assert/strict';
import test from 'node:test';
import {liveAirportRegistry,defaultAirportEntry} from '../airports/registry.js';
import {approachDoorX,worldAt,passageLanding,passageCrossing,limitAtPassageWalls} from '../engine/passages.js';
test('new games start in Kaohsiung with twelve visible playable rooms and no hidden route to TPE',()=>{
 const a=liveAirportRegistry.airport('khh');
 assert.equal(defaultAirportEntry(),a.entryZone);
 assert.equal(a.entryZone,'khh-curb');
 assert.equal(a.map.stations.filter(([id])=>!a.map.hiddenStations.includes(id)).length,12);
 for(const id of Object.keys(a.rooms)){
  const room=a.rooms[id];
  assert.equal(typeof room.decorate,'function');
  for(const d of liveAirportRegistry.doors(id)){
   const target=liveAirportRegistry.owner(d.to);assert.equal(target.airport.id,'khh');
   const p=passageLanding(d,d.center,liveAirportRegistry.doors(d.to)),box=target.room.bounds;
   assert.ok(p.x>box.minX&&p.x<box.maxX&&p.z>box.minZ&&p.z<box.maxZ,id);
  }
 }
 assert.equal(liveAirportRegistry.resolve('tpe','khh').zone,'plaza');
});
test('KHH exterior and hall doors share a centreline and forward keyboard guidance',()=>{
 const a=liveAirportRegistry.doors('khh-curb')[0],b=liveAirportRegistry.doors('khh-checkin')[0];
 assert.equal(a.center,b.center);
 assert.equal(approachDoorX([a],{x:a.center,z:1.13},0,-1,-.5),0);
 const at=worldAt(b,-1.08);
 assert.equal(approachDoorX([b],at,0,-1,-.5),0);
 assert.equal(approachDoorX([b],at,.7,-1,.25),.25);
});

test('KHH check-in goes through one departure hub before opening to opposite wings, while the public corridor reaches domestic arrivals',()=>{
 const a=liveAirportRegistry.airport('khh'),d=liveAirportRegistry.doors('khh-checkin');
 assert.ok(d.find(p=>p.to==="khh-departure"));
 assert.ok(!d.some(p=>p.to==="khh-lounge"||p.to==="khh-east"));
 assert.equal(liveAirportRegistry.doors("khh-airside-u").find(p=>p.to==="khh-lounge").axis,"z");
 assert.equal(liveAirportRegistry.doors("khh-airside-u").find(p=>p.to==="khh-east").dir,-1);
 assert.ok(a.map.stations.find(r=>r[0]==='khh-lounge')[1]<a.map.stations.find(r=>r[0]==='khh-checkin')[1]);
 assert.ok(a.map.stations.find(r=>r[0]==='khh-east')[1]>a.map.stations.find(r=>r[0]==='khh-checkin')[1]);
 assert.deepEqual(liveAirportRegistry.links('khh-link'),['khh-curb','khh-domestic']);
 assert.equal(a.rooms['khh-link'].belts[0].dir,-1);
});

test('public lifts, elevated sightseeing, and the ground route are distinct',()=>{
 const doors=id=>liveAirportRegistry.doors('khh-'+id);
 const connections=(origin,target)=>doors(origin).find(p=>p.to==='khh-'+target);
 assert.equal(connections('curb','arrival'),undefined);
 assert.equal(connections('arrival','link'),undefined);
 assert.equal(connections('arrival','domestic').kind,'door');
 assert.equal(connections('curb','link').kind,'door');
 for(const [from,to,a,b] of [['checkin','arrival','3F','1F'],['arrival','checkin','1F','3F'],
                           ['link','domestic','空橋','1F'],['domestic','link','1F','空橋']]){
  const lift=connections(from,to);
  assert.equal(lift.kind,'lift');
  assert.equal(lift.fromFloor,a);assert.equal(lift.toFloor,b);
  assert.match(lift.label,/1F|3F|空橋/);
 }
});

test('openings sharing the front wall do not block each other',()=>{
 const doors=liveAirportRegistry.doors('khh-checkin');
 const front=doors.filter(e=>e.axis==='z'&&e.dir===1);
 assert.equal(front.length,2);assert.equal(front[0].edge,front[1].edge);
 for(const d of front){
  const from=worldAt(d,-.20),to=worldAt(d,.12);
  assert.deepEqual(limitAtPassageWalls(doors,to),to);
  assert.equal(passageCrossing(doors,from,to),d);
 }
 const blank={x:-3.4,z:5.37};
 assert.ok(limitAtPassageWalls(doors,blank).z<front[0].edge);
});
