import assert from 'node:assert/strict';
import {test} from 'node:test';
import {clerkMotion,crowdShoeLift,khhUniform,longSkirt,playerShoeLift,shortSkirt,skirtGait,trolleyPose,travelLook} from '../airports/kaohsiung-character.js';
import {crowdPose,walk} from '../engine/crowd-model.js';

test('KHH shoe lift prevents toes and heels clipping at full stride',()=>{
 for(const skirt of [false,true])for(let i=-50;i<=50;i++){
  const angle=skirt?skirtGait(i*.009):i*.009;
  const bottom=(skirt?-.3965:-.396),tip=angle>=0?(skirt?.1695:.2155):(skirt?-.0795:-.1095);
  assert.ok(.40+playerShoeLift(angle,skirt)+bottom*Math.cos(angle)-tip*Math.sin(angle)>=.0069);
  assert.ok(.068+crowdShoeLift(angle,skirt)-.051*Math.cos(angle)-(skirt?.1165:.1525)*Math.abs(Math.sin(angle))>=.0059);
 }
});
