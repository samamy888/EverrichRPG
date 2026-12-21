import {isIslandHome} from './island-home.js';
import {starterQuestStage} from './starter-practice.js';

export const defaultIslandName='初始之島';
export const defaultIslandGreeting='回來啦，今天的旅程還順利嗎？';
export const islandButler=Object.freeze({id:'island-butler',name:'阿澄',h:'阿澄 · 管家',x:-.52,z:2.77,radius:1.75,npcFoot:true,yaw:.55});
export const hasIslandButler=state=>isIslandHome(state)&&starterQuestStage(state?.starterPractice)==='done';
export const islandTextFields=Object.freeze({
 name:Object.freeze({key:'islandName',label:'島名',max:12,fallback:defaultIslandName}),
 greeting:Object.freeze({key:'islandGreeting',label:'回家招呼',max:40,fallback:defaultIslandGreeting}),
});
const normalize=(field,input)=>{
 if(typeof input!=='string'||/[\p{Cc}\u202A-\u202E\u2066-\u2069]/u.test(input))return null;
 const clean=input.trim().replace(/\s+/gu,' ');
 return [...clean].length<=field.max?clean:null;
};
export const islandNameFor=state=>normalize(islandTextFields.name,state?.islandName)||defaultIslandName;
export const islandGreetingFor=state=>normalize(islandTextFields.greeting,state?.islandGreeting)||defaultIslandGreeting;
export function setIslandText(state,kind,value){
 const field=Object.hasOwn(islandTextFields,kind)?islandTextFields[kind]:null;
 if(!field||!hasIslandButler(state))return false;
 const clean=normalize(field,value);
 if(clean===null||(kind==='name'&&!clean))return false;
 if(clean&&clean!==field.fallback)state[field.key]=clean;
 else delete state[field.key];
 return true;
}
