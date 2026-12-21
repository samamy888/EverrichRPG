// Shared checked transitions without changing the formats of old saves.
export function createOrderedProgress(stages,actions){
 const enums=Object.freeze([...stages]), transitions=new Map();
 if(!enums.length||new Set(enums).size!==enums.length||enums.some(s=>typeof s!=='string'||!s))throw Error('Invalid journey stages');
 for(const [key,[from,to]] of Object.entries(actions)){
  if(enums.indexOf(from)<0||enums.indexOf(to)<=enums.indexOf(from))throw Error('Invalid journey transition: '+key);
  transitions.set(key,Object.freeze([from,to]));
 }
 const read=value=>enums.includes(value)?value:enums[0];
 return Object.freeze({
  read,rank:value=>enums.indexOf(read(value)),
  advance(value,event){const now=read(value),pair=transitions.get(event);return pair?.[0]===now?pair[1]:now;}
 });
}
