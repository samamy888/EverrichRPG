import test from 'node:test';
import assert from 'node:assert/strict';
import {islandButler,hasIslandButler,islandNameFor,islandGreetingFor,setIslandText} from '../island-house.js';
import {starterIslandRoom} from '../starter-island.js';
import {insideRect} from '../engine/room-movement.js';
test('butler is available only at home after completing the first shuttle quest',()=>{
 for(const s of [{},{islandHome:true,profilePhase:'training',starterPractice:127},{islandHome:true,profilePhase:'settled',starterPractice:63},{profilePhase:'settled',starterPractice:127}])assert.equal(hasIslandButler(s),false);
 assert.ok(hasIslandButler({islandHome:true,profilePhase:'settled',starterPractice:127}));
 assert.ok(insideRect(starterIslandRoom.bounds,islandButler.x,islandButler.z));
 assert.ok(!starterIslandRoom.blocks.some(b=>insideRect(b,islandButler.x,islandButler.z)));
});
test('local island name and greeting are normalized, independently saved and bounded',()=>{
 const state={islandHome:true,profilePhase:'settled',starterPractice:127,coins:41};
 assert.equal(islandNameFor(state),'初始之島');
 assert.equal(setIslandText(state,'name','  潮聲島  '),true);
 assert.equal(setIslandText(state,'greeting','回來坐坐'),true);
 assert.equal(setIslandText(state,'greeting','x'.repeat(41)),false);
 assert.equal(setIslandText(state,'name','\u202eAB'),false);
 assert.equal(setIslandText(state,'name',''),false);
 assert.equal(setIslandText(state,'name','島'.repeat(13)),false);
 const read=JSON.parse(JSON.stringify(state));
 assert.equal(islandNameFor(read),'潮聲島');assert.equal(islandGreetingFor(read),'回來坐坐');
 assert.equal(read.coins,41);
 setIslandText(read,'greeting',' ');assert.match(islandGreetingFor(read),/今天的旅程/);
});
