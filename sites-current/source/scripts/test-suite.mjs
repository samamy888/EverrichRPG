// Small explicit smoke suite + exhaustive release discovery.
// No runner may turn a failed case into a warning or silently omit an unknown test.
import {readdirSync,existsSync,readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {resolve,relative,sep} from 'node:path';
import {releaseSelection,versionOnlyChange} from './test-policy.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
const [mode,...extra]=process.argv.slice(2);
const findFiles=dirs=>dirs.flatMap(dir=>readdirSync(resolve(root,dir)).filter(name=>/\.test\.(js|mjs)$/.test(name)).map(name=>dir+'/'+name)).sort();
const functional=findFiles(['tests','social-server']),design=findFiles(['design-audit']),files=[...functional,...design].sort();
const core=[
 'tests/airport-session.test.js','tests/airport-map-jump.test.js',
 'tests/full-player-journey.test.js','tests/starter-profile.test.js',
 'tests/menu-navigation.test.js','tests/khh-journey.test.js',
 'tests/tpe-northbound-departure.test.js','tests/camera-floor-scope.test.js',
 'tests/frame-update-scope.test.js','tests/retail-catalog.test.js',
 'tests/travel-shop.test.js','tests/knowledge-flight.test.js',
 'tests/game-chat.test.js','tests/live-player-roster.test.js',
 'social-server/auth.test.mjs'
];
function fail(message){console.error(message);process.exit(1);}
const areas={
 'map-ui': /^tests\/(?:.*floorplan|.*map|map-viewport|taoyuan-t1-plan|minimap-stores)\.test\.js$/,
 'avatar': /^tests\/(?:avatar-lifecycle|avatar-art|c-.*|chibi-rig|khh-character|everrich-uniform|paper-doll|live-doll-preview|starter-kit|starter-look-preview|character-menu|seat-interaction)\.test\.js$/,
 'shopping': /^tests\/(?:retail-.*|.*shop.*|item-catalog-ui|world-interaction-release|character-menu|starter-kit|paper-doll)\.test\.js$/,
 'taoyuan': /^tests\/(?:taoyuan-.*|tpe-.*|t1-.*|t2-.*|atrium-boarding|walk-passages)\.test\.js$/,
 'kaohsiung': /^tests\/(?:kaohsiung-.*|khh-.*|gate23-reading|sea-expedition|walk-passages)\.test\.js$/,
 'social': /^(?:tests\/(?:live-.*|game-chat|player-card.*|world-presence|shared-weather)\.test\.js|social-server\/(?!site-integration).*\.test\.mjs)$/,
 'knowledge': /^(?:tests\/(?:knowledge-.*|flight-.*|excel-bank|lobby-warmup)\.test\.js|social-server\/(?:flight-rooms|leaderboard)\.test\.mjs)$/,
 'tutorial': /^tests\/(?:starter-.*|tutorial-art|onboarding|hud-actions|quest-.*|controls-help|island-home)\.test\.js$/,
};
if(!['quick','focus','full','regression','design','release','release-plan'].includes(mode))fail('Usage: node scripts/test-suite.mjs quick [tests/example.test.js ...] | focus <'+Object.keys(areas).join('|')+'> [...] | full | regression | design | release | release-plan [paths...]');
if(core.some(file=>!files.includes(file)))fail('Core smoke manifest refers to a missing test file');
if(['full','regression','design','release'].includes(mode)&&extra.length)fail('Use focus or quick for additional specific tests');
if(['full','regression','release'].includes(mode)&&!existsSync(resolve(root,'../dist/server/index.js')))fail('Built Worker missing; run npm run test:release');
const normal=f=>f.replace(/^design-audit\//,'tests/');
function changes(){
 const git=(args)=>spawnSync('git',args,{cwd:root,encoding:'utf8'});
 const a=git(['diff','--relative','--name-only','-z','HEAD','--','.']);
 const b=git(['ls-files','--others','--exclude-standard','-z','--','.']);
 if(a.status!==0||b.status!==0)return ['unknown'];
 const paths=[...new Set((a.stdout+b.stdout).split('\0').filter(Boolean))];
 return paths.filter(file=>{
  if(!/^(?:airport\.html|index\.html|public\/knowledge\.html|public\/portal\/[^/]+\.mjs)$/.test(file))return true;
  const old=git(['show','HEAD:./'+file]);
  if(old.status!==0||!existsSync(resolve(root,file)))return true;
  return !versionOnlyChange(file,old.stdout,readFileSync(resolve(root,file),'utf8'));
 });
}
let requested;
if(mode==='focus'){
 if(!extra.length)fail('Choose at least one focus: '+Object.keys(areas).join(', '));
 for(const key of extra)if(!Object.hasOwn(areas,key)||!files.some(f=>areas[key].test(normal(f))))fail('Unknown or empty focus: '+key);
 requested=files.filter(f=>extra.some(key=>areas[key].test(normal(f))));
}else if(mode==='quick')requested=extra.map(path=>relative(root,resolve(root,path)).split(sep).join('/'));else requested=[];
for(const path of requested)if(!files.includes(path))fail('Unknown test file: '+path);
const plan=['release','release-plan'].includes(mode)?releaseSelection(functional,design,mode==='release-plan'&&extra.length?extra:changes()):null;
const selected=plan?[...new Set([...core,...plan.files])].sort():mode==='full'?files:mode==='regression'?functional:mode==='design'?design:[...new Set([...core,...requested])];
if(plan)console.log('Release scope: '+plan.scopes.join(', '));
if(mode==='release-plan'){console.log(JSON.stringify({selected:selected.length,total:files.length,scopes:plan.scopes,files:selected}));process.exit(0);}
console.log(`[${mode}] ${selected.length}/${files.length} test files`);
const run=spawnSync(process.execPath,['--test','--test-reporter=tap',...selected],{cwd:root,stdio:'inherit'});
if(run.error)fail(run.error.message);
process.exit(run.status??1);
