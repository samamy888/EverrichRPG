import test from 'node:test';
import assert from 'node:assert/strict';
import {atTaxiStop,islandTaxiFor,taxiChoices,taxiTrip} from '../island-home.js';
import {starterIslandRoom,starterIslandHomeRoom,starterTaxiBay} from '../starter-island.js';
import {insideRect} from '../engine/room-movement.js';
import {curbBounds} from '../departure-curb.js';

test('only a physical taxi stop can take settled players between districts',()=>{
 for(const from of ['plaza','khh-curb','khh-pickup','hq-street','starter-island']){
  const stop=islandTaxiFor(from);
  assert.equal(taxiChoices(from).length,3);
  for(const {id:to} of taxiChoices(from)){
   const game={profilePhase:'settled',coins:60,...(from==='starter-island'?{islandHome:true}:{})};
   assert.equal(taxiTrip(game,from,to,{x:99,z:99}),false);
   assert.equal(taxiTrip(game,from,to,stop),true);
   assert.equal(game.islandHome===true,to==='starter-island');
   assert.equal(game.coins,60);
  }
  assert.equal(taxiTrip({profilePhase:'training'},from,'plaza',stop),false);
  assert.equal(taxiTrip({profilePhase:'settled'},from,'hq-7f',stop),false);
 }
 assert.equal(atTaxiStop('hq-1f',{x:0,z:0}),false);
 assert.equal(taxiChoices('khh-east').length,0);
});
test('new taxi anchors are inside the walkable surface and not inside the parked vehicle',()=>{
 const stop=islandTaxiFor('starter-island');
 assert.ok(insideRect(starterIslandRoom.bounds,stop.x,stop.z));
 assert.equal(starterIslandRoom.blocks.some(b=>insideRect(b,stop.x,stop.z)),false);
 assert.ok(starterIslandHomeRoom.blocks.some(b=>insideRect(b,starterTaxiBay.x,starterTaxiBay.z)));
 assert.equal(starterIslandHomeRoom.blocks.some(b=>insideRect(b,stop.x,stop.z)),false);
 assert.equal(starterIslandHomeRoom.blocks.some(b=>insideRect(b,-3.9,4.78)),false);
 const tpe=islandTaxiFor('plaza');
 assert.ok(insideRect(curbBounds,tpe.x,tpe.z));
});
