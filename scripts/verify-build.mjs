import assert from 'node:assert/strict';
import { readFile,stat } from 'node:fs/promises';
import { fileURLToPath,URL } from 'node:url';
const dist = new URL('../dist/',import.meta.url);
for (const page of ['index.html','exterior/index.html','field-notes.html']) {
  const url = new URL(page,dist), html = await readFile(url,'utf8');
  assert.match(html,/<html lang="zh-Hant">/);
  for (const [,path] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(?:https?:|#)/i.test(path)) continue;
    assert.ok(!path.startsWith('/'), `Must work on subdirectories: ${path}`);
    await stat(fileURLToPath(new URL(path,url)));
  }
}
const geometry = JSON.parse(await readFile(new URL('exterior/terminal2-main-outline.json',dist),'utf8'));
assert.ok(geometry.vertices.length > 3);
console.log('Static game, exterior, map-source index, and downloadable outline verified');
