// Stylized shop-floor wardrobe, not an official asset.
// Visual references: retailer staff photos reproduced in the Moodie Davitt
// Report June 2026; public uniform launch imagery from November 2019.
export const everrichNavy=0x243452,everrichCoral=0xeca7a2;
const retail=new Set(['store','shop','beauty']);
const jewellery=new Set(['watches','jewelry','jewellery','watch']);
export function everrichUniformFor(p,female){
 if(!retail.has(p.role))return null;
 if(jewellery.has(p.kind))return {variant:'boutique',jacket:everrichNavy,shirt:0xf1e7e0,pants:0x222c42,skirt:false};
 if(female)return {variant:'coral',jacket:everrichCoral,shirt:everrichNavy,pants:0x242c3c,skirt:true};
 return {variant:'navy',jacket:everrichNavy,shirt:0xe9b0ad,pants:0x25334a,skirt:false};
}
