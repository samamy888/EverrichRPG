import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { publicRoot, publish } from '../scripts/deploy-iis.mjs';

async function fixture(t){
  const root=await mkdtemp(join(tmpdir(),'airport-rpg-deploy-test-'));
  t.after(()=>rm(root,{recursive:true,force:true}));
  const source=join(root,'dist'),target=join(root,'frontend'),backups=join(root,'backup');
  for(const folder of ['dist/assets','dist/exterior','frontend/assets','frontend/backend','api']){
    await mkdir(join(root,folder),{recursive:true});
  }
  const files={
    'dist/index.html':'NEW HOMEPAGE',
    'dist/field-notes.html':'NEW NOTES',
    'dist/exterior/index.html':'NEW EXTERIOR',
    'dist/exterior/terminal2-main-outline.json':'{}',
    'dist/assets/game-new.js':'new JS',
    'frontend/index.html':'OLD HOMEPAGE',
    'frontend/web.config':'IIS proxy /api rules',
    'frontend/assets/older.js':'old JS',
    'frontend/backend/index.html':'OLD BACKEND',
    'api/Persisted.dat':'protected',
  };
  await Promise.all(Object.entries(files).map(([file,data])=>writeFile(join(root,file),data)));
  return {root,source,target,backups,read:p=>readFile(join(root,p),'utf8')};
}

test('publishes pages and hashed assets without changing IIS or legacy paths',async t=>{
  const f=await fixture(t);
  const backup=await publish({...f,verify:async files=>{
    assert.ok(files.includes('assets/game-new.js'));
    assert.equal(await f.read('frontend/index.html'),'NEW HOMEPAGE');
  }});
  assert.equal(await readFile(join(backup,'index.html'),'utf8'),'OLD HOMEPAGE');
  assert.equal(await f.read('frontend/web.config'),'IIS proxy /api rules');
  assert.equal(await f.read('frontend/backend/index.html'),'OLD BACKEND');
  assert.equal(await f.read('frontend/assets/older.js'),'old JS');
  assert.equal(await f.read('api/Persisted.dat'),'protected');
});

test('restores frontend entry files when the public check fails',async t=>{
  const f=await fixture(t);
  await assert.rejects(publish({...f,verify:async()=>{throw Error('HTTP verification failed');}}),/previous frontend entry files restored/);
  assert.equal(await f.read('frontend/index.html'),'OLD HOMEPAGE');
  assert.equal(await f.read('frontend/web.config'),'IIS proxy /api rules');
  await assert.rejects(f.read('frontend/exterior/index.html'),{code:'ENOENT'});
  await assert.rejects(f.read('frontend/field-notes.html'),{code:'ENOENT'});
});

test('refuses a backup inside the web root and a conflicting hashed asset',async t=>{
  const f=await fixture(t);
  await assert.rejects(publish({...f,backups:join(f.target,'backup'),verify:async()=>assert.fail()}),/outside the web root/);
  await writeFile(join(f.target,'assets/game-new.js'),'foreign');
  await assert.rejects(publish({...f,verify:async()=>assert.fail()}),e=>e.cause?.message.includes('Conflicting'));
  assert.equal(await f.read('frontend/index.html'),'OLD HOMEPAGE');
  assert.equal(await f.read('frontend/assets/game-new.js'),'foreign');
});

test('public origin keeps configured HTTPS site and rejects credentialed URLs',()=>{
  assert.equal(publicRoot('https://example.com/play').href,'https://example.com/play/');
  assert.equal(publicRoot(undefined,'https://example.com/api/v1/health').href,'https://example.com/');
  assert.throws(()=>publicRoot('http://example.com'),/HTTPS/);
  assert.throws(()=>publicRoot('https://admin:password@example.com'),/HTTPS/);
});
