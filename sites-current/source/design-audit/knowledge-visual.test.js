// Supplemental live art acceptance. Each original scene check is scoped separately.

// knowledge-visual.test.js
{
const {default:test}=await import("node:test");
const {default:assert}=await import("node:assert/strict");
const {readFileSync}=await import("node:fs");
const {warmupRevision}=await import("../public/portal/lobby-warmup.mjs");
const {runway}=await import("../public/portal/runway-motion.mjs");
const {nextGate}=await import("../public/portal/runway-motion.mjs");
const {freshRunway}=await import("../public/portal/runway-motion.mjs");
const {drawLobbyCover}=await import("../public/portal/lobby-cover.mjs");
const {aircraftPolygonCount}=await import("../public/portal/runway-scene.mjs");
const {worldPosition}=await import("../public/portal/runway-scene.mjs");
const {projectWorld}=await import("../public/portal/runway-scene.mjs");
const {gateGeometry}=await import("../public/portal/runway-scene.mjs");
const {gateOpening}=await import("../public/portal/runway-scene.mjs");
const {aircraftWingspan}=await import("../public/portal/runway-scene.mjs");
const {gatePassOpacity}=await import("../public/portal/runway-scene.mjs");
const {sceneryTiles}=await import("../public/portal/runway-scene.mjs");
const {roadScrollCycle}=await import("../public/portal/runway-scene.mjs");
const {clipRunwayNear}=await import("../public/portal/runway-scene.mjs");
const {drawRunway3D}=await import("../public/portal/runway-scene.mjs");
test('new lobby thumbnail renders actual polygon runway scene using same game renderer',()=>{
 const home=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.match(home,/canvas id="runwayCover"/);
 assert.match(home,new RegExp(String.raw`lobby-cover\.mjs\?v=${warmupRevision}(?![0-9])`));
 assert.doesNotMatch(home,/夕陽跑道|<svg/);
 assert.doesNotMatch(home,/class="traveler|characters\/full/);
 let faces=0;const ctx={globalAlpha:1,createLinearGradient:()=>({addColorStop(){}}),fillRect(){},beginPath(){},lineTo(){},moveTo(){},closePath(){},fill(){faces++},stroke(){},fillText(){}};
 assert.equal(drawLobbyCover({width:1200,height:720,getContext:()=>ctx}),true);
 assert.ok(faces>100);
});
}
