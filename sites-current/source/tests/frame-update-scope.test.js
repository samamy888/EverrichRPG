import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseAst} from 'rollup/parseAst';

test('interaction state and rendering are in the frame scope even with a dialog, seat or transition',()=>{
 const source=readFileSync(new URL('../game.js',import.meta.url),'utf8');
 const tree=parseAst(source);
 const frame=tree.body.find(n=>n.type==='FunctionDeclaration'&&n.id.name==='tick');
 assert.ok(frame);
 const statements=frame.body.body;
 const declared=name=>statements.findIndex(n=>n.type==='VariableDeclaration'&&n.declarations.some(d=>d.id?.name===name));
 const rendering=declared('visibleCamera');
 assert.ok(rendering>=0);
 for(const id of ['freeToMove','roomBelt','focusVisible','boardingMrt','playerY']){
  assert.ok(declared(id)>=0&&declared(id)<rendering,id+' must exist in every frame before rendering');
 }
 const reads=statements.findIndex(n=>n.type==='ExpressionStatement'&&n.expression.type==='CallExpression'&&n.expression.callee.object?.name==='gameChat'&&n.expression.callee.property?.name==='setContext');
 assert.ok(reads>declared('focusVisible'));
});
