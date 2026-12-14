import { randomUUID } from 'node:crypto';
import { copyFile, lstat, mkdir, mkdtemp, readFile, readdir, realpath, rename, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, isAbsolute, join, parse, relative, resolve, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

const entries = [
  'exterior/terminal2-main-outline.json', 'field-notes.html', 'exterior/index.html', 'index.html',
];
const asset = /^assets\/[a-z0-9][a-z0-9._-]+\.(?:js|css)$/i;
const tryStat = async p => lstat(p).catch(e => { if (e.code === 'ENOENT') return null; throw e; });
const folded = p => process.platform === 'win32' ? p.toLowerCase() : p;
const within = (parent, child) => {
  const chunk = relative(folded(parent), folded(child));
  return chunk === '' || (!isAbsolute(chunk) && chunk !== '..' && !chunk.startsWith('..' + sep));
};
const regular = (s, p) => { if (!s?.isFile() || s.isSymbolicLink()) throw Error('Expected plain file: ' + p); };
const plainDir = (s, p) => { if (!s?.isDirectory() || s.isSymbolicLink()) throw Error('Expected plain directory: ' + p); };
async function optionalDirectory(p) {
  if (!(await tryStat(p))) await mkdir(p);
  plainDir(await lstat(p),p);
}
async function writeStatic(from,to) {
  const tmp=join(dirname(to),'.airport3d-deploy-'+randomUUID()+'.tmp');
  try {
    await copyFile(from,tmp);
    for(let i=0;;i++){
      try { await rename(tmp,to); break; }
      catch(e) {
        if(i>=3||!['EPERM','EACCES','EBUSY'].includes(e.code))throw e;
        await delay(150*(i+1));
      }
    }
  } finally { await rm(tmp,{force:true}); }
}
export async function publish({source,target,backups,verify}) {
  if (!isAbsolute(target) || !isAbsolute(backups)) throw Error('The IIS frontend and backup paths must be absolute');
  source=await realpath(source);target=await realpath(target);
  if(target===parse(target).root || within(target,source) || within(source,target))throw Error('The IIS frontend path is not a dedicated content directory');
  if(within(target,backups)||within(source,backups))throw Error('The backup path must be outside the web root and build');
  const current=join(target,'index.html');
  regular(await tryStat(current),current); // This job replaces an existing frontend; it does not provision IIS.
  regular(await tryStat(join(target,'web.config')),'existing IIS web.config');
  plainDir(await tryStat(join(source,'assets')),'build assets');
  plainDir(await tryStat(join(source,'exterior')),'build exterior');
  const files=(await readdir(join(source,'assets'))).map(name=>'assets/'+name).sort();
  if (!files.length || files.some(p=>!asset.test(p)))throw Error('Unexpected build asset filename');
  for(const p of [...files,...entries])regular(await tryStat(join(source,p)),p);
  for(const folder of ['assets','exterior']) {
    const path=join(target,folder),st=await tryStat(path);
    if(st)plainDir(st,path);
  }
  for(const p of [...files,...entries]){
    const st=await tryStat(join(target,p));
    if(st)regular(st,p);
  }
  await mkdir(backups,{recursive:true});backups=await realpath(backups);
  if(within(target,backups)||within(source,backups))throw Error('Resolved backup path must be outside the web root and build');
  const snapshot=await mkdtemp(join(backups,'airport-3d-'));
  await mkdir(join(snapshot,'exterior'));
  const existing=new Set();
  for(const p of entries){
    if(await tryStat(join(target,p))) {
      await copyFile(join(target,p),join(snapshot,p));
      existing.add(p);
    }
  }
  await optionalDirectory(join(target,'assets'));
  await optionalDirectory(join(target,'exterior'));
  const changed=[];
  try {
    // Hashed assets can be staged first. Keep previous hashes for active tabs
    // and rollback; never mirror or recursively delete the deployed site.
    for(const p of files){
      const dst=join(target,p),src=join(source,p);
      if(await tryStat(dst)){
        if(!(await readFile(dst)).equals(await readFile(src)))throw Error('Conflicting content for hashed asset: '+p);
      }else await writeStatic(src,dst);
    }
    for(const p of entries){
      await writeStatic(join(source,p),join(target,p));
      changed.push(p);
    }
    await verify([...entries,...files]);
  } catch(error){
    const rollback=[];
    for(const p of changed.reverse()){
      try {
        if(existing.has(p))await writeStatic(join(snapshot,p),join(target,p));
        else await rm(join(target,p),{force:true});
      } catch(e){rollback.push(e);}
    }
    if(rollback.length) throw new AggregateError([error,...rollback], 'Deploy failed and rollback was incomplete. Backup: '+snapshot);
    throw new Error('Deploy failed; previous frontend entry files restored. Backup: '+snapshot,{cause:error});
  }
  return snapshot;
}

export function publicRoot(value,oldHealth){
  const fallback='https://www.biudream.com/';
  const u=new URL(value || (oldHealth?new URL(oldHealth).origin+'/':fallback));
  if(u.protocol!=='https:' || u.username || u.password || u.search || u.hash)throw Error('IIS_3D_PUBLIC_URL must be a plain HTTPS website URL');
  if(!u.pathname.endsWith('/'))u.pathname+='/';
  return u;
}
async function check(base,source,paths,cacheKey){
  const expectations=await Promise.all(paths.map(async p=>[p,await readFile(join(source,p))]));
  let issue;
  for(let attempt=0;attempt<5;attempt++){
    const results=await Promise.allSettled(expectations.map(async ([p,expected])=>{
      const path=p==='index.html'?'':p==='exterior/index.html'?'exterior/':p;
      const url=new URL(path,base);url.searchParams.set('release',cacheKey+'-'+attempt);
      const r=await fetch(url,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(9000)});
      if(!r.ok || !Buffer.from(await r.arrayBuffer()).equals(expected))throw Error('HTTPS release check failed for '+p+' (HTTP '+r.status+')');
    }));
    const failure=results.find(r=>r.status==='rejected');
    if(!failure)return;
    issue=failure.reason;
    if(attempt<4)await delay(3000);
  }
  throw issue;
}
async function cli(){
  if(process.env.GITHUB_REF!=='refs/heads/main')throw Error('Production deployment is only allowed from main');
  const source=resolve(process.argv[2]||'deploy-package');
  const target=process.env.IIS_FRONTEND_PATH;
  if(!target)throw Error('production variable IIS_FRONTEND_PATH is required');
  const base=publicRoot(process.env.IIS_3D_PUBLIC_URL,process.env.IIS_HEALTH_URL);
  const backups=process.env.IIS_BACKUP_ROOT || join(process.env.RUNNER_TEMP||tmpdir(),'everrich-rpg-backups');
  const backup=await publish({source,target,backups,verify:paths=>check(base,source,paths,process.env.GITHUB_SHA||randomUUID())});
  console.log('3D frontend verified at '+base.href+'; backup saved: '+backup);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)await cli();
