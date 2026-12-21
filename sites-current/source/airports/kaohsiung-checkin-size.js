// Game-space proportions, not real measurements. Furniture and avatars keep
// their existing scale; only their placement and architectural spans change.
export const checkinX=x=>x*1.72;
export const checkinZ=z=>z*1.70;
export const checkinBounds=Object.freeze({minX:-22.36,maxX:22.36,minZ:-10.166,maxZ:9.214});
export const checkinBackDoor=checkinBounds.minZ+.18;
export const checkinFrontDoor=checkinBounds.maxZ-.17;
export const checkinGateX=checkinX(4.85);
export const checkinHeight=7.44;
