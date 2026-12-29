// Supplemental live art acceptance. Each original scene check is scoped separately.

// c-full-cast.test.js
{
const {default:assert}=await import("node:assert/strict");
const {test}=await import("node:test");
const T=await import("three/webgpu");
const {taoyuanAirport}=await import("../airports/registry.js");
const {createAirportCrowd}=await import("../airport-crowd.js");
const {crowdFor}=await import("../airport-crowd.js");
const {createKaohsiungAirport}=await import("../airports/kaohsiung.js");
const {airportStaffFor}=await import("../airports/c-airport-staff.js");
const {caseArmFit}=await import("../airports/c-airport-staff.js");
const {skirtLegFit}=await import("../airports/c-airport-staff.js");
const {advanceKhhDeparture}=await import("../airports/kaohsiung-departure.js");
const {checkpointBands}=await import("../airports/kaohsiung-departure.js");
test('walking skirt legs and trolley arms use bounded proportions',()=>{
 for(const hem of [.14,.19,.275]){
  const leg=skirtLegFit(hem);
  assert.ok(leg.center+leg.height*.5<=hem+.04500001);
  assert.ok(leg.center-leg.height*.5>=.06799);
  assert.ok(leg.hip<.1 && leg.width<.13);
 }
 const ax=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
 const a=[.221,.748,-.008],grip=[.456,.624,-.175],e=caseArmFit(a,grip);
 assert.ok(ax(a,e)<.24&&ax(e,grip)<.24);
});
}

// c-proportions.test.js
{
const {test}=await import("node:test");
const {default:assert}=await import("node:assert/strict");
const T=await import("three/webgpu");
const {cHeight}=await import("../c-proportions.js");
const {cHeightScale}=await import("../c-proportions.js");
const {cBeanFace}=await import("../c-proportions.js");
const {createAirportCrowd}=await import("../engine/crowd-model.js");
const {wait}=await import("../engine/crowd-model.js");
const {clerk}=await import("../engine/crowd-model.js");
const {walk}=await import("../engine/crowd-model.js");
test('C study keeps the soles on the floor and scales limbs separately from the head',()=>{
 assert.equal(cHeight(0),0);
 assert.equal(cHeight(.087),.087);
 for(const p of [.11,.43,.86])assert.ok(Math.abs(cHeight(p-.00001)-cHeight(p+.00001))<.00005);
 assert.ok(cHeight(.4)<.31);
 assert.ok(cHeight(.8)<.62);
 assert.ok(cHeight(1.4)>1.23);
 assert.equal(cHeightScale(1),1.09);
});
test('oval painted eyes survive crowd animation and roles keep their distinct geometry',()=>{
 const g=new T.Group(),crowd=createAirportCrowd({T,g,id:'khh-departure',khh:true,cFigurine:true,list:[wait(0,0),clerk(0,1,'security'),clerk(0,2,'passport'),walk(0,3,0,4,1)]});
 const eyes=new T.Color(),m=new T.Matrix4();
 const faces=g.getObjectByName('CROWD · faces');
 const heads=g.getObjectByName('C travelers · carved short-neck heads');const hm=new T.Matrix4();
 for(let i=0;i<24;i++){
  crowd.animate(i*.13,0);
  let beans=0;
  for(let p=0;p<faces.count;p++){
   faces.getColorAt(p,eyes);
   if(eyes.getHex()!==cBeanFace.ink)continue;
   beans++;faces.getMatrixAt(p,m);
   const w=Math.hypot(...m.elements.slice(0,3)),h=Math.hypot(...m.elements.slice(4,7));
   assert.ok(h/w>1.7&&h/w<2.3);
   heads.getMatrixAt(Math.floor((beans-1)/2),hm);
   const headHeight=Math.hypot(...hm.elements.slice(4,7));
   assert.ok(h/headHeight>.175&&h/headHeight<.197);
  }
  assert.equal(beans,8);
  assert.equal(g.getObjectByName('C travelers · painted smile').count,4);
  assert.ok(g.children.every(batch=>batch.count<=batch.instanceMatrix.count));
 }
 crowd.dispose();
});
test('NPC nose is sculpted into its head, with a small point and no separate nose bead',async()=>{
 const {crowdFaceGeometry,crowdFaceFront}=await import('../engine/c-crowd-face.js');
 const g=crowdFaceGeometry(T);
 const p=g.attributes.position;
 assert.ok(p.array.every(Number.isFinite));
 assert.ok(g.attributes.normal.array.every(Number.isFinite));
 assert.ok(crowdFaceFront(0,1.063)>crowdFaceFront(0,1.11)+.022);
 const mid=p.count;assert.ok(mid>=1000&&mid<2400);
 g.dispose();
});
}

// c-toon.test.js
{
const {default:assert}=await import("node:assert/strict");
const {test}=await import("node:test");
const T=await import("three/webgpu");
const {createAirportCrowd}=await import("../engine/crowd-model.js");
const {wait}=await import("../engine/crowd-model.js");
const {clerk}=await import("../engine/crowd-model.js");
test('NPC batches keep role colors and share toon material and a mapped face guide',()=>{
 const g=new T.Group(),a=createAirportCrowd({T,g,id:'khh-departure',khh:true,cFigurine:true,
   list:[wait(-3,0),clerk(-1,0,'security'),clerk(1,0,'passport'),clerk(3,0,'beauty')]});
 a.animate(0,0);
 const h=g.getObjectByName('C travelers · carved short-neck heads');
 assert.equal(h.count,4);
 assert.ok(h.material.isMToonNodeMaterial&&h.material.shadingShiftTexture);
 assert.equal(h.geometry.attributes.uv.count,h.geometry.attributes.position.count);
 for(const batch of g.children.filter(x=>x.count>0)){assert.ok(batch.material.isMToonNodeMaterial,batch.name);assert.ok(batch.instanceColor);}
 const c=new T.Color();const colors=[];
 for(let i=0;i<h.count;i++){h.getColorAt(i,c);colors.push(c.getHex());}
 assert.ok(new Set(colors).size>1);
 a.dispose();
});
}

// everrich-uniform.test.js
{
const {test}=await import("node:test");
const {default:assert}=await import("node:assert/strict");
const T=await import("three/webgpu");
const {everrichUniformFor}=await import("../airports/everrich-uniform.js");
const {everrichNavy}=await import("../airports/everrich-uniform.js");
const {everrichCoral}=await import("../airports/everrich-uniform.js");
const {createKaohsiungAirport}=await import("../airports/kaohsiung.js");
const {createAirportCrowd}=await import("../airport-crowd.js");
const {crowdFor}=await import("../airport-crowd.js");
test('EVERRICH uniform variants apply to retail staff only',()=>{
 assert.equal(everrichUniformFor({role:'airport'},true),null);
 assert.equal(everrichUniformFor({role:'traveler'},false),null);
 assert.equal(everrichUniformFor({role:'beauty'},true).jacket,everrichCoral);
 assert.equal(everrichUniformFor({role:'shop'},false).jacket,everrichNavy);
 assert.equal(everrichUniformFor({role:'store',kind:'watch'},true).variant,'boutique');
 const khh=createKaohsiungAirport();
 const cases=['khh-checkin','khh-lounge','khh-east','terminal','gateWalk','dPier','t2hall'];
 for(const id of cases){
  const g=new T.Group(),room=khh.rooms[id];
  const group=createAirportCrowd({T,id,g,room,cFigurine:true});
  group.animate(0,0);
  const staff=(room?.crowd??crowdFor(id)).filter(p=>everrichUniformFor(p,true)).length;
  assert.equal(g.userData.everrichUniforms,staff,id);
  const fig=g.getObjectByName('C travelers · carved short-neck heads');
  assert.equal(fig.count,g.userData.counts.travelers+g.userData.counts.staff,id);
  group.dispose();
 }
});
}
