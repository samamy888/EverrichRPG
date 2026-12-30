import {attachMapViewport,mobileMapMode} from '../engine/map-viewport.js';
import {khhBaggage} from './kaohsiung-baggage.js';
import {khhGatePlacement,khhGateNumbers} from './kaohsiung-gates.js';
import {wingSpan} from './kaohsiung-wing-layout.js';
import {airsideU,uZone,uMapPosition,uShops,uBranchX} from './kaohsiung-u.js';
import {retailFor} from './kaohsiung-retail.js';
import {departureHub,isKhhAirside} from './kaohsiung-departure.js';
const wingOffset=218,wingBase=329,wingHeight=269,wingWest=103,wingEast=517;
const acrossMap=207/uBranchX;
const wingSide=id=>id==='khh-lounge'?-1:id==='khh-east'?1:0;
const wingFirstRow=79,wingLastRow=319,wingRowGap=20;
function wingPin(id,position){
 const side=wingSide(id),p=uMapPosition(id,position);
 return {x:(side<0?wingWest:wingEast)+(p.x-side*uBranchX)*17,y:wingBase+(p.z+11.8)*(wingHeight/35)};
}
export function khhWingStores(id){
 const side=wingSide(id);
 if(!side)return [];
 const ordered=[...retailFor(id)].sort((a,b)=>side*(b.x-a.x));
 let last=wingFirstRow-wingRowGap;
 return ordered.map((shop,i)=>{
  const pin=wingPin(id,{x:shop.x,z:shop.z});
  const y=Math.min(wingLastRow-(ordered.length-1-i)*wingRowGap,Math.max(wingFirstRow,last+wingRowGap,pin.y));
  last=y;
  return {shop,markerY:pin.y,y,name:shop.title.replace(/^(東翼|西翼)\s*/,'')};
 });
}
// Wayfinding for playable areas; this is not a surveyed airport plan.
const area=(id,label,detail,tone,d,labelAt,plot,sub)=>({id,label,detail,tone,d,labelAt,plot,sub});
export const khhFloors=Object.freeze({
 '3F':{label:'3F 出境',caption:'國際航廈出境層 · 7 個遊戲區域',areas:[
  area('khh-lounge','西翼','店鋪與候機區沿長廊穿插・27–32 號登機門','retail','M50 18H156V333H115V340H50Z',[wingWest,44],[15,68,191,330]),
  area('khh-east','東翼','店鋪與候機區沿長廊穿插・21–26 號登機門','retail','M464 18H570V340H505V333H464Z',[wingEast,44],[429,68,605,330]),
  area(airsideU,'中央橫廊','開放式店面・窗邊休息區・東／西翼轉角','link','M45 114H156V131H464V114H575V181H45Z',[310,169],[55,114,565,181]),
  area(departureHub,'出境通關','雙入口匯流・任一模擬安檢通道・證照查驗','control','M213 184H407V208H213Z',[310,201],[229,188,391,204]),
  area('khh-checkin','報到大廳','A–D 報到島・出境服務台・電梯下 1F','hall','M213 212H407V265L395 282H225L213 265Z',[310,230],[226,237,394,266]),
  area('khh-curb','出境落客區','玻璃門進報到大廳・遊戲計程車臨停・往賞機空橋','outside','M153 299H467L448 339H172Z',[310,324],[194,306,426,331]),
  area('khh-link','賞機空橋','賞機窗・雙向電動步道・電梯下國內航廈','link','M27 258H123L139 274V326H27Z',[77,293],[35,274,118,316],'往國內線'),
 ]},
 '2F':{label:'2F 入境走廊',caption:'2F 下機後入境長廊',areas:[
  area('khh-arrival-corridor','入境走廊','下機後沿長廊經港灣壁畫與入境免稅小舖，從末端樓梯往一樓行李提領','link','M245 104H375V290H245Z',[310,151],[270,166,350,268],'下機後沿走廊前進'),
 ]},
 '1F':{label:'1F 入境',caption:'國際航廈入境層與國內航廈 · 4 個遊戲區域',areas:[
  area(khhBaggage,'行李提領大廳','入境旅客區；由 2F 入境走廊下樓，離開後不可從迎客大廳返回','link','M244 13H521V62H244Z',[382,42],[260,46,507,59]),
  area('khh-arrival','公共迎客大廳','會合點・旅客服務中心・電梯上 3F','hall','M221 83H575V192L548 212H242L221 190Z',[398,127],[252,139,548,188,'reverse-x'],'會合點・旅服'),
  area('khh-pickup','接送區','藍色小客車區・金色計程車區','outside','M221 249H575L546 312H250Z',[398,275],[263,259,533,295],'小客車／計程車'),
  area('khh-domestic','國內航廈','旅客服務台・報到・餐飲・電梯上空橋','link','M28 120H180L196 139V226H28Z',[106,161],[43,150,166,206,'reverse-x'],'國內線大廳'),
 ]},
});
export const floorOfKhh=id=>Object.entries(khhFloors).find(([,f])=>f.areas.some(a=>a.id===id))?.[0]??'3F';
const clamp=n=>Math.min(.94,Math.max(.06,n));
export function khhPlayerPin(area,position,bounds){
 if(wingSide(area.id))return wingPin(area.id,position??{x:-wingSide(area.id)*11.83,z:.28});
 if(uZone(area.id)){
  const p=uMapPosition(area.id,position??{x:0,z:0});
  return {x:310+p.x*acrossMap,y:wingOffset+164+(p.z-1.5)*3.75};
 }
 const [x0,y0,x1,y1,wing]=area.plot,dy=floorOfKhh(area.id)==='3F'?wingOffset:0;
 const unit=(v,a,b)=>Number.isFinite(v)&&Number.isFinite(a)&&b>a?clamp((v-a)/(b-a)):.5;
 const u=unit(position?.x,bounds?.minX,bounds?.maxX),v=unit(position?.z,bounds?.minZ,bounds?.maxZ);
 const [fx,fy]=wing==='east'?[1-v,1-u]:wing==='west'?[v,u]:wing==='reverse-x'?[1-u,v]:[u,v];
 return {x:x0+(x1-x0)*fx,y:dy+y0+(y1-y0)*fy};
}
const NS='http://www.w3.org/2000/svg';
export function renderKhhFloorplan(doc,{current,position,bounds,onTravel,travelStatus,onZoomOut,airsideReady=false}){
 const html=(el,cls,body='')=>{const n=doc.createElement(el);n.className=cls;if(body)n.textContent=body;return n;};
 const node=(tag,attrs={},body='')=>{const n=doc.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(body)n.textContent=body;return n;};
 const shell=html('div','airport-map khh-floor-map');
 const level=html('div','wm-level khhm-compact-header');
 const label=html('h2','khhm-heading','高雄航廈地圖');label.setAttribute('id','khhMapHeading');
 const up=html('button','wm-zoom-out','台灣機場地圖');up.type='button';
 if(onZoomOut){up.addEventListener('click',onZoomOut);level.append(label,up);}else level.append(label);
 const tabs=html('div','khhm-tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','選擇樓層');
 const chart=html('div','khhm-chart'),list=html('div','khhm-list');
 const legend=html('p','khhm-legend');
 legend.setAttribute('aria-live','polite');legend.setAttribute('id','khhMapLocation');
 const currentFloor=floorOfKhh(current);
 const tabButtons={};
 for(const id of ['1F','2F','3F']){
  const data=khhFloors[id];
  const b=html('button','khhm-tab',data.label);b.type='button';b.setAttribute('data-floor',id);
  b.addEventListener('click',()=>draw(id));tabs.append(b);tabButtons[id]=b;
 }
 function draw(id){
  const f=khhFloors[id],isCurrent=id===currentFloor;
  const active=khhFloors[currentFloor].areas.find(a=>a.id===current);
  for(const [floor,b] of Object.entries(tabButtons))b.setAttribute('aria-pressed',floor===id?'true':'false');
  legend.textContent=isCurrent?'● 你在這裡：'+(active?.label??'高雄航廈'):'目前在 '+currentFloor+' '+(active?.label??'')+'｜正在看 '+id;
  const extended=id==='3F',height=extended?355+wingOffset:355;
  const svg=node('svg',{viewBox:`0 0 620 ${height}`,class:extended?'khhm-extended':'',role:'group','aria-label':f.caption});
  const defs=node('defs'),pat=node('pattern',{id:'khhm-grid',width:15,height:15,patternUnits:'userSpaceOnUse'});
  pat.append(node('path',{d:'M15 0H0V15',class:'khhm-grid-line'}));defs.append(pat);svg.append(defs);
  svg.append(node('rect',{width:620,height,fill:'url(#khhm-grid)'}));
  const deco=node('g',{'aria-hidden':'true',class:'khhm-deco'});
  function path(d,cls){deco.append(node('path',{d,class:cls}));}
  function text(x,y,name,cls='khhm-dim'){deco.append(node('text',{x,y,class:cls,'text-anchor':'middle'},name));}
  if(id==='3F'){
   path('M103 327V384H517V327','khhm-route');
   const downstairs=node('g',{transform:`translate(0 ${wingOffset})`});
   downstairs.append(node('path',{d:'M310 175V187 M265 208V214 M355 208V214 M310 282V299 M139 312H159',class:'khhm-route'}),
    node('path',{d:'M240 282V291',class:'khhm-lift-route'}));
   deco.append(downstairs);
   text(310,99,'國際航廈','khhm-map-title');text(310,129,'3F　出境層');
  }else if(id==='2F'){
   text(310,42,'2F　入境走廊','khhm-map-title');
   text(310,77,'走廊末端 · 下樓至 1F 行李提領','khhm-transfer-label');
   path('M310 83V105 M303 90L310 83L317 90','khhm-route');
   path('M372 212H399','khhm-shop-leader');
   text(458,216,'入境免稅小舖','khhm-store-label');
   text(310,319,'下機後由此進入');
  }else{
   path('M400 210V249 M193 179H222 M382 62V81 M377 76L382 81L387 76','khhm-route');
   path('M447 84V66H471 M114 119V104','khhm-lift-route');
   text(519,78,'公共區','khhm-map-title');
   text(105,77,'電梯上空橋');
  }
  svg.append(deco);
  const buttons=[];
  for(const a of f.areas){
   const status=travelStatus?.(a.id);
   const locked=status?!status.allowed&&!(a.id===current):!airsideReady&&isKhhAirside(a.id);
   const here=a.id===current,travel=!here&&typeof onTravel==='function'&&(status?.allowed??true),side=wingSide(a.id);
   const lockHint=status?.notice??'需先通關';
   const g=node('g',{class:'khhm-zone khhm-'+a.tone+(here?' khhm-here':''),'data-zone':a.id,...(extended&&!side?{transform:`translate(0 ${wingOffset})`}:{}),...(here?{'aria-current':'location'}:travel?{role:'button',tabindex:0,'aria-label':locked?a.label+'：'+lockHint:('傳送到'+a.label)}:{})});
   g.append(node('title',{},a.label+'：'+a.detail+(locked?'，'+lockHint:'')),node('path',{d:a.d,class:'khhm-shape'}));
   const textAt=(x,y,s,cls)=>g.append(node('text',{x,y,class:cls,'text-anchor':'middle'},s));
   if(a.id==='khh-checkin')for(let i=0;i<4;i++){
    const cx=250+i*40;
    g.append(node('rect',{x:cx-11,y:236,width:22,height:19,rx:4,class:'khhm-fixture khhm-island-'+i}));
    textAt(cx,251,'ABCD'[i],'khhm-island-letter');
   }
   if(a.id===airsideU)for(const s of uShops){
    const {x,y:pinY}=khhPlayerPin(a,{x:s.x,z:-5.2}),y=pinY-wingOffset-2;
    g.append(node('rect',{x:x-58,y:y-11,width:116,height:21,rx:4,class:'khhm-fixture khhm-store-plaque'}));
    textAt(x,y+5,s.title,'khhm-central-store');
   }
   if(a.id==='khh-arrival'){
    g.append(node('path',{d:'M328 143l6 6-6 6-6-6Z',class:'khhm-meet'}));
   }
   if(a.id==='khh-curb'){
    g.append(node('path',{d:'M201 331h53 M366 331h53',class:'khhm-pickup-bays khhm-taxi-bay','data-taxi-stops':'3F'}));
   }
   if(a.id==='khh-pickup'){
    g.append(node('path',{d:'M288 262h64',class:'khhm-pickup-bays'}),node('path',{d:'M445 262h64',class:'khhm-pickup-bays khhm-taxi-bay'}));
   }
   const [x,y]=a.labelAt;
   g.append(node('text',{x,y,class:'khhm-name','text-anchor':'middle'},a.label));
   if(a.sub)g.append(node('text',{x,y:y+(side?19:24),class:'khhm-sub','text-anchor':'middle'},a.sub));
   if(side){
    const middle=side<0?wingWest:wingEast;
    for(const num of khhGateNumbers(a.id)){
     const gate=khhGatePlacement(a.id,num),dx=side*gate.side;
     const gateLane=middle+dx*83,y=wingBase-gate.along/wingSpan[a.id]*wingHeight;
     g.append(node('path',{d:`M${middle+dx*51} ${y}H${gateLane}`,class:'khhm-gate-branch'}));
     g.append(node('rect',{x:gateLane-12,y:y-7,width:24,height:14,rx:3.5,class:'khhm-gate-badge','data-gate':num,'data-edge':gate.side>0?'outer':'inner'}));
     textAt(gateLane,y+3.1,String(num),'khhm-gate-number');
    }
    for(const row of khhWingStores(a.id)){
     const q=row.shop.dir*side,lane=middle+q*47,edge=middle+q*41;
     g.append(node('circle',{cx:lane,cy:row.markerY,r:2.9,class:'khhm-store-pin'}),
      node('path',{d:`M${lane} ${row.markerY}L${edge} ${row.y}`,class:'khhm-store-lane'}),
      node('text',{x:middle+4,y:row.y,class:'khhm-store-label','dominant-baseline':'central','text-anchor':'middle','data-store':row.shop.key},row.name));
    }
   }
   if(travel){
    const activate=e=>{e.preventDefault();e.stopPropagation();onTravel(a.id);};
    g.addEventListener('click',activate);g.addEventListener('keydown',e=>{if(!e.repeat&&(e.key==='Enter'||e.key===' '))activate(e);});
   }
   svg.append(g);
   const b=html('button','khhm-place'+(here?' khhm-place-here':''));b.type='button';b.disabled=!travel;b.setAttribute('data-zone',a.id);
   if(here)b.setAttribute('aria-current','location');
   b.append(html('strong','',id==='2F'&&!here&&travel?'前往 2F 入境走廊':a.label));
   if(extended)b.setAttribute('title',locked?lockHint:a.detail);
   else b.append(html('small','',locked?lockHint:a.detail));
   if(travel)b.addEventListener('click',()=>onTravel(a.id));buttons.push(b);
  }
  const transfers=node('g',{class:'khhm-transfer-layer','aria-hidden':'true'});
  const transfer=(x,y,words,right=false)=>{
   const text=node('text',{x:x+(right?-13:13),y:y+4,class:'khhm-transfer-label','text-anchor':right?'end':'start'},words);
   transfers.append(node('rect',{x:x-7,y:y-7,width:14,height:14,rx:3,class:'khhm-lift-icon'}),
    node('path',{d:'M'+(x-4)+' '+(y-1)+'l2 -2 2 2m0 2 2 2 2 -2',class:'khhm-lift-glyph'}),text);
  };
  if(id==='3F'){
   transfer(240,291+wingOffset,'電梯下 1F',true);
   transfer(37,340+wingOffset,'電梯下國內航廈');
  }else if(id==='1F'){
   transfer(481,66,'電梯上 3F');
   transfer(114,99,'',false);
  }
  svg.append(transfers);
  if(isCurrent&&active){
   const {x,y}=khhPlayerPin(active,position,bounds);
   const pin=node('g',{class:'khhm-pin','aria-hidden':'true',transform:'translate('+x+' '+y+')'});
   pin.append(node('circle',{r:9.4,class:'khhm-pin-ring'}),node('circle',{r:4.3,class:'khhm-pin-core'}));svg.append(pin);
  }
  chart.mapViewportCleanup?.();chart.replaceChildren(svg);
  if(mobileMapMode(doc))attachMapViewport(chart,svg,doc,{mobile:true,position:isCurrent&&active?khhPlayerPin(active,position,bounds):undefined});
  list.setAttribute('data-layout',id==='2F'?'corridor':extended?'shortcuts':'details');list.replaceChildren(...buttons);
  if(id==='2F')shell.insertBefore(list,chart);else shell.insertBefore(chart,list);
 }
 shell.append(level,tabs,legend,chart,list);
 draw(currentFloor);
 return shell;
}
