// Published North Concourse dimensions are the total length and clear height.
// Width, gates' centre positions and the movators' sections are game estimates.
export const northScale=Object.freeze({length:738,clearHeight:13,width:34,sections:8});
export const northBounds=Object.freeze({minX:-368.84,maxX:368.84,minZ:-16.66,maxZ:16.66});
export const northDoor=-368.68;
export const northArrival=Object.freeze({x:-364.45,z:.25});
export const northGates=Object.freeze(Array.from({length:8},(_,i)=>Object.freeze({
 label:'D'+(11+i),number:11+i,x:-318+i*93,z:-9.5,tone:[0xc88853,0xc27d4c,0xc57d5a,0xb96558,0xba5955,0x984957,0x874d61,0x765775][i]
})));
export const northPiers=Object.freeze(Array.from({length:16},(_,i)=>-369+(i+.5)*(738/16)));
export const northBeltSpeed=2.75;
export const northBelts=Object.freeze(Array.from({length:8},(_,i)=>[-1,1].map(dir=>Object.freeze({
 minX:-352+i*90,maxX:-276+i*90,minZ:dir>0?-5.42:2.50,maxZ:dir>0?-2.50:5.42,dir,
}))).flat());
export const northRails=Object.freeze(northBelts.flatMap(p=>[p.minZ,p.maxZ].map(z=>({
 minX:p.minX+2.8,maxX:p.maxX-2.8,minZ:z-.105,maxZ:z+.105
}))));
export function northBlocked(x,z){
 return northRails.some(r=>x>r.minX&&x<r.maxX&&z>r.minZ&&z<r.maxZ);
}
export function northBeltAt({x,z}){
 return northBelts.find(b=>x>=b.minX&&x<=b.maxX&&z>b.minZ+.12&&z<b.maxZ-.12)||null;
}
export function moveNorthBelt(pos,dt){
 const b=northBeltAt(pos);if(!b)return pos.x;
 return Math.max(b.minX,Math.min(b.maxX,pos.x+b.dir*northBeltSpeed*dt));
}
export function northWindow(x){
 const anchor=Math.floor((x+369)/24)*24-369;
 const left=Math.min(northBounds.maxX-80,Math.max(northBounds.minX,anchor-30));
 return {...northBounds,minX:left,maxX:left+80};
}
export const northDistance=x=>Math.max(0,Math.min(738,Math.round(x+369)));

// The visible marks travel at the same signed speed as the rider, looping
// inside the padded belt ends so no marking leaks onto the stationary floor.
export const northTreadMarkCount=14;
export function northTreadMarkX(b,index,t){
 const pad=1.15, span=b.maxX-b.minX-2*pad;
 const travel=index*span/northTreadMarkCount+t*b.dir*northBeltSpeed;
 return b.minX+pad+travel-Math.floor(travel/span)*span;
}
