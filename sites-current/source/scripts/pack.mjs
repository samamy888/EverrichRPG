import {readFile, writeFile} from 'node:fs/promises';
import {resolve, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const dist=resolve(root,'dist');
let html=await readFile(resolve(dist,'airport.html'),'utf8');
const script=html.match(/<script type="module"[^>]* src="([^"]+)"[^>]*><\/script>/);
const style=html.match(/<link rel="stylesheet"[^>]* href="([^"]+)"[^>]*>/);
if(!script||!style)throw new Error('Vite assets missing');
const js=await readFile(resolve(dist,script[1]),'utf8'), css=await readFile(resolve(dist,style[1]),'utf8');
const license=await readFile(resolve(root,'node_modules/three/LICENSE'),'utf8');
html=html.replace(script[0],()=>'<script type="module">'+js.replace(/<\/script/gi,'<\\/script')+'</script>');
html=html.replace(style[0],()=>'<style>'+css+'</style>');
html=html.replace('</body>','<!-- Bundled three.js license\n'+license+'\n-->\n</body>');
await writeFile(resolve(dist,'airport-rpg-webgpu.html'),html);

await writeFile(resolve(dist,'index.html'),await readFile(resolve(root,'index.html'),'utf8'));
