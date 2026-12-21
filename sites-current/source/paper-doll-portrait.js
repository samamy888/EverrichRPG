import {looks,normalizeLook} from './character-looks.js';
import {equippedOutfit,wardrobeItem} from './paper-doll.js';

const hex=n=>'#'+n.toString(16).padStart(6,'0');
const lighten=(n,m)=>{
 const mix=s=>Math.min(255,Math.round((n>>s&255)*(1-m)+255*m));
 return hex((mix(16)<<16)|(mix(8)<<8)|mix(0));
};
export function paperDollPortrait(state,lookId=state.appearance){
 const id=normalizeLook(lookId),look=looks[id],{head:hat,top,bottom,feet,bag,leftHand,rightHand}=equippedOutfit(state);
 const topBase=wardrobeItem(top)?.color??look.shirt,hair=hex(look.hair),hairHi=lighten(look.hair,.27);
 const topColor=hex(topBase),topHi=lighten(topBase,.3),footColor=hex(wardrobeItem(feet)?.color??0xe7dbbf);
 const lower=hex(wardrobeItem(bottom)?.color??look.pants);
 const backHair=look.cut==='long-skirt'?`<path d="M81 111q2-40 44-45 42 0 51 43l13 95q-22 13-40 4l-24-10-20 10q-21 9-44-4z" fill="${hair}" stroke="#322b31" stroke-width="3"/>`:'';
 const slacks=`<path d="M85 209h80l-6 53h-29l-6-28-6 28H88z" fill="${lower}"/>`;
 const legs=bottom?slacks:look.cut==='long-skirt'||look.cut==='pleats'?`<path d="M99 210h51l-3 45h-16l-6-31-7 31H99z" fill="#e6b183"/><path d="M90 210h71l${look.cut==='long-skirt'?'12 42H78':'8 29H82'}z" fill="${lower}"/>`:look.cut==='shorts'?`<path d="M93 223h64l-2 35h-22l-8-24-7 24H94z" fill="#e6b183"/><path d="M85 209h80l-4 28h-29l-7-10-7 10H89z" fill="${lower}"/>`:slacks;
 const pack=wardrobeItem(bag);
 const bagArt=pack?`<path d="M101 161l62 55" stroke="${hex(pack.accent)}" stroke-width="6" stroke-linecap="round"/><rect x="156" y="203" width="28" height="26" rx="6" fill="${hex(pack.color)}" stroke="#202e35" stroke-width="2"/><path d="M159 210h22" stroke="${hex(pack.accent)}" stroke-width="2"/><path d="M168 210h5" stroke="#eed391" stroke-width="2"/>`:'';
 const jewelry=(key,left)=>{const p=wardrobeItem(key);return p?`<path d="${left?'M173 215l11-5 3 5-11 6z':'M64 210l13 5-3 6-13-6z'}" fill="${hex(p.color)}" stroke="#354959" stroke-width="1.4"/><circle cx="${left?180:68}" cy="216" r="2.3" fill="${hex(p.accent)}"/>`:'';};
 const leftArt=jewelry(leftHand,true),rightArt=jewelry(rightHand,false);
 const glasses=id==='male-city'?`<g fill="none" stroke="#433745" stroke-width="2" opacity=".92"><circle cx="108" cy="121" r="12"/><circle cx="143" cy="121" r="12"/><path d="M120 120q5-4 11 0"/></g>`:'';
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 250 306">
<defs>
<linearGradient id="skin" x2=".8" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#ffe5bd"/><stop offset="1" stop-color="#dfa577"/></linearGradient>
<linearGradient id="hair" x2=".8" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="${hairHi}"/><stop offset="1" stop-color="${hair}"/></linearGradient>
<linearGradient id="hat" x2=".7" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#ffc078"/><stop offset="1" stop-color="#d57636"/></linearGradient>
<linearGradient id="coat" x2=".9" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="${topHi}"/><stop offset="1" stop-color="${topColor}"/></linearGradient>
</defs>
${backHair}
<ellipse cx="125" cy="285" rx="83" ry="15" fill="#09202a" opacity=".8"/>
<ellipse cx="125" cy="280" rx="85" ry="16" fill="#284c58"/><ellipse cx="125" cy="276" rx="85" ry="13" fill="#376673"/><ellipse cx="125" cy="276" rx="76" ry="9" fill="#315b67"/>
<g stroke="#202e35" stroke-width="3.5" stroke-linejoin="round">
${legs}
<path d="M88 248q-14 4-19 17-2 10 11 10h34q9-1 9-10l-6-16zM133 250l-6 15q0 9 9 10h35q13 0 10-10-5-13-18-17z" fill="${footColor}"/>
<path d="M72 268h48m9 0h49" fill="none" stroke="#bcbdac" stroke-width="2"/>
<path d="M83 186q-23 13-25 37 4 11 16 6l15-31m78-12q23 13 25 37-4 11-16 6l-15-31" fill="url(#skin)"/>
<path d="M99 154q-26 7-35 32l-4 21 21 7 8-12-1 22q35 10 74 0l-1-22 8 12 21-7-4-21q-8-24-36-32z" fill="url(#coat)"/>
<path d="M110 150v14l14 12 16-12v-14" fill="url(#skin)"/><path d="m101 161 23 15 23-15m-23 17v47m-25-11 9-10m44 10-9-10" stroke="#395d51" fill="none"/>
<path d="M79 89q3-38 49-36 52 3 52 43l-8 34q-16 24-48 24-36-1-51-32z" fill="url(#hair)"/>
<ellipse cx="77" cy="115" rx="10" ry="14" fill="url(#skin)"/><ellipse cx="173" cy="115" rx="10" ry="14" fill="url(#skin)"/>
<path d="M81 104q-1-37 43-37 43 0 45 37-1 49-44 51-42-2-44-51z" fill="url(#skin)"/>
<path d="M80 104q0-29 16-36 20-13 50-5l26 14 4 24q-18 0-27-19-9 19-31 24 5-6 6-12-14 14-43 16z" fill="url(#hair)"/>
</g>
<path d="M103 111q5-4 11-1m22 0q5-4 10 1" fill="none" stroke="#6a4936" stroke-width="2.4" stroke-linecap="round"/>
<ellipse cx="108" cy="122" rx="4.4" ry="6.1" fill="#2c2b2d"/><ellipse cx="143" cy="122" rx="4.4" ry="6.1" fill="#2c2b2d"/>
<ellipse cx="95" cy="132" rx="6" ry="2.8" fill="#e68e7e" opacity=".65"/><ellipse cx="155" cy="132" rx="6" ry="2.8" fill="#e68e7e" opacity=".65"/>
<path d="m123 130 4 1m-9 8q7 7 14 0" stroke="#99604d" stroke-width="2.3" stroke-linecap="round" fill="none"/>
${bagArt}
${leftArt}
${rightArt}
${glasses}
${hat==='hat'?`<g stroke="#653f31" stroke-width="3">
<path d="M60 73q0-16 68-17 63 1 64 16 0 16-66 19-67-2-66-18z" fill="#bf6e42"/>
<path d="M80 67l11-35q10-15 34-14 23 0 34 14l12 36q-40 19-91-1z" fill="url(#hat)"/>
<path d="M83 60q42 16 85 0l3 10q-41 17-92 0z" fill="#944f3b"/>
</g><path d="M104 33q21-11 42 0" stroke="#ffe0a4" stroke-opacity=".8" stroke-width="3" fill="none" stroke-linecap="round"/>
`:hat==='harbor-cap'?`<path d="M72 84q3-37 51-39 44 1 52 34l-8 7q-50-10-95 3z" fill="#496f85" stroke="#202f39" stroke-width="3"/><path d="M96 87q34-14 66-4 11 4 0 12-37 9-66-8z" fill="#3b5f74" stroke="#202f39" stroke-width="3"/><rect x="112" y="61" width="25" height="11" rx="3" fill="#ffe3b1"/>`:''}
</svg>`
 return 'data:image/svg+xml,'+encodeURIComponent(svg);
}
