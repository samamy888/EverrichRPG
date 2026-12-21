// Export the same base meshes used in the game for the static pre-game renders.
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {cLookIds,makeCFigurine} from '../c-figurine.js';
globalThis.FileReader??=class {
 readAsArrayBuffer(blob){blob.arrayBuffer().then(data=>{this.result=data;this.onloadend?.();});}
};
const folder=resolve(process.argv[2]??'/tmp/starter-models');
await mkdir(folder,{recursive:true});
for(const id of cLookIds){
 const {root}=makeCFigurine(T,id);
 const shadow=root.getObjectByName('Soft support shadow');
 if(shadow)shadow.visible=false;
 root.updateMatrixWorld(true);
 const data=await new GLTFExporter().parseAsync(root,{onlyVisible:true,binary:true});
 await writeFile(resolve(folder,id+'.glb'),Buffer.from(data));
}
