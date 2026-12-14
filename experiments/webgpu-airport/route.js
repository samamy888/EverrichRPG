// Walkable preview coordinates, in metres. These are provisional design
// dimensions, not surveyed airport measurements.
export const bounds = Object.freeze({
  terminal: { minX:-9.3, maxX:9.3, minZ:-5.65, maxZ:5.65 },
  forest: { minX:-9.3, maxX:9.3, minZ:-5.65, maxZ:5.65 },
  gateWalk: { minX:-14.7, maxX:14.7, minZ:-4.5, maxZ:4.7 }
});
export const arrival = Object.freeze({
  firstVisit:{x:0,z:3.6}, fromForest:{x:4.7,z:-1.82},
  fromWalk:{x:8.15,z:.25}, gateWalk:{x:-13.45,z:.25},
  forest:{x:-4.66,z:2.85}
});
export function endOfWalk(mode, x, z){
  if(Math.abs(z-.25)>.96)return null;
  if(mode==='terminal'&&x>=9.26)return 'gateWalk';
  if(mode==='gateWalk'&&x<=-14.66)return 'terminal';
  return null;
}

// Shared by player collision and the in-game minimap.
const obstacles={
 atrium:[{minX:-9.65,maxX:-2.05,minZ:-3.65,maxZ:-2.20},{minX:-11.5,maxX:-2.15,maxZ:-5.05},{minX:1,maxX:10.1,maxZ:-4.55}],
 terminal:[{minX:-6.15,maxX:-1.85,maxZ:-3.1},{minX:2.95,maxX:6.45,maxZ:-3.62},{minX:3,maxX:5.65,minZ:4.3}],
 gateWalk:[{minX:2.6,maxX:11.5,maxZ:-2.97},{minX:-6.1,maxX:-3.3,maxZ:-2.73}]
};
export const blockedAreas=id=>obstacles[id]??[];
export const isBlocked=(id,x,z)=>blockedAreas(id).some(b=>x>b.minX&&x<b.maxX&&z>(b.minZ??-Infinity)&&z<(b.maxZ??Infinity));
