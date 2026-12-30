import {tpeDiscoveryCatalog} from './airports/taoyuan-discovery.js';
import {questItemCatalog} from './quest-items.js';
import {wardrobeItem,ownsWardrobe,equippedWardrobe,outfitSlots} from './paper-doll.js';
const collectible={
 ...Object.fromEntries(tpeDiscoveryCatalog.map(p=>[p.id,[p.description,p.color]])),
 wallet:['旅費錢包','#9e674a'],
 crystal:['從霧林秘境帶回的結晶，泛著淡紫色微光。','#b796ef'],
 stamp:['桃園機場的旅途紀念，記下這趟旅程的起點。','#e4b46d'],
 'khh-stamp':['在高雄機場賞機點領取的紀念章。','#71c5d7'],
 'tide-shell':['從高雄潮光秘境帶回的貝殼，殼上有一層像潮水一樣的青藍微光。','#68dfca'],
};
const hex=n=>'#'+n.toString(16).padStart(6,'0');
const outline='stroke="#182838" stroke-width="2.3" stroke-linejoin="round"';
const svg=(p,c,a)=>['terminal-coffee','terminal-milk-tea'].includes(p.id)?
 `<path d="M24 24h32l-5 40H29z" fill="${c}" ${outline}/><path d="M26 38h28l-2 13H28z" fill="${a}" ${outline}/><path d="M21 22h38v7H21z" fill="#eee5d5" ${outline}/><path d="M27 19h26v4H27z" fill="#f9f2e2" ${outline}/>`:
 p.id==='travel-noodles'?
 `<path d="M12 35h56l-7 26H19z" fill="${c}" ${outline}/><ellipse cx="40" cy="35" rx="28" ry="10" fill="${a}" ${outline}/><path d="M23 33q4-6 8 0t8 0 8 0 8 0M27 37q4-6 8 0t8 0 8 0" stroke="#b87c3d" stroke-width="2.2" fill="none"/><path d="M30 18 64 37M35 16 68 35" stroke="#efcf9c" stroke-width="3" stroke-linecap="round"/>`:
 p.id==='terminal-sandwich'?
 `<path d="M13 55 40 20l27 35z" fill="${c}" ${outline}/><path d="m13 55 27-8 27 8v8H13z" fill="#7e9b60" ${outline}/><path d="M17 51 40 24l23 27z" fill="#f5e0ae"/><path d="M21 55h38" stroke="#d38759" stroke-width="4"/>`:
 p.slot===null?`<rect x="17" y="27" width="46" height="34" rx="5" fill="${c}" ${outline}/><path d="M16 37h48M40 27v34" stroke="${a}" stroke-width="5"/><circle cx="40" cy="41" r="8" fill="${a}" ${outline}/>`:p.id==='quest-boarding-pass'||p.id==='quest-return-pass'||(p.id==='quest-tpe-pass'||p.id==='quest-tpe-t1-pass')?
 '<path d="M15 23h50v12q-6 0-6 5t6 5v12H15V45q6 0 6-5t-6-5z" fill="'+c+'" '+outline+'/><path d="M48 24v32" stroke="#487878" stroke-width="1.8" stroke-dasharray="2 2"/><path d="M25 34h13m-13 6h16m-16 6h9m20-11v10m5-10v10" stroke="#23515e" stroke-width="2" stroke-linecap="round"/>':p.id==='quest-tpe-suitcase'?
 '<rect x="17" y="28" width="46" height="36" rx="5" fill="'+c+'" '+outline+'/><path d="M31 28v-9h18v9M27 38v17m26-17v17" stroke="#55473e" fill="none" stroke-width="3"/>':p.id==='quest-luggage-tag'?
 '<path d="M48 27q9-22 19-18 9 5-4 21l-9 6" fill="none" stroke="#7d563a" stroke-width="6"/><path d="M15 40 41 20l19 5 6 16-28 25-23-7z" fill="'+c+'" '+outline+'/><circle cx="51" cy="31" r="3.5" fill="#fff1c3"/><path d="M23 46l15-12 10 11-16 13z" fill="#f9dcac"/><path d="m29 48 10-8m-7 11 11-8" stroke="#946b50" stroke-width="1.5"/>':p.id==='quest-tide-stone'?
 '<path d="M23 22 45 13l17 12 1 28-17 14-24-6-9-22z" fill="#357878" '+outline+'/><path d="m23 22 23-6 13 13-4 20-18 9-17-9" fill="'+c+'" opacity=".72"/><path d="M22 39q6-11 14-7t12 0q4-3 8-10M23 49q7-9 14-5t14-4" fill="none" stroke="#d1fff0" stroke-width="2.8" stroke-linecap="round"/><path d="m33 57 9-4" stroke="#a2f7de" stroke-width="2" stroke-linecap="round"/>':p.id==='wallet'?
 `<path d="M14 36l39-9q8-2 10 5l2 10H14z" fill="#b98257" ${outline}/><path d="M28 31l17-9 15 8-1 12H29z" fill="#8fb6a2" ${outline}/><rect x="13" y="35" width="55" height="28" rx="7" fill="${c}" ${outline}/><path d="M17 57h33m-33-17h30" fill="none" stroke="#efd3a3" stroke-width="1.4" stroke-dasharray="2 2"/><path d="M54 42h14v12H54a6 6 0 0 1 0-12z" fill="#bd865e" ${outline}/><circle cx="55" cy="48" r="2.6" fill="#f5cf83"/>`:p.id==='hat'?
 `<ellipse cx="40" cy="49" rx="27" ry="10" fill="${c}" ${outline}/><path d="M22 43l5-17q13-9 26 0l5 17q-15 9-36 0" fill="#ffa84b" ${outline}/><path d="M23 39q17 8 34 0l1 6q-17 8-36 0z" fill="#a14b38"/>`:p.shape==='headband'?
 `<path d="M12 35q28-13 56 0v12q-28 11-56 0z" fill="${c}" ${outline}/><path d="M16 40q24 8 48 0" fill="none" stroke="${a}" stroke-width="2"/>`:p.slot==='head'?
 `<path d="M14 45q4-24 24-24t24 23q-25 10-48 1" fill="${c}" ${outline}/><path d="M25 46q27-5 41 3t-8 11q-24 0-33-14" fill="${c}" ${outline}/><path d="M42 25q10 4 12 18M37 25q-9 8-10 19" fill="none" stroke="#304956" stroke-width="2"/><rect x="33" y="31" width="11" height="6" rx="2" fill="${a}"/>`:p.slot==='top'?
 `<path d="M29 20l-12 6-8 25 12 5 7-17v24h24V39l7 17 12-5-8-25-12-6-6 6H35z" fill="${c}" ${outline}/><path d="M28 56h24v8H28zM10 48l12 4-2 5-12-4zm48 4 12-4 2 5-12 4zM30 20l10 8 10-8" fill="${a}" ${outline}/><path d="M40 28v29m-9-8 5-5m13 5-5-5" stroke="#e5bb85" fill="none" stroke-width="2"/>`:p.shape==='long-skirt'||p.shape==='pleats'?
 `<path d="M26 19h28l13 ${p.shape==='pleats'?30:44}H13z" fill="${c}" ${outline}/><path d="M26 24h28m-21 0-8 ${p.shape==='pleats'?21:34}M47 24l8 ${p.shape==='pleats'?21:34}" fill="none" stroke="${a}" stroke-width="2"/>`:p.shape==='shorts'?
 `<path d="M23 23h34l5 28-18 3-4-12-4 12-18-3z" fill="${c}" ${outline}/><path d="M24 28h32M40 29v13" fill="none" stroke="${a}" stroke-width="2"/>`:p.slot==='bottom'?
 `<path d="M22 15h36l5 45-17 3-6-27-6 27-17-3z" fill="${c}" ${outline}/><path d="M23 23h34M40 24v12m-12-7 4-5m20 5-4-5M20 55l14 2m12 0 14-2" fill="none" stroke="${a}" stroke-width="2.5"/>`:p.slot==='leftHand'||p.slot==='rightHand'?
 `<ellipse cx="40" cy="42" rx="25" ry="13" transform="rotate(-21 40 42)" fill="none" stroke="${c}" stroke-width="9"/><rect x="31" y="20" width="18" height="19" rx="6" fill="${a}" ${outline}/><path d="M40 24v6l4 2" fill="none" stroke="#41606a" stroke-width="1.8" stroke-linecap="round"/>`:p.slot==='feet'?
 `<path d="M12 51l4-19 14-3 9 12 20 8q11 4 11 11H12z" fill="${c}" ${outline}/><path d="M12 56h58v6H12z" fill="#d8d9d6" ${outline}/><path d="M33 34l-7 9m11-6-6 9m10-6-5 8" fill="none" stroke="${a}" stroke-width="3"/>`:p.slot==='bag'?
 `<path d="M22 36q7-30 21-23 14 6 17 29" fill="none" stroke="${a}" stroke-width="5"/><rect x="16" y="31" width="48" height="34" rx="7" fill="${c}" ${outline}/><path d="M17 38q22 12 46 0M24 56h32" fill="none" stroke="${a}" stroke-width="2"/><rect x="36" y="42" width="8" height="10" rx="2" fill="#f3cc88"/>`:p.id==='tide-shell'?
 `<path d="M35 62C25 60 13 54 11 43c-2-6 2-10 8-12-1-8 7-14 15-12 4-7 15-7 19 0 8-1 15 6 15 13 6 4 6 9 3 16-4 8-15 12-27 15z" fill="${c}" ${outline}/><path d="M39 58 20 32m19 26-5-39m8 40 11-40m-9 40 24-27" fill="none" stroke="#25788a" stroke-width="2.6" opacity=".77"/><path d="M32 60c6-6 13-6 18 0l-3 6H35z" fill="#ffe0a1" ${outline}/><path d="M61 13v8m-4-4h8" stroke="#fff1c6" stroke-width="2" stroke-linecap="round"/>`:
 p.id==='crystal'?
 `<path d="M40 13 56 28 52 57 40 67 25 54 25 31z" fill="${c}" ${outline}/><path d="m40 13 7 19-7 35-8-36z" fill="#d8c6ff"/><path d="m25 31 15 7 16-10" fill="none" stroke="#8770be" stroke-width="2"/>`:
 `<circle cx="40" cy="40" r="25" fill="${c}" ${outline}/><circle cx="40" cy="40" r="18" fill="none" stroke="#fff1d7" stroke-width="2" stroke-dasharray="2 3"/><path d="${p.id==='stamp'?'M24 43l13-4 4-10 4 1-1 10 11 7-2 2-12-4-8 8-2-2 4-7-11 2z':'M25 36q8-9 15 0t15 0v4q-8 9-15 0t-15 0zm0 10q8-9 15 0t15 0v4q-8 9-15 0t-15 0z'}" fill="#284050"/>`;
const images=new Map();
export function catalogVisual(id){
 const p=wardrobeItem(id),quest=Object.hasOwn(questItemCatalog,id)?questItemCatalog[id]:null;
 const reward=quest?[quest.description,quest.color]:Object.hasOwn(collectible,id)?collectible[id]:null;
 if(!p&&!reward)return null;
 if(!images.has(id)){
  const body=svg(p??{id},p?hex(p.color):reward[1],p?.accent?hex(p.accent):'#efce95');
  const thumb='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><rect width="80" height="80" rx="13" fill="#233c50"/><ellipse cx="40" cy="64" rx="27" ry="6" fill="#152c3c"/>${body}</svg>`);
  images.set(id,Object.freeze({thumb,description:p?.detail??reward[0]}));
 }
 return images.get(id);
}
export function catalogImage(doc,id){
 const info=catalogVisual(id);if(!info)return null;
 const img=doc.createElement('img');img.className='item-thumbnail';img.setAttribute('src',info.thumb);img.setAttribute('alt','');img.setAttribute('width','80');img.setAttribute('height','80');return img;
}
const element=(doc,tag,cls,label)=>{
 const n=doc.createElement(tag);n.className=cls;if(label!==undefined)n.textContent=label;return n;
};
export function renderShopCards(doc,stock,state,onItem){
 const mk=(...args)=>element(doc,...args);
 const grid=mk('section','shop-cards');grid.setAttribute('aria-label','可購買商品');
 for(const p of stock){
  const card=mk('button','shop-card');card.type='button';card.setAttribute('data-shop-item',p.id);
  const copy=mk('span','shop-card-copy'),owned=ownsWardrobe(state,p.id),equipped=equippedWardrobe(state,p.slot)===p.id;
  const status=equipped?'已裝備':owned?'已持有':state.coins<p.price?'旅費不足':'';
  copy.append(mk('strong','shop-card-name',p.title),mk('small','shop-card-meta',p.price+' 旅費'));
  if(status)copy.append(mk('small','shop-card-state',status));
  card.append(catalogImage(doc,p.id),copy);card.addEventListener('click',()=>onItem(p,card));grid.append(card);
 }
 return grid;
}
export function shopItemActions(p,state,{purchase,equip,back}={}){
 const owned=ownsWardrobe(state,p.id),worn=equippedWardrobe(state,p.slot)===p.id,price=p.price+' 旅費';
 return owned?[
  ...(p.slot?[[worn?'取下':'裝備',equip]]:[]),['返回',back]
 ]:[
  [state.coins>=p.price?'購買 · '+price:'旅費不足 · '+price,state.coins>=p.price?purchase:null],
  ['暫不購買',back]
 ];
}
export function renderShopItemDetail(doc,p,state,{actions}={}){
 const mk=(...args)=>element(doc,...args);
 const detail=mk('section','shop-item-detail'),top=mk('div','shop-detail-nav'),copy=mk('div','shop-detail-copy');
 const card=mk('div','shop-product-card');
 const name=mk('h2','shop-product-name',p.title);name.id='shopProductTitle';name.setAttribute('tabindex','-1');
 top.append(mk('span','shop-detail-wallet','錢包 '+state.coins+' 旅費'));
 const owned=ownsWardrobe(state,p.id),worn=equippedWardrobe(state,p.slot)===p.id;
 const meta=mk('div','shop-detail-line');
 meta.append(mk('span','shop-detail-type',outfitSlots[p.slot]??'旅行物品'),mk('strong','shop-detail-meta',p.price+' 旅費'));
 if(owned)meta.append(mk('small','shop-detail-state',worn?'已裝備':'已持有'));
 const description=mk('p','shop-detail-description',catalogVisual(p.id)?.description??p.detail);
 description.setAttribute('id','shopProductDescription');
 copy.append(name,meta,description);
 if(actions)copy.append(actions);
 card.append(catalogImage(doc,p.id),copy);
 detail.append(top,card);
 return detail;
}

// The outgoing grid is removed before we can animate it, so fly a temporary
// copy from the clicked thumbnail's viewport position into the detail card.
export function shopImageMotion(from,to){
 if(![from,to].every(r=>r&&[r.left,r.top,r.width,r.height].every(Number.isFinite)&&r.width>0&&r.height>0))return null;
 const dx=to.left-from.left,dy=to.top-from.top,sx=to.width/from.width,sy=to.height/from.height;
 if(Math.abs(dx)+Math.abs(dy)<1&&Math.abs(sx-1)+Math.abs(sy-1)<.01)return null;
 return [
  {transform:'translate(0px, 0px) scale(1, 1)'},
  {transform:`translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`}
 ];
}

export function animateItemSelection(dialog,detail,from){
 if(!from)return;
 const image=detail.querySelector('.item-thumbnail'),copy=detail.querySelector('.shop-detail-copy,.bag-detail-copy');
 if(!image?.animate||!copy?.animate||dialog.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const frames=shopImageMotion(from,image.getBoundingClientRect());
 if(!frames)return;
 const ghost=image.cloneNode(false);
 ghost.className='item-flying-thumbnail';ghost.setAttribute('aria-hidden','true');
 Object.assign(ghost.style,{left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px'});
 dialog.append(ghost);
 image.style.visibility='hidden';
 const flight=ghost.animate(frames,{duration:270,easing:'cubic-bezier(.22,.72,.25,1)',fill:'both'});
 const finish=()=>{image.style.visibility='';ghost.remove();};
 flight.finished.then(finish,finish);
 const fade=copy.animate([{opacity:0},{opacity:1}],{duration:180,delay:90,easing:'ease-out',fill:'backwards'});
 return ()=>{flight.cancel();fade.cancel();finish();};
}
