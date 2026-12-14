import {mkdir,writeFile} from 'node:fs/promises';
import {dirname} from 'node:path';
import {airportAtlas as a} from '../atlas.js';
const h=s=>s.replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const zone=a.zones.map(z=>`<article><h3>${h(z.label)}</h3>${z.fact?`<p><strong>參考依據：</strong>${h(z.fact)}</p>`:''}<p><strong>遊戲估值或虛構：</strong>${h(z.estimate)}</p></article>`).join('');
const sources=a.categories.map(s=>`<article><span>${h(s.kind)}</span><h3><a href="${h(s.url)}" rel="noreferrer">${h(s.name)}</a></h3><p>${h(s.detail)}</p></article>`).join('');
const output=process.argv[2]||'field-notes.html';
await mkdir(dirname(output),{recursive:true});
await writeFile(output,`<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>桃機場景圖資</title><style>
*{box-sizing:border-box}body{margin:0;background:#102732;color:#f2fffb;font:16px/1.55 system-ui,sans-serif}main{max-width:73rem;margin:auto;padding:1.25rem}header{padding:clamp(1.5rem,5vw,4rem);background:#193d44;border:1px solid #55736e;border-radius:1.2rem;margin-top:1rem}h1,h2,h3,p{margin:.25em 0 .55em}h1{font-size:clamp(2rem,6vw,4rem);line-height:1.15}.lead{color:#daf1ec;max-width:48ch}a{color:#b2efdc}small,span{color:#c2e2d9;font-size:.84rem}section{margin-top:1.8rem}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,18rem),1fr));gap:.75rem}article{padding:1rem;background:#1b343c;border:1px solid #416265;border-radius:.75rem}article p{color:#d3e8e2}.tag{color:#ffdc9d}footer{padding:1.5rem 0 1rem;color:#c2dbd7}
</style></head><body><main><header><a href="./">回機場 RPG</a><p class="tag">T1 · T2 · T3 北廊廳 · 場景研究</p><h1>桃機場景圖資</h1><p class="lead">${h(a.policy)}</p></header><section><h2>這一版做到哪裡</h2><p><a href="./exterior/">看二航中央主體外輪廓與 3D 量體</a>（圖資量測，非室內尺寸）</p><div class="grid">${zone}</div></section><section><h2>公開資料索引</h2><div class="grid">${sources}</div></section><footer>整理日期：${h(a.version)}。遊戲未匯入來源照片、航照或 3D 模型。</footer></main></body></html>`);
