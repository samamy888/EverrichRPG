import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {drawT1CurbPlan} from '../airports/taoyuan-t1-curb-map.js';
import {drawTpeT1Plan} from '../airports/taoyuan-t1-plan.js';
import {drawT1PublicLevel} from '../airports/taoyuan-t1-public-map.js';
import {drawT1ArrivalLevel} from '../airports/t1-arrival-map.js';
import {drawT2PublicLevel} from '../airports/taoyuan-t2-public-map.js';
import {drawTpe3fPlan} from '../airports/taoyuan-floorplan.js';
import {drawTpeOtherLevel} from '../airports/taoyuan-other-levels.js';

// Export app-drawn 2D maps for the review folder. No copy of official
// artwork; never used by the runtime build or called from the UI.
const target=fileURLToPath(new URL('../../references/taoyuan/rebuild-maps/',import.meta.url));
const doc={createElementNS(_,tag){
 return {tag,attrs:{},children:[],append(...n){this.children.push(...n);},setAttribute(k,v){this.attrs[k]=v;},insertBefore(child,before){const i=this.children.indexOf(before);this.children.splice(i<0?0:i,0,child);}};
}};
const css=(await readFile(new URL('../style.css',import.meta.url),'utf8')).match(/[^{}]*\.(?:tpe3f|tpe-plan)[^{}]*\{[^{}]*\}/g)?.join('\n');
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const serialize=n=>'<'+n.tag+Object.entries(n.attrs).map(([k,v])=>' '+k+'="'+esc(v)+'"').join('')+'>'+esc(n.textContent)+n.children.map(serialize).join('')+'</'+n.tag+'>';
const floors=[
 ['T1-B1',drawT1PublicLevel,'B1'],['T1-B2',drawT1PublicLevel,'B2'],['T1-4F',drawT1PublicLevel,'4F'],
 ['T1-1F',drawT1CurbPlan,'1F'],['T1-claim',drawT1ArrivalLevel,'1F'],['T1-2F',drawT1ArrivalLevel,'2F'],['T1-3F',drawTpeT1Plan,'3F'],
 ['T2-B1',drawT2PublicLevel,'B1'],['T2-B2',drawT2PublicLevel,'B2'],['T2-4F',drawT2PublicLevel,'4F'],['T2-5F',drawT2PublicLevel,'5F'],
 ['T2-1F',drawTpeOtherLevel,'1F'],['T2-2F',drawTpeOtherLevel,'2F'],['T2-3F',drawTpe3fPlan,'3F']
];
await mkdir(target,{recursive:true});
for(const [name,draw,level] of floors){
 const root=draw(doc,{level});root.attrs.xmlns='http://www.w3.org/2000/svg';
 root.children.unshift({tag:'style',attrs:{},textContent:css,children:[]});
 await writeFile(join(target,name+'.svg'),serialize(root));
}
console.log('Wrote '+floors.length+' app-drawn reference maps');
