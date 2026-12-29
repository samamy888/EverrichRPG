// Supplemental live art acceptance. Each original scene check is scoped separately.

// starter-island-backdrop.test.js
{
const T=await import("three/webgpu");
const {default:assert}=await import("node:assert/strict");
const {default:test}=await import("node:test");
const {dressStarterIslandBackdrop}=await import("../starter-island-backdrop.js");
const {starterSky}=await import("../starter-island-backdrop.js");
const {starterIslandRoom:room}=await import("../starter-island.js");
const {starterSpawn}=await import("../starter-island.js");
const {starterDeparturePoint}=await import("../starter-island.js");
const {starterTaskGuide}=await import("../starter-island.js");
const build=()=>{
 const g=new T.Group(),owned=new Set();
 const scenery=dressStarterIslandBackdrop({T,g,own:x=>(owned.add(x),x)});
 g.updateMatrixWorld(true);
 return {g,scenery,owned};
};
test('island scenery uses six static batches, no imported textures or map geometry',()=>{
 const {scenery,owned}=build();
 assert.equal(scenery.children.length,6);
 assert.equal(owned.size,12);
 const meshes=scenery.children;
 assert.ok(meshes.every(m=>m.material.isMeshBasicMaterial&&!m.material.map&&m.geometry.attributes.position.count>6));
 assert.ok(meshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0)<12000);
 assert.equal(room.style.sky,starterSky);
 assert.deepEqual(room.points,[starterDeparturePoint,starterTaskGuide]);
 assert.deepEqual(room.bounds,{minX:-8.45,maxX:8.45,minZ:-4.3,maxZ:5.1});
});
test('sea reaches beyond the camera in every direction; no edge meets a mismatched sky',()=>{
 const {scenery}=build();
 const sea=scenery.children[0],colors=sea.geometry.attributes.color,p=sea.geometry.attributes.position;
 const sky=new T.Color(starterSky);
 for(let a=0;a<Math.PI*2;a+=Math.PI/64){
  const x=Math.cos(a)*88,z=Math.sin(a)*88;
  assert.ok(new T.Raycaster(new T.Vector3(x,5,z),new T.Vector3(0,-1,0)).intersectObject(sea).length);
 }
 for(let i=0;i<p.count;i++)if(Math.hypot(p.getX(i),p.getZ(i))>88)
  for(const [j,value] of [sky.r,sky.g,sky.b].entries())assert.ok(Math.abs(colors.array[i*3+j]-value)<1e-6);
});
}

// starter-island.test.js
{
const T=await import("three/webgpu");
const {default:assert}=await import("node:assert/strict");
const {default:test}=await import("node:test");
const {renderAirportRoom}=await import("../engine/terminal-room.js");
const {moveInRoom}=await import("../engine/room-movement.js");
const {starterIslandId}=await import("../starter-island.js");
const {starterIslandRoom:room}=await import("../starter-island.js");
const {starterDeparturePoint:stop}=await import("../starter-island.js");
const {starterShuttleBay:bay}=await import("../starter-island.js");
const {starterTaskGuide:sign}=await import("../starter-island.js");
const {atStarterStop}=await import("../starter-island.js");
test('the outdoor kit assembles its named shuttle and island station',()=>{
 const g=new T.Group(), labels=[], decals=[];
 const mesh=(root,c,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);root.add(m);return m;};
 const scene=new T.Scene();scene.add(g);
 const art=renderAirportRoom({id:starterIslandId,room,scene,T,g,box:mesh,disc:mesh,sphere:mesh,sign:(root,label,x,y,z)=>{labels.push(label);const decal={root,label,x,y,z,rotation:{}};decals.push(decal);return decal;}});
 const shuttle=g.getObjectByName('Starter Island · EVERRICH Coach');
 assert.ok(g.children.includes(shuttle));assert.deepEqual(shuttle.position.toArray(),[bay.x,0,bay.z]);
 assert.equal(shuttle.name,'Starter Island · EVERRICH Coach');
 const brand=decals.filter(d=>d.label==='everrich 昇恆昌');
 assert.equal(brand.length,2);
 assert.ok(brand.every(d=>d.root===shuttle));
 assert.deepEqual(brand.map(d=>d.rotation.y),[Math.PI,0]);
 assert.ok(brand[0].z<0&&brand[1].z>0);
 const bands=shuttle.children.filter(m=>m.name==='Coach · black horizontal livery');
 assert.equal(bands.length,2);
 assert.ok(bands.every(m=>m.material.color.getHex()===0x000000));
 assert.ok(brand.every((d,i)=>Math.abs(d.z)>Math.abs(bands[i].position.z)));
 assert.equal(shuttle.children.filter(m=>m.name==='Coach · tyre').length,6);
 const body=shuttle.children.find(m=>m.name.includes('wheel wells'));
 assert.equal(body.geometry.type,'ExtrudeGeometry');
 let disposed=false;body.geometry.addEventListener('dispose',()=>{disposed=true;});
 art.dispose();assert.ok(disposed);
 assert.ok(shuttle.children.length>=16&&labels.some(s=>s.includes('接駁站')));

});


test('boarding animation uses the same wordmark and a coach-length three-axle silhouette',async()=>{
 const {renderStarterShuttle}=await import('../starter-shuttle.js');
 const {shuttleWordmark}=await import('../shuttle-logo.js');
 const stub={createElement:()=>({append(){},setAttribute(){}})};
 const {panel}=renderStarterShuttle(stub);
 assert.equal(shuttleWordmark,'everrich 昇恆昌');
 assert.match(panel.innerHTML,/<title>everrich 昇恆昌<\/title><image[^>]*data:image\/png;base64,/);
 assert.match(panel.innerHTML,/<rect x="16" y="83"[^>]+fill="#000000"/);
 assert.equal((panel.innerHTML.match(/cy="108" r="8"/g)||[]).length,3);
});
}
