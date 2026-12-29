// Supplemental live art acceptance. Each original scene check is scoped separately.

// gate23-reading.test.js
{
const {default:assert}=await import("node:assert/strict");
const {test}=await import("node:test");
const {gate23ReadingBlocks}=await import("../airports/kaohsiung-gates.js");
const {dressGate23Reading}=await import("../airports/kaohsiung-gates.js");
const {inlineKhhGateData}=await import("../airports/kaohsiung-gates.js");
const {gateToWing}=await import("../airports/kaohsiung-gates.js");
const {khhGatePoint}=await import("../airports/kaohsiung-gates.js");
const overlaps=(a,b)=>a.minX<b.maxX&&b.minX<a.maxX&&a.minZ<b.maxZ&&b.minZ<a.maxZ;
test('Gate 23 gets a curved bookcase behind the existing seat rows, not by the scanner',()=>{
 const shelves=gate23ReadingBlocks();
 assert.equal(shelves.length,11);
 for(const b of shelves){
  assert.ok(b.maxZ<-2.08);
  assert.ok(b.maxX<.815);
  assert.ok(b.minZ>-6.11);
 }
 const nodes=[];
 dressGate23Reading({},(_,color,x,y,z,w,h,d)=>{const n={color,x,y,z,w,h,d,rotation:{}};nodes.push(n);return n;});
 assert.equal(nodes.filter(n=>n.name?.includes('shelf')).length,44);
 assert.equal(nodes.filter(n=>n.name?.includes('collection')).length,99);
 assert.ok(new Set(nodes.filter(n=>n.name?.includes('shelf')).map(n=>n.rotation.y)).size>8);
 const east=inlineKhhGateData('khh-east');
 const gate=east.points.find(p=>p.id==='khh-boarding');
 assert.deepEqual(gate,gateToWing('khh-east',khhGatePoint(23)));
 const passage={minX:gate.x-.17,maxX:gate.x+.17,minZ:gate.z-.17,maxZ:gate.z+.17};
 assert.ok(!east.blocks.some(b=>overlaps(b,passage)));
 assert.equal(inlineKhhGateData('khh-lounge').blocks.length,37);
});
}

// kaohsiung-halls.test.js
{
const {default:test}=await import("node:test");
const {default:assert}=await import("node:assert/strict");
const {liveAirportRegistry}=await import("../airports/registry.js");
const {checkinIslands}=await import("../airports/kaohsiung-halls.js");
const {checkinFacilities}=await import("../airports/kaohsiung-halls.js");
const {arrivalsFacilities}=await import("../airports/kaohsiung-halls.js");
const {worldAt}=await import("../engine/passages.js");
test('layout has four central islands plus separate 3F and 1F facilities',()=>{
 assert.deepEqual(checkinIslands.map(f=>f.label),['A','B','C','D']);
 assert.ok(checkinIslands.every(f=>Math.abs(f.x)<13));
 assert.ok(checkinFacilities.find(f=>f.key==='info').x===0);
 assert.ok(arrivalsFacilities.find(f=>f.key==='info').x>0);
 assert.ok(arrivalsFacilities.find(f=>f.key==='lost').x<0);
 assert.ok(arrivalsFacilities.find(f=>f.key==='store').x>0);
 assert.ok(liveAirportRegistry.links('khh-arrival').includes('khh-pickup'));
 assert.deepEqual(liveAirportRegistry.links('khh-pickup'),['khh-arrival']);
});


test('fifteen retail shops are walk-in and distinct from the aisle',()=>{
 const shops=['khh-lounge','khh-east'].flatMap(id=>{
  const {room}=liveAirportRegistry.owner(id);
  return room.points.filter(p=>p.id==='khh-retail').map(p=>{
   const s=p.shop;
   assert.ok((p.z-s.z)*s.dir>1);
   assert.ok(room.blocks.every(b=>!(s.x>b.minX&&s.x<b.maxX&&s.z+.22*s.dir>b.minZ&&s.z+.22*s.dir<b.maxZ)),s.key+': open entry');
   assert.ok(s.items.length&&s.items.every(([title,body])=>title&&body));
   return s;
  });
 });
 assert.equal(shops.length,15);
 assert.equal(new Set(shops.map(s=>s.title)).size,shops.length);
 assert.equal(shops.filter(s=>s.source.includes('街景可見')).length,12);
});
}

// kaohsiung-retail-ceiling.test.js
{
const {default:test}=await import("node:test");
const {default:assert}=await import("node:assert/strict");
const {roofStations}=await import("../airports/kaohsiung-retail-ceiling.js");
const {roofY}=await import("../airports/kaohsiung-retail-ceiling.js");
const {vaultedCeiling}=await import("../airports/kaohsiung-retail-ceiling.js");
const {ceilingInSightline}=await import("../airports/kaohsiung-retail-ceiling.js");
const {liveAirportRegistry}=await import("../airports/registry.js");
test('both long rooflines count even bays and keep the aisle and shop mouths open',()=>{
 for(const id of ['khh-lounge','khh-east']){
  const {room}=liveAirportRegistry.owner(id);
  const {minX,maxX}=room.bounds,stations=roofStations(minX,maxX);
  assert.ok(stations.length>8);
  assert.ok(stations[0]>minX&&stations.at(-1)<maxX);
  const first=stations[1]-stations[0];
  assert.ok(stations.slice(1).every((v,i)=>Math.abs(v-stations[i]-first)<1e-7));
  const roof=vaultedCeiling;
  assert.ok(roof.springZ<roof.edgeZ&&roof.edgeZ<roof.ribTipZ);
  assert.ok(roof.ribTipZ>=2&&roofY(roof.edgeZ)>roofY(roof.springZ)+1.00);
  assert.ok(roofY(roof.edgeZ)>6.20&&roofY(roof.ribTipZ)>6.55&&roofY(roof.ribTipZ)<6.80);
  for(const p of room.points.filter(p=>p.shop)){
   assert.ok(p.shop.dir===1||(p.shop.z>roof.springZ&&roofY(p.shop.z)>5.35));
  }
 }
});
}

// kaohsiung-retail-finish.test.js
{
const {default:test}=await import("node:test");
const {default:assert}=await import("node:assert/strict");
const {facadeInSightline}=await import("../airports/kaohsiung-retail-finish.js");
const {finishFor}=await import("../airports/kaohsiung-retail-finish.js");
const {retailFor}=await import("../airports/kaohsiung-retail.js");
const {retailBlocks}=await import("../airports/kaohsiung-retail.js");
test('all fifteen stores have a material profile and new displays leave a central entry',()=>{
 const profiles=new Set();
 for(const id of ['khh-lounge','khh-east']){
  const all=retailFor(id),blocks=retailBlocks(id);
  for(const s of all){
   const style=finishFor(s.kind);
   assert.ok(style&&style.height>=2.6&&style.height<=3);
   profiles.add(style);
   const z=s.z+s.dir*.51;
   assert.ok(blocks.every(b=>!(s.x>b.minX&&s.x<b.maxX&&z>b.minZ&&z<b.maxZ)),s.key);
  }
 }
 assert.equal(profiles.size,11);
});
}

// khh-2f-entry.test.js
{
const {default:assert}=await import("node:assert/strict");
const {readFileSync}=await import("node:fs");
const {default:test}=await import("node:test");
const T=await import("three");
const {OrthographicCamera}=await import("three");
const {Vector3}=await import("three");
const {liveAirportRegistry}=await import("../airports/registry.js");
const {moveInRoom}=await import("../engine/room-movement.js");
const {insideRect}=await import("../engine/room-movement.js");
const {baseShopView}=await import("../airports/kaohsiung-shop-camera.js");
const {avatarRenderY}=await import("../engine/third-person-camera.js");
const {thirdPersonFrame}=await import("../engine/third-person-camera.js");
const {thirdPersonHalfHeight}=await import("../engine/third-person-camera.js");
const {expeditionCabin}=await import("../airports/sea-expedition.js");
const {arrivalStairCut}=await import("../airports/kaohsiung-2f-corridor.js");
const {passageCrossing}=await import("../engine/passages.js");
const {passageLanding}=await import("../engine/passages.js");
const {limitAtPassageWalls}=await import("../engine/passages.js");
const id='khh-arrival-corridor';

test('2F real room art builds sixteen steps and continuous handrails',()=>{
 const room=liveAirportRegistry.owner(id).room, root=new T.Group(), labels=[];
 const box=(g,c,x,y,z,w,h,d)=>{
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c}));m.position.set(x,y,z);g.add(m);return m;
 };
 const texture=(w,h,paint)=>{
  paint(new Proxy({},{get(_target,key){return key==='createLinearGradient'?()=>({addColorStop(){}}):()=>{}},set(){return true}}),w,h);return new T.Texture();
 };
 const sign=(_g,s)=>labels.push(s);
 room.decorate({T,g:root,box,sign,own:o=>o,texture});
 const treads=root.getObjectsByProperty('name','down stair tread');
 assert.equal(treads.length,16);
 for(const m of treads)assert.ok(Math.abs(room.walkHeight({z:m.position.z})-m.position.y-.12)<1e-7);
 assert.equal(root.getObjectsByProperty('name','continuous sloped handrail').length,2);
 assert.ok(labels.some(s=>s.includes('1F')));
});
}

// khh-2f-mural.test.js
{
const {default:test}=await import("node:test");
const {default:assert}=await import("node:assert/strict");
const T=await import("three");
const {khh2fMuralBand:band}=await import("../airports/kaohsiung-harbour-mural.js");
const {paintKhhHarbourMural}=await import("../airports/kaohsiung-harbour-mural.js");
const {khh2fStairs}=await import("../airports/kaohsiung-2f-corridor.js");
const {khh2fBounds}=await import("../airports/kaohsiung-2f-corridor.js");
const {khh2fBlocks}=await import("../airports/kaohsiung-2f-corridor.js");
const {dressKhh2fCorridor}=await import("../airports/kaohsiung-2f-corridor.js");
test('the western harbour mural spans four whole bays but leaves opposite glazing and stair artwork',()=>{
 const g=new T.Group(),paintCallbacks=[];
 const box=(p,c,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c}));m.position.set(x,y,z);p.add(m);return m;};
 const scene=dressKhh2fCorridor({g,T,box,own:o=>o,texture:(_w,_h,paint)=>(paintCallbacks.push(paint),null)});
 const mural=g.getObjectByName('2F · continuous original Kaohsiung harbour panorama');
 assert.ok(mural&&mural.parent.name.includes('west'));
 assert.equal(mural.geometry.parameters.width,band.maxZ-band.minZ);
 assert.equal(paintCallbacks.filter(x=>x===paintKhhHarbourMural).length,1);
 const west=mural.parent;
 assert.ok(west.children.some(x=>x.name==='2F · translucent window'));
 assert.ok(!west.children.some(x=>['2F · translucent window','2F · original landscape lightbox'].includes(x.name)&&x.position.z>band.minZ&&x.position.z<band.maxZ));
 assert.ok(g.getObjectByName('2F · east scenic wall').children.some(x=>x.name==='2F · translucent window'));
 assert.ok(khh2fBounds.minZ<khh2fStairs.exit && khh2fBlocks.every(b=>!(b.minX<0&&b.maxX>0)));
 assert.equal(g.getObjectsByProperty('name','down stair tread').length,16);
 scene.view(null,{x:-5,y:2,z:2});
 assert.equal(west.visible,false);
});
test('mural painting uses original procedural colour without fetching a photo',()=>{
 const calls=[],props={createLinearGradient:()=>({addColorStop:(x,v)=>calls.push(v)})};
 paintKhhHarbourMural(new Proxy(props,{get:(o,k)=>o[k]??(()=>calls.push(k))}),2048,416);
 assert.ok(calls.includes('#0c5479')&&calls.includes('#a6e2df'));
 assert.ok(calls.filter(a=>a==='fill').length>5);
});
}

// khh-arrival-refresh.test.js
{
const {default:test}=await import("node:test");
const {default:assert}=await import("node:assert/strict");
const T=await import("three");
const {arrivalRefresh:a}=await import("../airports/kaohsiung-arrival-refresh.js");
const {arrivalFrontRanges}=await import("../airports/kaohsiung-arrival-refresh.js");
const {arrivalLineCrossesFacade}=await import("../airports/kaohsiung-arrival-refresh.js");
const {dressKhhArrival}=await import("../airports/kaohsiung-arrival-refresh.js");
const {createKaohsiungAirport}=await import("../airports/kaohsiung.js");
const {moveInRoom}=await import("../engine/room-movement.js");
const {insideRect}=await import("../engine/room-movement.js");
const {passagesFor}=await import("../walk-passages.js");
const {passageCrossing}=await import("../walk-passages.js");
const {passageLanding}=await import("../walk-passages.js");
const {limitAtPassageWalls}=await import("../walk-passages.js");
const {worldAt}=await import("../walk-passages.js");
const {entranceBlocked}=await import("../passage-entrance.js");
const {arrivalsFacilities}=await import("../airports/kaohsiung-halls.js");
const {arrivalsMeeting}=await import("../airports/kaohsiung-halls.js");
const {arrivalsSeats}=await import("../airports/kaohsiung-halls.js");
test('the public meeting area clusters seats and waiting travellers off the passage spine',()=>{
 const room=createKaohsiungAirport().rooms['khh-arrival'];
 assert.equal(room.fixtures,arrivalsSeats);
 assert.equal(arrivalsSeats.length,4);
 assert.ok(arrivalsSeats.every(s=>s.x<-5&&s.z===arrivalsMeeting.z));
 const waiting=room.crowd.filter(p=>p.role==='traveler'&&p.to===undefined&&p.z<-.5);
 assert.equal(waiting.length,3);
 assert.ok(waiting.every(p=>p.x<-5 && p.z< -1.70 && p.z>arrivalsMeeting.z));
 assert.equal(room.points.find(p=>p.id==='lounge').x,arrivalsMeeting.x);
});
}

// khh-baggage-claim.test.js
{
const {default:test}=await import("node:test");
const {default:assert}=await import("node:assert/strict");
const T=await import("three");
const {liveAirportRegistry}=await import("../airports/registry.js");
const {khhBaggage}=await import("../airports/kaohsiung-baggage.js");
const {khhBaggageRoom}=await import("../airports/kaohsiung-baggage.js");
const {airportMapJump}=await import("../airport-map-jump.js");
const {floorOfKhh}=await import("../airports/kaohsiung-floorplan.js");
const {khhFloors}=await import("../airports/kaohsiung-floorplan.js");
const {insideRect}=await import("../engine/room-movement.js");
const {moveInRoom}=await import("../engine/room-movement.js");
const {passageCrossing}=await import("../engine/passages.js");
const {passageLanding}=await import("../engine/passages.js");
const {limitAtPassageWalls}=await import("../engine/passages.js");
test('both original baggage carousels render and carry looping luggage independently',()=>{
 const g=new T.Group(),labels=[];
 const geo=(p,c,x,y,z,w,h,d)=>{
  const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c}));mesh.position.set(x,y,z);p.add(mesh);return mesh;
 };
 const sign=(p,s,...args)=>{labels.push(s);return geo(p,0x000000,...args,.3,.02);};
 const a=khhBaggageRoom.decorate({T,g,box:geo,disc:geo,sign,own:o=>o});
 assert.deepEqual(labels.slice(0,2),['A  行李轉盤','B  行李轉盤']);
 for(const side of ['A','B']){
  assert.ok(g.getObjectByName('Baggage '+side+' · silver bumper'));
  assert.ok(g.getObjectByName('Baggage '+side+' · red waiting line'));
  const luggage=g.getObjectsByProperty('name','Baggage '+side+' · moving suitcase');
  assert.equal(luggage.length,5);
  a.animate(0);const x=luggage[0].position.x;
  a.animate(4);assert.notEqual(luggage[0].position.x,x);
 }
});
}

// khh-character.test.js
{
const {default:assert}=await import("node:assert/strict");
const {test}=await import("node:test");
const {clerkMotion}=await import("../airports/kaohsiung-character.js");
const {crowdShoeLift}=await import("../airports/kaohsiung-character.js");
const {khhUniform}=await import("../airports/kaohsiung-character.js");
const {longSkirt}=await import("../airports/kaohsiung-character.js");
const {playerShoeLift}=await import("../airports/kaohsiung-character.js");
const {shortSkirt}=await import("../airports/kaohsiung-character.js");
const {skirtGait}=await import("../airports/kaohsiung-character.js");
const {trolleyPose}=await import("../airports/kaohsiung-character.js");
const {travelLook}=await import("../airports/kaohsiung-character.js");
const {crowdPose}=await import("../engine/crowd-model.js");
const {walk}=await import("../engine/crowd-model.js");
test('KHH traveler wardrobe mixes trousers, denim, short and long skirts without changing heights',()=>{
 const clothes=Array.from({length:12},(_,i)=>travelLook(i%2?'female':'male',i));
 assert.deepEqual(new Set(clothes),new Set(['denim','short-skirt','trousers','long-skirt']));
 assert.ok(shortSkirt.h < longSkirt.h);
});

test('luggage maintains clear separation from feet and rolls forward while traveler walks',()=>{
 const trip=walk(0,0,3,0,1);
 for(let t=0;t<10;t+=.023){
  const p=crowdPose(trip,0,t),next=crowdPose(trip,0,t+.023);
  assert.ok(next.distance+1e-7>=p.distance);
  const bag=trolleyPose(p.gait,p.bob,p.distance),[x,y,z]=bag.case,[hx,hy,hz]=bag.grip;
  assert.ok(x-.263/2>.18+.129+.10 && z<-.53 && y>.18);
  assert.ok(hx<x&&hz>z&&hy>y&&hy<.69);
  assert.ok(bag.wheelRoll>=0&&bag.wheelRoll<2*Math.PI);
 }
});
test('uniform roles differ and clerk motion offers greeting, restocking and reduced motion',()=>{
 assert.equal(new Set(['beauty','gifts','airport','coach'].map(k=>khhUniform(k).style)).size,4);
 assert.ok(clerkMotion(2.26,0,false).wave>.6);
 assert.ok(clerkMotion(6.8,0,false).stock>.98);
 assert.equal(clerkMotion(6.8,0,false,false).stock,0);
 assert.deepEqual(clerkMotion(2.15,0,true),{wave:0,stock:0});
});
}

// khh-checkin-queue-display.test.js
{
const {default:assert}=await import("node:assert/strict");
const {default:test}=await import("node:test");
const {createKaohsiungAirport}=await import("../airports/kaohsiung.js");
const {checkinColumns}=await import("../airports/kaohsiung-halls.js");
const {checkinFlightBoard}=await import("../airports/kaohsiung-halls.js");
const {checkinIslands}=await import("../airports/kaohsiung-halls.js");
const {checkinRails}=await import("../airports/kaohsiung-halls.js");
const {publicBlock}=await import("../airports/kaohsiung-halls.js");
const {worldAt}=await import("../engine/passages.js");
test('large raised departure display fits between columns without closing the public hall centerline',()=>{
 const a=createKaohsiungAirport(),room=a.rooms['khh-checkin'];
 const [west,east]=checkinColumns,board=checkinFlightBoard;
 assert.ok(east.x-west.x>=8);
 assert.ok(board.x-board.w/2>=west.x&&board.x+board.w/2<=east.x);
 assert.ok(board.y-board.h/2>4.60&&board.y+board.h/2<room.style.clearHeight);
 for(const {x,z,diameter} of checkinColumns)assert.ok(room.blocks.some(b=>{
  const p=publicBlock(x,z,diameter,diameter);return b.minX===p.minX&&b.maxX===p.maxX&&b.minZ===p.minZ&&b.maxZ===p.maxZ;
 }));
 for(const p of room.blocks)assert.ok(!(p.minX<.90&&p.maxX>-.90&&p.minZ<1.45&&p.maxZ>-.30),'unbroken cross-hall access axis');
});
}

// khh-u.test.js
{
const {default:test}=await import("node:test");
const {default:assert}=await import("node:assert/strict");
const {liveAirportRegistry}=await import("../airports/registry.js");
const {airsideU}=await import("../airports/kaohsiung-u.js");
const {uBounds}=await import("../airports/kaohsiung-u.js");
const {uVoid}=await import("../airports/kaohsiung-u.js");
const {uBlocks}=await import("../airports/kaohsiung-u.js");
const {uShopPoints}=await import("../airports/kaohsiung-u.js");
const {uBranchX}=await import("../airports/kaohsiung-u.js");
const {uMapPosition}=await import("../airports/kaohsiung-u.js");
const {wingLocalVector}=await import("../airports/kaohsiung-u.js");
const {departureHub}=await import("../airports/kaohsiung-departure.js");
const {resolveKhhDestination}=await import("../airports/kaohsiung-departure.js");
const {insideRect}=await import("../engine/room-movement.js");
const {moveInRoom}=await import("../engine/room-movement.js");
const {passageLanding}=await import("../engine/passages.js");
test('arcade uses three distinct window treatments and glass shop sides above a low plinth',async()=>{
 const T=await import('three'),{renderAirportRoom}=await import('../engine/terminal-room.js');
 const initial=globalThis.document;
 globalThis.document={createElement(){return {getContext:()=>new Proxy({},{get:(_,k)=>k==='createLinearGradient'?()=>({addColorStop(){}}):()=>{},set(){return true;}})}}};
 try{
  const scene=new T.Scene(),g=new T.Group(),{room}=liveAirportRegistry.owner(airsideU);
  const box=(into,color,x,y,z,w,h,l)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,l),new T.MeshStandardMaterial({color}));m.position.set(x,y,z);into.add(m);return m;};
  const sign=(into,label,x,y,z,w)=>box(into,0xffffff,x,y,z,w,.28,.025);
  const art=renderAirportRoom({id:airsideU,room,scene,T,g,box,disc:box,sphere:box,sign});
  const glass=[],plinth=[],mats=new Set(),counters=[];
  g.traverse(m=>{
   if(m.name.includes('transparent storefront cheek'))glass.push(m);
   if(m.name.includes('low storefront side'))plinth.push(m);
   if(m.name.includes('visible counter'))counters.push(m);
   if(['west daylight','central colored window','east daylight'].some(k=>m.name.endsWith(k)))mats.add(m.material.map);
  });
  assert.equal(2,counters.length);
  assert.equal(glass.length,4);
  assert.ok(glass.every(m=>m.material.transparent&&m.material.opacity<.3));
  assert.ok(plinth.every(m=>new T.Box3().setFromObject(m).max.y<.78));
  assert.equal(mats.size,3);
  art.view({x:4,y:0,z:.25},{x:14,y:2.1,z:.25},0,true);
  const windows=g.getObjectByName('KHH central arcade · glazing and green walls');
  assert.ok(windows.visible);
  art.view({x:4,y:0,z:.25},{x:14,y:11,z:8},0,true);
  assert.equal(windows.visible,false);
 }finally{globalThis.document=initial;}
});
}
