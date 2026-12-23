import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
import {mkdir} from 'node:fs/promises';
const root=fileURLToPath(new URL('../',import.meta.url));
await mkdir(root+'dist/portal',{recursive:true});
await build({
 absWorkingDir:root,
 entryPoints:['gpu/flight-gpu.mjs'],
 outfile:'dist/portal/flight-gpu.mjs',bundle:true,minify:true,format:'esm',platform:'browser',
 target:['es2020'],loader:{'.mjs':'js'},logLevel:'info',
 // The shared source uses versioned browser imports; strip query only inside
 // the standalone bundle. All normal public modules remain unchanged.
 plugins:[{name:'versioned-flight-source',setup(b){b.onResolve({filter:/^\.\/runway-motion\.mjs\?v=\d+$/},args=>({path:fileURLToPath(new URL('./public/portal/runway-motion.mjs',new URL('../',import.meta.url)))}));}}],
});
