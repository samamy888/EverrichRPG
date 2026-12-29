// Small explicit smoke suite + exhaustive release discovery.
// No runner may turn a failed case into a warning or silently omit an unknown test.
import {readdirSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {resolve,relative,sep} from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const [mode,...extra]=process.argv.slice(2);
const files=['tests','social-server'].flatMap(dir=>readdirSync(resolve(root,dir))
 .filter(name=>/\.test\.(js|mjs)$/.test(name)).map(name=>dir+'/'+name)).sort();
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
if(!['quick','full'].includes(mode))fail('Usage: node scripts/test-suite.mjs quick [tests/example.test.js ...] | full');
if(core.some(file=>!files.includes(file)))fail('Core smoke manifest refers to a missing test file');
if(mode==='full'&&extra.length)fail('Full suite always runs every test file; use quick for additional specific tests');
if(mode==='full'&&!existsSync(resolve(root,'../dist/server/index.js')))fail('Built Worker missing; run npm run test:release');
const requested=extra.map(path=>relative(root,resolve(root,path)).split(sep).join('/'));
for(const path of requested)if(!files.includes(path))fail('Unknown test file: '+path);
const selected=mode==='full'?files:[...new Set([...core,...requested])];
console.log(`[${mode}] ${selected.length}/${files.length} test files`);
const run=spawnSync(process.execPath,['--test','--test-reporter=tap',...selected],{cwd:root,stdio:'inherit'});
if(run.error)fail(run.error.message);
process.exit(run.status??1);
