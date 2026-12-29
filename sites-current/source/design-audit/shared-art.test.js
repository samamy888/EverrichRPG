// Supplemental live art acceptance. Each original scene check is scoped separately.

// curb-cars.test.js
{
const {default:assert}=await import("node:assert/strict");
const {default:test}=await import("node:test");
const {curbCarProfiles}=await import("../engine/curb-sedan.js");
test('Cross has its own taller cabin, upright hatch and larger wheels',()=>{
 const {altis,cross}=curbCarProfiles;
 assert.ok(cross.roof-altis.roof>.27);
 assert.ok(cross.rearBase<altis.rearBase-.55);
 assert.ok(cross.rearRoof-cross.rearBase<altis.rearRoof-altis.rearBase);
 assert.ok(cross.wheel>altis.wheel);
});
}

// headquarters.test.js
{
const {default:test}=await import("node:test");
const {default:assert}=await import("node:assert/strict");
const T=await import("three/webgpu");
const {headquartersPack}=await import("../headquarters.js");
const {headquartersFloors}=await import("../headquarters.js");
const {headquartersEntry}=await import("../headquarters.js");
const {isHeadquartersZone}=await import("../headquarters.js");
const {renderHeadquartersDirectory}=await import("../headquarters-ui.js");
const {liveAirportRegistry}=await import("../airports/registry.js");
const {airportSession}=await import("../airports/registry.js");
const {starterDestinations}=await import("../starter-profile.js");
const {renderAirportRoom}=await import("../engine/terminal-room.js");
const {nearbyFixture}=await import("../engine/npc-interaction.js");
const {headquartersStreetId}=await import("../headquarters-street.js");
const {headquartersStreetRoom}=await import("../headquarters-street.js");
const {enterIslandHome}=await import("../island-home.js");
const {insideRect}=await import("../engine/room-movement.js");
test('all floor models assemble with distinct geometry, and the roof has a skyline',()=>{
 const shape=(g,c,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);g.add(m);return m;};
 const fingerprints=[];
 for(const f of headquartersFloors){
  const g=new T.Group(),scene=new T.Scene();
  const component=renderAirportRoom({id:f.id,room:headquartersPack.rooms[f.id],scene,T,g,box:shape,disc:shape,sphere:shape,sign(){}});
  assert.ok(g.children.length>16);
  fingerprints.push(g.children.map(n=>n.position.toArray().join('/')).join(','));
  assert.equal(g.children.some(n=>n.position.y<-3),f.id==='hq-rooftop');
  component.dispose();
 }
 assert.equal(new Set(fingerprints).size,8);
});


test('the street model includes its two parked cars and the taxi off the walkable pavement',()=>{
 const shape=(g,c,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);g.add(m);return m;};
 const g=new T.Group(),scene=new T.Scene(),room=headquartersStreetRoom;
 const component=renderAirportRoom({id:headquartersStreetId,room,scene,T,g,box:shape,disc:shape,sphere:shape,sign(){}});
 const cars=g.children.filter(n=>n.userData.curbModel);
 assert.equal(cars.length,3);
 assert.ok(cars.every(c=>c.position.z>room.bounds.maxZ+1.2));
 const taxi=cars.find(c=>c.userData.curbModel==='cross');
 assert.equal(taxi.position.x,room.points[1].x);
 assert.ok(taxi.children.length>20);
 component.dispose();
});
}

// zone-backdrop.test.js
{
const {default:test}=await import("node:test");
const {default:assert}=await import("node:assert/strict");
const T=await import("three/webgpu");
const {backdropFor}=await import("../airports/backdrop-profiles.js");
const {liveAirportRegistry:airports}=await import("../airports/registry.js");
const {bounds}=await import("../route.js");
const {extraBounds}=await import("../airport-world.js");
const {northBounds}=await import("../north-layout.js");
const {aBounds}=await import("../a-layout.js");
const {bBounds}=await import("../b-concourse.js");
const {curbBounds}=await import("../departure-curb.js");
const {mountZoneBackdrop}=await import("../engine/zone-backdrop.js");
const {exposureFor}=await import("../airports/weather-exposure.js");
const {mountWeather}=await import("../engine/weather-renderer.js");
const zoneBounds=(zone,room)=>room.bounds??({north:northBounds,t1a:aBounds,t1gates:bBounds,plaza:curbBounds}[zone]??bounds[zone]??extraBounds[zone]);
const render=(zone,airport,room,scene=new T.Scene(),stage=new T.Group())=>{
 scene.background=new T.Color(0xaec7d5);
 return mountZoneBackdrop({T,scene,stage,bounds:zoneBounds(zone,room),profile:backdropFor(airport,zone),airportId:airport.id});
};

test('north background extends along the full pier, culls by sector and restores shared weather color',()=>{
 const zone='north',{airport,room}=airports.owner(zone);
 const scene=new T.Scene(),stage=new T.Group(),view=render(zone,airport,room,scene,stage);
 assert.equal(view.root.children.length,Math.ceil(738.0/64));
 const original=view.root.children[0].material.color.clone();
 assert.ok(view.root.children.every(x=>x.material===view.root.children[0].material));
 assert.ok(view.root.children[0].geometry.boundingSphere.center.x<-320);
 assert.ok(view.root.children.at(-1).geometry.boundingSphere.center.x>330);
 const light=new T.HemisphereLight(),sun=new T.DirectionalLight();
 const w=mountWeather({T,scene,stage,light,sun,exposure:exposureFor(room,airport,zone)});
 w.apply({cloud:1,rain:1},1);
 assert.ok(!view.root.children[0].material.color.equals(original));
 assert.equal(stage.children.length,1);
 w.dispose();
 assert.ok(view.root.children[0].material.color.equals(original));
 let m=0,g=0;view.root.children[0].material.addEventListener('dispose',()=>m++);
 for(const obj of view.root.children)obj.geometry.addEventListener('dispose',()=>g++);
 view.dispose();assert.equal(m,1);assert.equal(g,12);assert.equal(stage.children.length,0);
});

test('both split MRT platforms have sheltered station silhouettes outside the player and train',()=>{
 const results=[];
 for(const zone of ['tpe-mrt-a12','tpe-mrt-a13']){
  const {airport,room}=airports.owner(zone),profile=backdropFor(airport,zone),view=render(zone,airport,room);
  assert.equal(profile.kind,'mrt-station');assert.ok(view?.root.children.length);
  view.root.updateMatrixWorld(true);
  const b=zoneBounds(zone,room);
  // No new backdrop at the platform boundary, boarding zones or train body.
  for(const x of [-9,-4.78,0,4.78,9])for(const z of [-5.42,-4.55,-3.57,-2.43,-1.06,0,5.3]){
   const ray=new T.Raycaster(new T.Vector3(x,3.1,z),new T.Vector3(0,-1,0),0,3.1);
   assert.equal(ray.intersectObject(view.root).length,0,zone+': '+x+', '+z);
  }
  results.push(profile.offset);view.dispose();
 }
 assert.notEqual(results[0],results[1]);
});
}
