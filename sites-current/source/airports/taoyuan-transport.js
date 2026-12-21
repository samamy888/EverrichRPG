// Official public connectivity, not a surveyed road or station plan.
export const tpeTransportSources=Object.freeze({
 road:'https://www.motc.gov.tw/ch/app/data/view?id=14&module=news&serno=86cb6ae1-1314-4992-8b22-facf89cf7bd9',
 mrt:'https://web.taoyuan-airport.com/airportmrt_inairport',
 skytrain:'https://www.taoyuan-airport.com/api/imagecrop/fileid/D9777D12-FECC-F111-BC34-0050569094FE#page=1',
 parking:'https://web.taoyuan-airport.com/parking?lang=ch'
});
export const tpeA12='tpe-mrt-a12',tpeA13='tpe-mrt-a13';
export const tpeLegacyMrtZone=zone=>zone==='transfer'?tpeA13:zone;
export const tpeMrtStops=Object.freeze([
 Object.freeze({station:'A12',name:'第一航廈',hall:'t1hall',target:tpeA12}),
 Object.freeze({station:'A13',name:'第二航廈',hall:'t2hall',target:tpeA13})
]);
export const tpeMrtPlatform=zone=>tpeMrtStops.find(s=>s.target===zone)??null;
export const tpeMrtOrigin=zone=>tpeMrtStops.find(s=>s.target===zone||s.hall===zone)??null;
export const tpeMrtBounds=Object.freeze({minX:-10.2,maxX:10.2,minZ:-2.43,maxZ:5.35});
export const tpeMrtSpawn=Object.freeze({x:0,z:2.25,yaw:Math.PI});
export const tpeMrtLanding=Object.freeze({x:0,z:.32,yaw:0});
export const tpeRoadBranches=Object.freeze([
 Object.freeze({id:'t1',label:'往一航／台 4 線',via:'經 P4',stops:Object.freeze(['T2 3F','P4','T1 1F'])}),
 Object.freeze({id:'freeway',label:'往國道',via:'航站北路',stops:Object.freeze(['T2 3F','航站北路'])})
]);
export function drawTpeTransport(doc){
 const NS='http://www.w3.org/2000/svg';
 const el=(kind,attrs,copy)=>{
  const n=doc.createElementNS(NS,kind);
  for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
  if(copy)n.textContent=copy;
  return n;
 };
 const svg=el('svg',{class:'tpe3f-drawing tpe-transport-drawing',viewBox:'0 0 420 264',role:'img',
  'aria-label':'桃園航廈交通示意：二航三樓出境車道往一航經 P4，往國道接航站北路；機捷 A12 與 A13 及地面巡迴巴士分開。'});
 const put=(...args)=>svg.append(el(...args));
 const rect=(x,y,width,height,cls,rx=6)=>put('rect',{x,y,width,height,rx,class:cls});
 const text=(x,y,copy,cls='tpe3f-small')=>put('text',{x,y,class:cls,'text-anchor':'middle','dominant-baseline':'central'},copy);
 const path=(d,cls,id)=>put('path',{d,class:cls,...(id?{'data-branch':id}:{})});
 rect(0,0,420,264,'tpe3f-paper',0);
 text(210,20,'航廈交通','tpe3f-band');
 rect(20,50,103,51,'tpe3f-zone');text(71,66,'第一航廈','tpe3f-label');text(71,85,'1F 地面車道');
 rect(297,50,103,51,'tpe3f-zone');text(348,66,'第二航廈','tpe3f-label');text(348,85,'3F 出境車道');
 rect(175,103,67,33,'tpe3f-retail');text(208,120,'P4','tpe3f-label');
 path('M329 101V120H243 M174 120H87V103','tpe-traffic-road','t1');
 path('M253 114l-10 6 10 6 M81 112l6-9 6 9','tpe-traffic-arrow');
 text(133,137,'往一航／台 4 線','tpe3f-small');
 path('M367 103V149H290','tpe-traffic-road','freeway');
 path('M299 143l-9 6 9 6','tpe-traffic-arrow');
 text(316,165,'航站北路 → 國道','tpe3f-small');
 path('M71 195H349','tpe-traffic-mrt','mrt');
 path('M71 229H349','tpe-traffic-bus','bus');
 rect(39,181,64,28,'tpe3f-gate');rect(317,181,64,28,'tpe3f-gate');
 text(71,195,'A12','tpe3f-gate-text');text(349,195,'A13','tpe3f-gate-text');
 rect(161,183,98,23,'tpe3f-paper');text(210,195,'桃園機場捷運','tpe3f-small');
 rect(150,217,120,24,'tpe3f-paper');text(210,229,'地面巡迴巴士','tpe3f-small');
 return svg;
}
