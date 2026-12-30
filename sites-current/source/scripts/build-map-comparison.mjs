import {drawTpeDualPlan} from '../airports/taoyuan-dual-plan.js';
import {readFile,writeFile} from 'node:fs/promises';
import {drawTpeT1Plan} from '../airports/taoyuan-t1-plan.js';
import {drawT1ArrivalLevel} from '../airports/t1-arrival-map.js';
import {drawTpeOtherLevel} from '../airports/taoyuan-other-levels.js';
import {drawTpeTerminalLevel} from '../airports/taoyuan-floorplan.js';
import {drawT1PublicLevel} from '../airports/taoyuan-t1-public-map.js';
import {drawT2PublicLevel} from '../airports/taoyuan-t2-public-map.js';
import {renderKhhFloorplan} from '../airports/kaohsiung-floorplan.js';

const doc={createElement(tag){return this.createElementNS('',tag)},createElementNS(ns,tag){
 return {tag,children:[],attrs:{},append(...nodes){this.children.push(...nodes);},
  replaceChildren(...nodes){this.children=nodes;},setAttribute(k,v){this.attrs[k]=v;},addEventListener(){},
  insertBefore(child,before){this.children=this.children.filter(n=>n!==child);const i=this.children.indexOf(before);if(i<0)this.children.push(child);else this.children.splice(i,0,child);}};
}};
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
function xml(n){
 const attrs={...n.attrs,...(n.className?{class:n.className}:{})};
 return '<'+n.tag+Object.entries(attrs).map(([k,v])=>' '+k+'="'+esc(v)+'"').join('')+'>'+esc(n.textContent??'')+n.children.map(xml).join('')+'</'+n.tag+'>';
}
function find(n,p){return p(n)?n:n.children.map(c=>find(c,p)).find(Boolean);}
const tpe=drawTpeTerminalLevel(doc,'T2','3F',{current:'plaza'});
const khh=find(renderKhhFloorplan(doc,{current:'khh-curb',airsideReady:true}),n=>n.tag==='svg');
const css=await readFile(new URL('../style.css',import.meta.url),'utf8');
const style=css+`
body{color:#ebf7f5;background:#102b3a;min-height:100dvh;margin:0;overflow:auto}
.review-wrap{max-width:1060px;margin:auto;padding:.8rem 1rem 2rem}
.review-wrap h1{font-size:clamp(1.5rem,4.6vw,2.4rem);margin:.1rem 0}
.review-wrap p{margin:.45rem 0 .95rem;color:#bbd5d7}
.review-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem}
.review-card{min-width:0;margin:0;background:#edf4ec;color:#244653;border-radius:11px;overflow:hidden}
.review-card figcaption{display:block;padding:.65rem .8rem;border-bottom:1px solid #98b7b4;font-size:1.1rem;font-weight:800;background:#ddeae5}
.review-grid.three{grid-template-columns:repeat(3,minmax(0,1fr))}
.reference-link{display:flex;flex-direction:column;justify-content:center;gap:.9rem;padding:1.1rem;background:#e3eee6;color:#244653;min-height:160px}
.reference-link a{color:#23657c;font-weight:800}
.review-card svg{display:block;width:100%;height:auto;max-height:none}
.review-wrap a{color:#c1f1ff}.review-wrap .reference-link a{color:#23657c}
@media(max-width:630px){.review-grid,.review-grid.three{grid-template-columns:1fr}.review-wrap{padding:.72rem .6rem 1.5rem}}
`;
const html=`<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>桃園與高雄航廈地圖對照</title><style>${style}</style><body><div class="review-wrap"><h1>兩座航廈的 3F 地圖</h1><p>同樣從下車區開始。黃點標示位置，兩張都是遊戲地圖，不供現場導航</p><div class="review-grid"><figure class="review-card"><figcaption>桃園 · 二航 3F</figcaption>${xml(tpe)}</figure><figure class="review-card khh-floor-map"><figcaption>高雄 · 國際航廈 3F</figcaption>${xml(khh)}</figure></div><p><a href="./airport.html">回機場探索 RPG</a></p></div></body></html>`;
await writeFile(new URL('../dist/terminal-map-comparison.html',import.meta.url),html);

const tile=(label,drawing)=>`<figure class="review-card"><figcaption>${esc(label)}</figcaption>${xml(drawing)}</figure>`;
const other=(level,current)=>drawTpeOtherLevel(doc,{current,level});
const maps=[
 ...[['T1','一航',['B2','B1','1F','2F','3F','4F']],['T2','二航',['B2','B1','1F','2F','3F','4F','5F']]].flatMap(([terminal,name,floors])=>floors.map(floor=>tile(name+' · '+(floor==='claim'?'1F 行李與接機':floor),drawTpeTerminalLevel(doc,terminal,floor)))),
].join('');
const baseline=await readFile(new URL('../docs/reference-v224-dual.svg',import.meta.url),'utf8');
const gateBaseline=await readFile(new URL('../docs/reference-v225-dual.svg',import.meta.url),'utf8');
const junctionBaseline=await readFile(new URL('../docs/reference-v226-dual.svg',import.meta.url),'utf8');
const phaseComparison=`<h2>v2.25 比例校正</h2><p><a href="https://map.taoyuan-airport.com/" target="_blank" rel="noopener">官方室內地圖（T1 / T2 → 3F → 轉正、縮小到 Z16）</a> · <a href="https://github.com/samamy888/EverrichRPG/tree/codex/taoyuan-map-handoff/sites-current/references/taoyuan/floors" target="_blank" rel="noopener">官圖原始參考檔</a>。官方地圖不嵌入遊戲。</p><div class="review-grid"><figure class="review-card"><figcaption>改前 v2.24 · 各區獨立比例</figcaption>${baseline}</figure><figure class="review-card"><figcaption>改後 v2.25 · A/B 80、C/D 100 遊戲單位</figcaption>${gateBaseline}</figure></div><p>同一比例尺、原有遊戲座標與通路保留；實際間距及分岔細部仍待校正。</p><h2>v2.26 候機區門牌</h2><div class="review-grid"><figure class="review-card"><figcaption>改前 v2.25</figcaption>${gateBaseline}</figure><figure class="review-card"><figcaption>改後 v2.26 · 核對門牌與步行引導</figcaption>${junctionBaseline}</figure></div><p>C1–C10、D1–D10 及 A9–A5、B7–B4 門牌已核對。門牌位置為遊戲近似值；候機室輪廓及其餘門牌仍待確認。</p><h2>v2.27 中央分廊</h2><div class="review-grid"><figure class="review-card"><figcaption>改前 v2.26</figcaption>${junctionBaseline}</figure>${tile('改後 v2.27 · 一航開闊分廊與二航加寬入口',drawTpeDualPlan(doc))}</div><p>遊戲化開闊分廊與雙面門牌，同步地面、碰撞及地圖。非現場比例或通關導航。</p>`;
const arrivalComparisons=await Promise.all([
 ['t1-arrivals','一航 2F',drawT1ArrivalLevel(doc,{level:'2F'})],
 ['t2-arrivals','二航 2F',other('2F','tpe-arrival-2f')],
 ['t2-baggage','二航 1F',other('1F','tpe-meet-1f')]
].map(async([id,label,drawing])=>{const prev=await readFile(new URL('../docs/reference-v227-'+id+'.svg',import.meta.url),'utf8');return '<h3>'+label+'</h3><div class="review-grid"><figure class="review-card"><figcaption>改前 v2.27</figcaption>'+prev+'</figure>'+tile('改後 v2.28',drawing)+'</div>';}));
const refRoot='https://github.com/samamy888/EverrichRPG/blob/codex/taoyuan-map-handoff/sites-current/references/taoyuan/floors/';
const publicComparisons=await Promise.all([['T1',['B2','B1','4F'],drawT1PublicLevel],['T2',['B2','B1','4F','5F'],drawT2PublicLevel]].flatMap(([terminal,levels,draw])=>levels.map(async level=>{
 const prior=await readFile(new URL('../docs/reference-v229-'+terminal.toLowerCase()+'-'+level.toLowerCase()+'.svg',import.meta.url),'utf8');
 const name=terminal==='T1'?'一航':'二航',ref=terminal+'-'+level;
 return '<h3>'+name+' '+level+'</h3><div class="review-grid three"><figure class="review-card"><figcaption>官方來源</figcaption><div class="reference-link"><a href="'+refRoot+ref+'.jpg" target="_blank" rel="noopener">查看原始放大圖</a><a href="'+refRoot+ref+'-wide.jpg" target="_blank" rel="noopener">查看官方全景</a><small>不打包官圖；連結僅供對照。</small></div></figure><figure class="review-card"><figcaption>改前 v2.29</figcaption>'+prior+'</figure>'+tile('目前版本',drawTpeTerminalLevel(doc,terminal,level))+'</div>';
})));
const stackComparisons=await Promise.all([['T1','1F','一航 1F'],['T2','4F','二航 4F']].map(async([terminal,level,label])=>{
 const ref=terminal+'-'+level,prior=await readFile(new URL('../docs/reference-v233-'+ref.toLowerCase()+'.svg',import.meta.url),'utf8');
 return `<h3>${label}</h3><div class="review-grid three"><figure class="review-card"><figcaption>官方參考</figcaption><div class="reference-link"><a href="${refRoot}${ref}.jpg" target="_blank" rel="noopener">官方放大圖</a><a href="${refRoot}${ref}-wide.jpg" target="_blank" rel="noopener">官方全景</a></div></figure><figure class="review-card"><figcaption>改前 v2.33</figcaption>${prior}</figure>${tile('改後 v2.34',drawTpeTerminalLevel(doc,terminal,level))}</div>`;
}));
const latestRefs=[
 ['T1','1F','一航報到大廳','折板頂、白色斜柱及藍牌；六櫃島與遊戲動線不變。','https://map.taoyuan-airport.com/'],
 ['T1','3F','一航 A7 / B5','暖色弧頂、藍光條、深色地面中線；只調整已看見的選段。','https://www.google.com/maps/@?api=1&map_action=pano&pano=ZqFHjeEhqJdI9L0kQlrEiA'],
 ['T2','3F','二航報到與 C / D 候機廊','C4–C5 木弧頂、D5 平頂線燈；保留既有連通與商店。','https://www.google.com/maps/@?api=1&map_action=pano&pano=i2OH2_Tb3hdC-TYg11GQYw'],
 ['T2','2F','二航入境走廊','暖金地坪、低頂長燈；四段遊戲電動步道同步寫入地圖與移動。','https://www.google.com/maps/@?api=1&map_action=pano&pano=YWNiojuylTf7wRB0uZ4TPw'],
 ['T2','1F','二航公共接機區','方格低頂、藍牌及戶外方格鋪面；行李區實際數量未確認。','https://www.google.com/maps/@?api=1&map_action=pano&pano=2EVMIenChEM2EIp0BE-Xjg'],
 ['T2','4F','二航 4F 公共層','三角鋼桁、挑空霧面欄杆與懸吊燈；原手扶梯和電梯保留。','https://www.google.com/maps/@25.0769738,121.2329606,34a,75y,96.2h,90t/data=!3m7!1e1!3m5!1siMUf1ioM40ZTqVzfulqgFQ!2e0!7i16384'],
 ['T2','5F','二航兩側觀景台','深色欄杆、黃色邊木座椅及開闊遠景。','https://www.taoyuan-airport.com/720view/vr.html']
];
const latestComparisons=await Promise.all(latestRefs.map(async([terminal,level,title,note,url])=>{
 const prev=await readFile(new URL('../docs/reference-v239-'+terminal.toLowerCase()+'-'+level.toLowerCase()+'.svg',import.meta.url),'utf8');
 return `<h3>${title}</h3><p>${note}</p><div class="review-grid three"><figure class="review-card"><figcaption>實景參考</figcaption><div class="reference-link"><a href="${esc(url)}" target="_blank" rel="noopener">查看來源</a><a href="${refRoot}${terminal}-${level}.jpg" target="_blank" rel="noopener">官方樓層截圖</a></div></figure><figure class="review-card"><figcaption>改前 v2.39 遊戲地圖</figcaption>${prev}</figure>${tile('改後 v2.43 遊戲地圖',drawTpeTerminalLevel(doc,terminal,level))}</div>`;
}));
const separate=`<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>桃園一航與二航地圖</title><style>${style}</style><body><div class="review-wrap"><h1>桃園一航與二航地圖</h1><p>一航、二航各樓層。遊戲比例校正，供遊戲內辨認動線，不作現場導航</p><h2>v2.40–2.43 街景優先驗收</h2><p>目前有街景參考與實際遊戲地圖前後對照。多數修改為 3D 材質及頂部結構，因此地圖輪廓刻意保留。實機同角度 3D 截圖和完整步行仍待 GPU 裝置，以下絕非實機截圖。</p>${latestComparisons.join('')}<h2>歷史比較</h2>${phaseComparison}<h2>v2.28 入境廊道與行李廳</h2><p>參考官方 1F / 2F 兩側廊道與行李樓層；遊戲接續位置暫估。</p>${arrivalComparisons.join('')}<h2>v2.30 公共樓層與入境鏡頭</h2><p>一航 B2、B1、4F；二航 B2、B1、4F、5F。公共導覽點、座位、地下空白區碰撞、北／南觀景台與地圖同步；未知設施的準確位置仍待核對。</p>${publicComparisons.join('')}<h2>v2.34 同層及跨層空間整合</h2><p>一航 1F 整合出入境與室外地圖；二航 4F 依遊戲中庭與公共報到大廳的相對關係呈現。位置及比例為遊戲設計。</p>${stackComparisons.join('')}<h2>遊戲樓層圖</h2><div class="review-grid">${maps}</div><p><a href="./airport.html">回機場探索 RPG</a></p></div></body></html>`;
await writeFile(new URL('../dist/taoyuan-terminal-maps.html',import.meta.url),separate);
