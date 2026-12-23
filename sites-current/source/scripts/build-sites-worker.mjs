import {cp,mkdir,readFile,readdir,writeFile,rm} from 'node:fs/promises';
import {gzipSync} from 'node:zlib';
import {basename,extname,join,relative,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {presenceRoomIds,presenceLookIds,presenceWearIds} from '../social-server/presence-catalog.mjs';

const root=resolve(fileURLToPath(new URL('../..',import.meta.url)));
const input=resolve(process.argv[2]??join(root,'source/dist'));
const out=resolve(process.argv[3]??join(root,'dist'));
const contentTypes={
 '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8',
 '.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8',
 '.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml',
};
async function walk(base){
 const files=[];
 for(const item of await readdir(base,{withFileTypes:true})){
  if(item.name.startsWith('.'))continue;
  const path=join(base,item.name);
  if(item.isDirectory())files.push(...await walk(path));
  if(item.isFile())files.push(path);
 }
 return files;
}
const manifest=await readFile(join(root,'.openai','hosting.json'),'utf8');
const previousDir=join(root,'dist');
let predecessor=new Set();
try{
 const legacy=await readFile(join(previousDir,'index.html'),'utf8');
 predecessor=new Set([...legacy.matchAll(/(?:src|href)="\.\/(assets\/[^"]+)"/g)].map(m=>m[1]));
}catch{/* previous version may already be Worker-based */}
const items={};
async function add(path,file){
 const type=contentTypes[extname(file)];
 if(!type||Object.hasOwn(items,path))return;
 const raw=await readFile(file);
 const zipped=type.startsWith('text/')&&raw.length>768;
 const data=zipped?gzipSync(raw,{level:9}):raw;
 const cache=path.startsWith('/portal/')?'no-cache, must-revalidate':path.startsWith('/assets/')&&/[A-Z\d_-]{7}\./i.test(basename(path))?'public, max-age=31536000, immutable':type.startsWith('text/html')?'no-cache':'public, max-age=3600';
 items[path]=[type,zipped?'gzip':'',cache,data.toString('base64')];
}
for(const file of (await walk(input)).sort())await add('/'+relative(input,file),file);
if(!items['/index.html']||!Object.keys(items).some(x=>x.startsWith('/assets/')&&x.endsWith('.js')))throw new Error('No current app assets');
for(const path of predecessor)await add('/'+path,join(previousDir,path));
const revision=(await readFile(join(input,'index.html'),'utf8')).match(/hub\.css\?v=(\d+)/)?.[1];
if(!revision)throw new Error('Missing portal revision');
const backend=await readFile(join(root,'source','social-server','api.mjs'),'utf8');
const authSource=await readFile(join(root,'source','social-server','auth.mjs'),'utf8');
const flightRulesSource=await readFile(join(root,'source','public','portal','flight-rules.mjs'),'utf8');
const securityBankSource=await readFile(join(root,'source','public','portal','security-bank.mjs'),'utf8');
const leaderboardSource=await readFile(join(root,'source','social-server','leaderboard.mjs'),'utf8');
const flightRoomsSource=await readFile(join(root,'source','social-server','flight-rooms.mjs'),'utf8');
const registryConstants='const presenceRoomIds='+JSON.stringify(presenceRoomIds)+',presenceLookIds='+JSON.stringify(presenceLookIds)+',presenceWearIds='+JSON.stringify(presenceWearIds)+';\n';
const weatherSource=await readFile(join(root,'source','engine','world-weather.js'),'utf8');
const worker=registryConstants+weatherSource+'\n'+authSource+'\n'+flightRulesSource+'\n'+securityBankSource+'\n'+leaderboardSource.replace(/^import .*\n/gm,'')+'\n'+flightRoomsSource.replace(/^import .*flight-rules\.mjs.*\n/m,'')+'\n'+backend.replace(/^import .*auth\.mjs.*\n/m,'').replace(/^import .*presence-catalog\.mjs.*\n/m,'').replace(/^import .*world-weather\.js.*\n/m,'').replace('export default {fetch:handleSocial};','')+`
const portalRevision=${JSON.stringify(revision)};
const assetsObject=JSON.parse(${JSON.stringify(JSON.stringify(items))});
function binary(data){
 if(typeof Uint8Array.fromBase64==='function')return Uint8Array.fromBase64(data);
 const str=atob(data),out=new Uint8Array(str.length);
 for(let i=0;i<out.length;i++)out[i]=str.charCodeAt(i);
 return out;
}
export default {async fetch(request,env){
 const {pathname,searchParams}=new URL(request.url);
 if(pathname.startsWith('/api/auth/'))return handleAuth(request,env);
 if(pathname.startsWith('/api/flight/leaderboard')){try{return await handleLeaderboard(request,env,await getAuthSession(request,env));}catch{return Response.json({error:'storage_unavailable'},{status:503,headers:{'cache-control':'no-store'}});}}
 if(pathname.startsWith('/api/flight/')){try{return await handleFlightRooms(request,env,await getAuthSession(request,env));}catch{return Response.json({error:'storage_unavailable'},{status:503,headers:{'cache-control':'no-store'}});}}
 if(pathname==='/health'||pathname.startsWith('/api/social/'))return handleSocial(request,env);
 if(request.method!=='GET'&&request.method!=='HEAD')return new Response(null,{status:405,headers:{allow:'GET, HEAD'}});
 const path=pathname==='/'?'/index.html':pathname;
 const item=Object.hasOwn(assetsObject,path)?assetsObject[path]:null;
 if(!item)return new Response('Not found',{status:404,headers:{'content-type':'text/plain; charset=utf-8'}});
 const [type,encoding,cache,data]=item;
 // A current exact version URL is immutable; older and unversioned portal URLs always revalidate. API and HTML never enter this branch.
 const pinned=path.startsWith('/portal/')&&searchParams.size===1&&searchParams.get('v')===portalRevision&&!type.startsWith('text/html');
 const headers={'content-type':type,'cache-control':pinned?'public, max-age=31536000, immutable':cache,'x-content-type-options':'nosniff','referrer-policy':'same-origin'};
 if(encoding)headers.vary='Accept-Encoding';
 let result=request.method==='HEAD'?null:binary(data);
 if(encoding&&/(^|,)\\s*gzip(?:\\s*(?:,|;|$))/i.test(request.headers.get('accept-encoding')??''))headers['content-encoding']=encoding;
 else if(encoding&&result)result=new Blob([result]).stream().pipeThrough(new DecompressionStream('gzip'));
 return new Response(result,{headers,encodeBody:'manual'});
}};`;
if(out===root||out===input)throw new Error('Unsafe output directory');
await rm(out,{recursive:true,force:true});
await mkdir(join(out,'server'),{recursive:true});await mkdir(join(out,'.openai'),{recursive:true});
await writeFile(join(out,'server/index.js'),worker);
await writeFile(join(out,'.openai/hosting.json'),manifest);
await cp(join(root,'drizzle'),join(out,'.openai/drizzle'),{recursive:true});
console.log('Sites Worker bytes',Buffer.byteLength(worker),'assets',Object.keys(items).length);
