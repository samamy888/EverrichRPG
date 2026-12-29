import {readTpeDiscovery,tpeDiscoveryCatalog} from './airports/taoyuan-discovery.js';
import {starterKitFor} from './starter-kit.js';
import {heldQuestItems} from './quest-items.js';
import {animateItemSelection,catalogVisual,catalogImage} from './item-catalog-ui.js';
import {wardrobeCatalog,wardrobeItem,ownsWardrobe,equippedWardrobe,setWardrobeEquipped,outfitSlots,equippedOutfit} from './paper-doll.js';
import cPortrait from './c-portraits.js';
import {fullBodyLookSource} from './starter-look-preview.js';
import {cleanPlayerName} from './starter-profile.js';
import {looks,normalizeLook,profileGroups} from './character-looks.js';
export {looks,normalizeLook};
export const characterName='旅人';
export const portraitSource=id=>cPortrait[normalizeLook(id)];
const count=n=>Number.isFinite(n)?Math.max(0,Math.trunc(n)):0;
const number=new Intl.NumberFormat('zh-TW');
export const paperDollOrder=Object.freeze(['head','top','rightHand','leftHand','bottom','feet','bag']);
const walletItem=Object.freeze({id:'wallet',title:'錢包',icon:'錢'});
export function characterStatus(state){
 const items=[];
 for(const p of [...wardrobeCatalog,...starterKitFor(state.appearance)])if(ownsWardrobe(state,p.id))items.push({id:p.id,title:p.title,qty:1,icon:p.icon,detail:!p.slot?'已放在背包':equippedWardrobe(state,p.slot)===p.id?'已穿戴':'未穿戴'});
 if(count(state.crystals))items.push({id:'crystal',title:'霧光結晶',qty:count(state.crystals),icon:'晶'});
 if(state.stamp)items.push({id:'stamp',title:'桃園出發紀念章',qty:1,icon:'章'});
 if(state.khhStamp)items.push({id:'khh-stamp',title:'高雄賞機紀念章',qty:1,icon:'章'});
 if(state.khhMirrorReward===true)items.push({id:'tide-shell',title:'潮光貝',qty:1,icon:'貝'});
 for(const p of tpeDiscoveryCatalog.filter(p=>readTpeDiscovery(state).includes(p.id)))items.push({id:p.id,title:p.title,qty:1,icon:'章'});
 items.push(...heldQuestItems(state));
 return {name:cleanPlayerName(state.playerName)??characterName,appearance:normalizeLook(state.appearance),balance:number.format(count(state.coins)),items};
}

export function renderLookChoices(doc,initial,onLook,{fullBody=false}={}){
 const mk=(tag,cls,value)=>{
  const n=doc.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;
 };
 const area=mk('div','character-look-choices');
 const selectors=new Map();
 const select=key=>{for(const [id,b] of selectors)b.setAttribute('aria-pressed',String(id===key));};
 for(const group of profileGroups){
  const section=mk('section','char-look-group'),buttons=mk('div','char-looks');
  section.setAttribute('aria-label',group.label+'角色造型');
  buttons.setAttribute('role','group');buttons.setAttribute('aria-label',group.label+'角色造型');
  section.append(mk('h4',null,group.label),buttons);
  for(const [id,look] of Object.entries(looks)){
   if(look.gender!==group.id)continue;
   const button=mk('button','char-look-button'),preview=mk('img','char-look-preview');
   button.type='button';button.setAttribute('data-look-option',id);
   button.setAttribute('aria-label',look.label+'：'+look.detail);
   preview.setAttribute('src',fullBody?fullBodyLookSource(id):portraitSource(id));preview.setAttribute('alt','');
   preview.setAttribute('width',fullBody?'340':'144');preview.setAttribute('height',fullBody?'420':'162');
   if(fullBody)preview.setAttribute('data-full-body','');
   button.append(preview,mk('strong','char-look-name',look.label));
   button.addEventListener('click',()=>{select(id);onLook?.(id);});
   selectors.set(id,button);buttons.append(button);
  }
  area.append(section);
 }
 select(normalizeLook(initial));
 return area;
}

export function renderCharacterMenu(doc,state,onLook,onEquipmentChange,{createDollPreview,createDollComparison,onOpenBag,onOpenPlayerCard,onFinishBagTutorial}={}){
 const stats=characterStatus(state),bagItems=[walletItem,...stats.items];
 const mk=(tag,cls,value)=>{
  const n=doc.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;
 };
 const shell=mk('section','character-panel');
 shell.setAttribute('aria-label','角色狀態');
 const identity=mk('div','char-identity'),left=mk('div','char-name'),wallet=mk('div','char-wallet');
 const portrait=mk('img','char-portrait');
 portrait.setAttribute('alt','');
 portrait.setAttribute('aria-hidden','true');
 left.append(mk('span','char-label','名稱'),mk('h3',null,stats.name));
 const cash=mk('strong','char-coins',stats.balance);
 cash.setAttribute('data-wallet','balance');
 wallet.append(mk('span','char-label','錢包'),cash,mk('span','char-unit','旅費'));
 identity.append(portrait,left,wallet);
 const choose=mk('div','char-appearance'),heading=mk('div','char-appearance-title');
 const status=mk('p','char-look-status');status.setAttribute('role','status');
 const current=mk('span','char-current-look');
 left.append(current);
 heading.append(mk('h3',null,onLook?'選角':'初始造型'),status);choose.append(heading);
 let currentLook=stats.appearance;
 const showLook=key=>{
  currentLook=key;
  portrait.setAttribute('src',portraitSource(key));
  status.textContent='目前：'+looks[key].label;
  current.textContent=looks[key].label;
 };
 if(onLook)choose.append(renderLookChoices(doc,stats.appearance,id=>{onLook(id);showLook(id);}));
 showLook(stats.appearance);
 const bag=mk('div','char-bag'),bar=mk('div','char-bag-title');
 bar.append(mk('h3',null,'背包'),mk('span',null,bagItems.length+' 種物品'));bag.append(bar);
 const overview=mk('div','bag-overview'),stage=mk('section','doll-stage'),rack=mk('div','doll-rack');
 const doll=mk('div','doll-avatar'),avatar=mk('figure','doll-figure'),avatarName=mk('figcaption','doll-name',stats.name);
 doll.setAttribute('role','img');doll.setAttribute('aria-label','目前穿搭 3D 預覽');
 avatar.append(doll,avatarName);rack.append(avatar);
 stage.append(mk('h4','doll-title','目前穿搭'),rack);
 const unworn=mk('section','bag-list-section'),unwornHead=mk('div','bag-list-heading');
 const unwornTitle=mk('h4',null,'未穿戴'),unwornCount=mk('span','bag-list-count');
 const unfilter=mk('button','bag-clear-filter','查看全部');unfilter.type='button';unfilter.hidden=true;
 unwornHead.append(unwornTitle,unwornCount,unfilter);
 const grid=mk('div','bag-cards'),essentials=mk('div','bag-cards'),questGrid=mk('div','bag-cards'),detail=mk('section','bag-item-detail');
 const blank=mk('p','bag-list-empty');
 grid.setAttribute('aria-label','未穿戴服飾');
 essentials.setAttribute('aria-label','隨身物品');
 unworn.append(unwornHead,grid,blank);
 const belongings=mk('section','bag-list-section');
 belongings.append(mk('h4','bag-list-heading','隨身物品'),essentials);
 overview.append(stage,unworn);
 if(bagItems.some(i=>i.quest)){
  const quests=mk('section','bag-list-section bag-quest-items');
  questGrid.setAttribute('aria-label','任務物品');
  quests.append(mk('h4','bag-list-heading','任務物品'),questGrid);overview.append(quests);
 }
 overview.append(belongings);
 detail.setAttribute('id','bag-item-detail');
 detail.hidden=true;
 const tiles=new Map();
 const quantity=i=>'× '+number.format(i.qty);
 const wearing=(i,p)=>Boolean(p&&equippedWardrobe(state,p.slot)===i.id);
 const thumb=(i,cls)=>{
  const img=catalogImage(doc,i.id)??mk('span','char-item-icon',i.icon);
  img.className=(img.className?img.className+' ':'')+cls;
  img.setAttribute('aria-hidden','true');
  return img;
 };
 let openItem=null,gridScroll=0,cancelItemMotion,filter=null,preview=null,comparison=null;
 let previewActive=false;
 const refreshDoll=()=>{
  if(!previewActive||overview.hidden||bag.hidden)return;
  if(!preview&&createDollPreview)preview=createDollPreview(doll);
  preview?.show(currentLook,equippedOutfit(state));
 };
 const closeComparison=()=>{comparison?.dispose();comparison=null;};
 shell.dispose=()=>{closeComparison();preview?.dispose();preview=null;previewActive=false;};

 const slots=new Map();
 const dialog=()=>bag.closest?.('dialog');
 const syncTiles=()=>{
  let listed=0;
  for(const [id,{item,meta,button,product}] of tiles){
   const worn=wearing(item,product);
   button.hidden=!!product&&(worn||(filter!==null&&product.slot!==filter));
   if(product&&!button.hidden)listed++;
   if(meta)meta.textContent=item===walletItem?'旅費':worn?'已穿戴':quantity(item);
   button.setAttribute('aria-expanded',String(openItem===id));
   button.setAttribute('aria-label',meta?item.title+'，'+meta.textContent:item.title);
  }
  unwornTitle.textContent=filter?'未穿戴 · '+outfitSlots[filter]:'未穿戴';
  unwornCount.textContent=listed+' 件';
  unfilter.hidden=!filter;
  blank.hidden=listed>0;
  blank.textContent=filter?'沒有可換的'+outfitSlots[filter]:'沒有未穿戴的服飾';
  refreshDoll();
  for(const [slot,button] of slots){
   const id=equippedWardrobe(state,slot),owned=tiles.get(id)?.item??null;
   if(button.displayed!==owned){
    const art=owned?thumb(owned,'doll-slot-image'):mk('span','doll-slot-empty','—');
    button.replaceChildren(mk('span','doll-slot-type',outfitSlots[slot]),art,mk('strong','doll-slot-name',owned?.title??'未裝備'));
    button.displayed=owned;button.dollArt=art;
   }
   button.setAttribute('aria-label',outfitSlots[slot]+'：'+(owned?.title??'未裝備'));
   button.setAttribute('data-equipped',id??'');
  }
 };
 const focusList=()=>{
  const first=[...tiles.values()].find(x=>x.product&&!x.button.hidden);
  (first?.button??unfilter).focus?.({preventScroll:true});
  unworn.scrollIntoView?.({block:'nearest'});
 };
 unfilter.addEventListener('click',()=>{filter=null;syncTiles();focusList();});
 const showBagGrid=(focus=true,nextFilter=filter)=>{
  const previous=openItem;filter=nextFilter;
  cancelItemMotion?.();cancelItemMotion=null;
  closeComparison();openItem=null;detail.hidden=true;detail.replaceChildren();overview.hidden=false;
  bag.backButton.hidden=false;shell.setAttribute('data-section','bag');
  syncTiles();
  if(focus){
   const tile=tiles.get(previous),slot=tile?.product?.slot;
   const target=tile&&!tile.button.hidden?tile.button:slots.get(slot);
   target?.focus?.({preventScroll:true});
   const panel=dialog();if(panel)panel.scrollTop=gridScroll;
  }
 };
 const showBagItem=(i,from)=>{
  const product=wardrobeItem(i.id),visual=catalogVisual(i.id);
  const panel=dialog();gridScroll=panel?.scrollTop??0;
  openItem=i.id;
  shell.setAttribute('data-section','bag-detail');
  detail.setAttribute('aria-label',i.title);
  closeComparison();preview?.dispose();preview=null;
  overview.hidden=true;bag.backButton.hidden=true;
  const card=mk('div','bag-product-card'),copy=mk('div','bag-detail-copy'),actions=mk('div','bag-detail-actions');
  const back=mk('button','char-sub-back bag-detail-back','返回');
  back.type='button';back.setAttribute('aria-label','返回背包');
  back.setAttribute('data-bag-detail-back','true');
  back.addEventListener('click',()=>showBagGrid());
  const compare=mk('section','bag-outfit-compare');
  compare.hidden=true;compare.setAttribute('aria-label','裝備前後 3D 對照');
  const captions=mk('div','bag-outfit-captions'),beforeName=mk('span','bag-outfit-name'),afterName=mk('span','bag-outfit-name');
  const label=(title,name)=>{const node=mk('div','bag-outfit-caption');node.append(mk('strong',null,title),name);return node;};
  captions.append(label('更換前',beforeName),label('更換後',afterName));
  const comparisonHost=mk('div','bag-outfit-canvas');
  compare.append(captions,comparisonHost);
  const showComparison=(before,after,slot)=>{
   if(!createDollComparison)return;
   const title=outfit=>wardrobeItem(outfit[slot])?.title??'未裝備';
   beforeName.textContent=title(before);afterName.textContent=title(after);
   compare.hidden=false;
   if(!comparison)comparison=createDollComparison(comparisonHost);
   comparison.compare(currentLook,before,after);
   compare.scrollIntoView?.({block:'nearest'});
  };
  const category=i===walletItem?'隨身物品':i.quest?'任務物品':product?.slot?outfitSlots[product.slot]:product?'旅行物品':'收藏品';
  copy.append(mk('p','bag-detail-category bag-detail-type',category),mk('h4','bag-detail-name',i.title));
  if(i===walletItem){
   const balance=mk('div','bag-wallet-balance');
   balance.append(mk('span','bag-detail-type','旅費餘額'),mk('strong','bag-wallet-amount',number.format(count(state.coins))+' 旅費'));
   copy.append(balance);
  }else copy.append(mk('p','bag-detail-description',visual?.description??''),mk('p','bag-detail-qty bag-detail-meta','數量 '+number.format(i.qty)));
  if(i.quest)copy.append(mk('p','bag-quest-hint',i.hint));
  if(product?.slot){
   const worn=mk('p','bag-detail-worn bag-detail-state');worn.setAttribute('role','status');copy.append(worn);
   const toggle=onEquipmentChange?mk('button','char-item-toggle bag-detail-equip'):null;
   const sync=()=>{
    const equipped=wearing(i,product);
    worn.textContent=equipped?'已穿戴':'未穿戴';
    if(toggle){
     toggle.textContent=equipped?'取下':product.slot==='head'?'戴上':'裝備';
     toggle.setAttribute('aria-label',toggle.textContent+i.title);
    }
   };
   if(toggle){
    toggle.type='button';toggle.setAttribute('data-equip-item',i.id);
    toggle.addEventListener('click',()=>{
     const equip=!wearing(i,product),before=equippedOutfit(state);
     if(setWardrobeEquipped(state,i.id,equip)){
      if(equip&&filter){filter=null;gridScroll=0;}
      onEquipmentChange(i.id,equip);
      showComparison(before,equippedOutfit(state),product.slot);
     }
     sync();syncTiles();
    });
    actions.append(toggle);

   }
   sync();
  }
  actions.append(back);copy.append(actions);
  card.append(thumb(i,'bag-detail-image'),copy);
  detail.replaceChildren(card,...(product?.slot&&onEquipmentChange?[compare]:[]));
  detail.hidden=false;syncTiles();if(panel)panel.scrollTop=0;back.focus?.({preventScroll:true});
  if(panel)cancelItemMotion=animateItemSelection(panel,detail,from);
 };
 for(const i of bagItems){
  const button=mk('button','bag-card'),product=wardrobeItem(i.id),meta=i.quest?null:mk('small','bag-card-meta');
  button.type='button';button.setAttribute('data-item',i.id);
  button.setAttribute('aria-controls','bag-item-detail');
  const image=thumb(i,'bag-card-image');
  button.append(image,mk('strong','bag-card-name',i.title));
  if(meta)button.append(meta);
  button.addEventListener('click',()=>showBagItem(i,image.getBoundingClientRect?.()));
  tiles.set(i.id,{item:i,meta,button,product:product?.slot?product:null});
  (product?.slot?grid:i.quest?questGrid:essentials).append(button);
 }
 for(const slot of paperDollOrder){
  const button=mk('button','doll-slot');button.type='button';button.setAttribute('data-doll-slot',slot);
  button.setAttribute('aria-controls','bag-item-detail');
  button.addEventListener('click',()=>{
   const current=button.displayed;
   if(current)showBagItem(current,button.dollArt.getBoundingClientRect?.());
   else{filter=slot;syncTiles();focusList();}
  });
  slots.set(slot,button);rack.append(button);
 }
 syncTiles();
 bag.append(overview,detail);
 if(onFinishBagTutorial){
  const done=mk('button','starter-bag-done','關閉背包，繼續教學');
  done.type='button';done.addEventListener('click',onFinishBagTutorial);bag.append(done);
 }
 const nav=mk('nav','char-section-nav');
 nav.setAttribute('aria-label','角色選單');
 const pages=onLook?{wardrobe:choose,bag}:{bag},jumps={};
 let active='overview';
 const show=(page,focus=true)=>{
  const previous=active;active=page;previewActive=page==='bag';
  if(!previewActive){closeComparison();preview?.dispose();preview=null;}
  if(page==='bag')showBagGrid(false,null);
  shell.setAttribute('data-section',page);
  nav.hidden=page!=='overview';
  for(const [key,node] of Object.entries(pages)){
   node.hidden=key!==page;
   jumps[key].setAttribute('aria-expanded',String(key===page));
  }
  refreshDoll();
  if(focus){
   if(page==='overview')jumps[previous]?.focus?.({preventScroll:true});
   else pages[page].backButton.focus?.();
  }
 };
 for(const [key,title,summary] of [
  ...(onLook?[['wardrobe','選角','八款主角外觀']]:[]),
  ['bag','背包',bagItems.length+' 種物品'],
 ]){
  const page=pages[key],id='char-page-'+key;
  page.setAttribute('id',id);
  const button=mk('button','char-section-link');
  button.type='button';button.setAttribute('aria-controls',id);
  button.setAttribute('data-character-nav',key);
  button.append(mk('strong',null,title),mk('small',null,summary));
  button.addEventListener('click',()=>{show(key);if(key==='bag')onOpenBag?.();});
  jumps[key]=button;nav.append(button);
  const back=mk('button','char-sub-back','返回');
  back.setAttribute('aria-label','返回角色選單');
  back.type='button';back.setAttribute('data-character-back',key);
  back.addEventListener('click',()=>show('overview'));
  page.backButton=back;(key==='wardrobe'?heading:bar).append(back);
 }
 if(onOpenPlayerCard){
  const card=mk('button','char-section-link');
  card.type='button';card.setAttribute('data-character-nav','player-card');
  card.append(mk('strong',null,'玩家名片'),mk('small',null,'UID・個性簽名'));
  card.addEventListener('click',onOpenPlayerCard);
  nav.append(card);
 }
 shell.returnToOverview=()=>{
  if(active==='overview')return false;
  if(active==='bag'&&openItem){showBagGrid();return true;}
  show('overview');return true;
 };
 shell.append(identity,nav,...(onLook?[choose]:[]),bag);
 show('overview',false);
 return shell;
}
