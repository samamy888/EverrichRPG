// Approved right-hand C study: retain shoe height, compact legs and torso,
// then keep a full, prominent head. All values are in model units.
export const cHip=.43,cChin=.86;
export function cHeight(y){
 if(y<.11)return y;
 if(y<cHip)return .11+(y-.11)*.64;
 if(y<cChin)return .3148+(y-cHip)*.8;
 return .6588+(y-cChin)*1.09;
}
export function cHeightScale(y){
 return y<.11?1:y<cHip?.64:y<cChin?.8:1.09;
}
export const cBeanFace=Object.freeze({ink:0x392b26,lip:0x955e4e,radius:.016});
