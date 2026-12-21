// Persist completions, not button presses. Keep the original save bit assignments.
const lessons=[
 ['move','移動','按 WASD 或方向鍵走幾步','拖左下搖桿走幾步',1],
 ['perspective','切到第一人稱','按 P 或點「切到第一人稱」','點右側的「切到第一人稱」',2],
 ['camera','第一人稱轉鏡頭','按 J／L 左右看、I／K 上下看，也可以拖右側搖桿','拖右側的鏡頭搖桿，試著左右或上下看',4],
 ['third','切回第三人稱','按 P 或點「切到第三人稱」','點右側的「切到第三人稱」',16],
 ['bag','打開背包','選單 → 背包，點物品看細節；看完再關閉','點右上選單，再點背包。可以點物品看細節，看完再關閉',8],
 ['accept','接任務','去找有「！」的機場接駁站牌，靠近按 E','去找有「！」的機場接駁站牌，靠近點「接任務」',32],
 ['turnin','回報任務','走到有「？」的接駁車旁回報，靠近按 E','走到有「？」的接駁車旁回報，靠近點「回報任務」',64],
].map(([id,label,keyboard,touch,bit])=>Object.freeze({id,label,keyboard,touch,bit}));
export const starterQuestLesson=id=>id==='accept'||id==='turnin';
export const spotlightLesson=id=>['move','perspective','third','bag'].includes(id);
export const starterNeedsFirstPerson=id=>id==='camera'||id==='third';
// While looking around, the third-person lesson is a hint, not a spotlight.
export const starterReturnReady=(id,firstPerson)=>id==='third'&&firstPerson;
export function applyStarterCameraCue(id,firstPerson,stick,knob,returnButton){
 const step=firstPerson?(id==='camera'?'look':starterReturnReady(id,firstPerson)?'return':null):null;
 stick.toggleAttribute('data-tutorial-look',step==='look');
 knob.toggleAttribute('data-tutorial-look',step==='look');
 returnButton.toggleAttribute('data-tutorial-return',step==='return');
 return step;
}
export const starterCoachTarget=(id,firstPerson)=>spotlightLesson(id)&&!starterReturnReady(id,firstPerson);
export const starterCoachExplains=id=>spotlightLesson(id)&&id!=='perspective';
export function starterViewHint(id,firstPerson,touch){
 if(id==='camera')return firstPerson
  ?touch?'拖右側搖桿，看看四周':'拖右側搖桿，或用 J／L 左右看、I／K 上下看'
  :touch?'點「切到第一人稱」，再試著轉頭':'按 P 切回第一人稱，再試著轉頭';
 if(starterReturnReady(id,firstPerson))return touch?'慢慢看，準備好了再點「切到第三人稱」':'慢慢看，準備好了再按 P 切回第三人稱';
 return null;
}
export const starterWalkGoal=1.4;
export const starterTurnGoal=Math.PI/12;
export const starterLookInputGoal=.5;
export function starterReview(touch=false){
 return [...lessons.map(step=>({title:step.label,text:touch?step.touch:step.keyboard})),
  {title:'搭接駁車',text:touch?'回報後選桃園或高雄；若先離開，在車旁再點「搭接駁車」即可。':'回報後選桃園或高雄；若先離開，回到車旁再按 E 即可。'}];
}
export const starterQuestStage=value=>{
 const p=readStarterPractice(value);return p&64?'done':p&32?'ready':'new';
};
const mask=lessons.reduce((n,step)=>n|step.bit,0);
export const readStarterPractice=value=>Number.isInteger(value)&&value>=0&&value<=mask?value:0;
export function recordStarterPractice(state,id){
 if(state.profilePhase!=='training')return false;
 const bit=lessons.find(x=>x.id===id)?.bit;
 const previous=readStarterPractice(state.starterPractice);
 if(!bit||starterPracticeStatus(previous).id!==id)return false;
 state.starterPractice=previous|bit;
 return true;
}
export function starterPracticeStatus(value,touch=false){
 const progress=readStarterPractice(value);
 const complete=lessons.filter(step=>progress&step.bit).length;
 const step=lessons.find(step=>!(progress&step.bit));
 if(!step)return {complete,total:lessons.length,text:touch?'練習完成！走到接駁車旁，點「搭接駁車」選機場':'練習完成！走到接駁車旁，按 E 選機場'};
 return {id:step.id,complete,total:lessons.length,text:step.label+'：'+(touch?step.touch:step.keyboard)};
}
export function starterTurnReached(origin,current){
 if(!origin||!current)return false;
 const yaw=current.yaw-origin.yaw;
 const pan=Math.abs(Math.atan2(Math.sin(yaw),Math.cos(yaw)));
 const tilt=Math.abs((current.pitch??0)-(origin.pitch??0));
 const lift=Math.abs((current.height??0)-(origin.height??0));
 return pan>=starterTurnGoal||tilt>=starterTurnGoal||lift>=1.15;
}
export function cameraTravel(before,after){
 const raw=after.yaw-before.yaw;
 return Math.abs(Math.atan2(Math.sin(raw),Math.cos(raw)))+Math.abs((after.pitch??0)-(before.pitch??0))+Math.abs((after.height??0)-(before.height??0))*.25;
}

// Require real turning plus a short amount of active input, not time spent
// idle in first person or a single flick. Once ready, looking stays free.
export function advanceStarterLook(previous,before,after,seconds){
 const changed=cameraTravel(before,after)>1e-5;
 const origin=previous?.origin??before;
 const activeSeconds=(previous?.activeSeconds??0)+(changed?Math.max(0,seconds):0);
 return {origin,activeSeconds,ready:activeSeconds>=starterLookInputGoal&&starterTurnReached(origin,after)};
}
